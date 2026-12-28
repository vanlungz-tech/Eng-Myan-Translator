import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ClipboardPaste,
  Copy,
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { STARTER_PHRASES, TONE_OPTIONS } from '../data/starterPhrases';
import type {
  LanguageCode,
  SourceLanguageOption,
  ToneMode,
  TranslationResult,
} from '../types';
import {
  canSpeakLanguage,
  getSpeechRecognitionConstructor,
  speakText,
  stopSpeaking,
} from '../utils/speech';
import { countWords } from '../utils/storage';

interface TranslatorViewProps {
  sourceText: string;
  onSourceTextChange: (value: string) => void;
  sourceLang: SourceLanguageOption;
  targetLang: LanguageCode;
  onSelectSourceLang: (lang: SourceLanguageOption) => void;
  onSwapLanguages: () => void;
  tone: ToneMode;
  onSelectTone: (tone: ToneMode) => void;
  result: TranslationResult | null;
  isTranslating: boolean;
  isLoadingDetails: boolean;
  error: string | null;
  onTranslate: (overrideText?: string, overrideTone?: ToneMode) => void;
  onClear: () => void;
  isCurrentSaved: boolean;
  onToggleSave: () => void;
  onLoadStarter: (text: string, tone: ToneMode) => void;
  focusSignal: number;
}

const MAX_CHARS = 5000;

export function TranslatorView({
  sourceText,
  onSourceTextChange,
  sourceLang,
  targetLang,
  onSelectSourceLang,
  onSwapLanguages,
  tone,
  onSelectTone,
  result,
  isTranslating,
  isLoadingDetails,
  error,
  onTranslate,
  onClear,
  isCurrentSaved,
  onToggleSave,
  onLoadStarter,
  focusSignal,
}: TranslatorViewProps) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showRomanization, setShowRomanization] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [myVoiceAvailable, setMyVoiceAvailable] = useState(false);
  const [pasteNotice, setPasteNotice] = useState<string | null>(null);

  useEffect(() => {
    setSpeechSupported(Boolean(getSpeechRecognitionConstructor()));
    const updateVoices = () => setMyVoiceAvailable(canSpeakLanguage('my'));
    updateVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', updateVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', updateVoices);
        stopSpeaking();
      };
    }
    return undefined;
  }, []);

  useEffect(() => {
    if (focusSignal > 0) {
      textareaRef.current?.focus();
    }
  }, [focusSignal]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const resolvedSourceForDisplay: LanguageCode =
    sourceLang === 'auto' ? result?.detectedSource ?? 'en' : sourceLang;
  const resolvedTargetForDisplay: LanguageCode =
    sourceLang === 'auto' ? result?.resolvedTarget ?? targetLang : targetLang;

  const isSourceMyanmar = resolvedSourceForDisplay === 'my';
  const isTargetMyanmar = resolvedTargetForDisplay === 'my';

  const canSpeakSource =
    sourceText.trim().length > 0 &&
    (resolvedSourceForDisplay === 'en' || myVoiceAvailable);
  const canSpeakTarget =
    Boolean(result?.translation.trim()) &&
    (resolvedTargetForDisplay === 'en' || myVoiceAvailable);

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Clipboard API may be blocked in restricted frames
    }
  };

  const handlePaste = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        const next = clip.slice(0, MAX_CHARS);
        onSourceTextChange(next);
        setPasteNotice(null);
      }
    } catch {
      setPasteNotice('Press Ctrl+V (or Cmd+V) to paste directly.');
      window.setTimeout(() => setPasteNotice(null), 2600);
    }
  };

  const handleToggleDictation = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) return;

    const recognition = new RecognitionCtor();
    recognition.lang = resolvedSourceForDisplay === 'my' ? 'my-MM' : 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) {
        const merged = sourceText.trim()
          ? `${sourceText.trim()} ${transcript}`
          : transcript;
        onSourceTextChange(merged.slice(0, MAX_CHARS));
      }
    };
    recognition.onerror = () => {
      setIsListening(false);
    };
    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      onTranslate();
    }
  };

  const activeToneMeta = TONE_OPTIONS.find((item) => item.id === tone) ?? TONE_OPTIONS[0];
  const charCount = sourceText.length;
  const wordCount = countWords(sourceText);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-balance text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
            English to Myanmar Translator
          </h1>
          <p className="mt-1.5 text-sm text-[var(--color-muted)]">
            Translate naturally in standard Myanmar Unicode with pronunciation guides and register control.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Translation tone"
          className="inline-flex w-fit items-center gap-1 rounded-lg bg-slate-200/70 p-1"
        >
          {TONE_OPTIONS.map((option) => {
            const active = tone === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectTone(option.id)}
                title={option.description}
                className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-white text-[var(--color-ink)] shadow-sm'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <section
        aria-label="Translation workspace"
        className="overflow-hidden rounded-xl border border-[var(--color-line)] bg-white"
      >
        {/* Direction Toolbar */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center border-b border-[var(--color-line)] px-3 py-2.5 sm:px-5">
          <div className="flex items-center gap-1 sm:gap-2">
            {(
              [
                { id: 'en', label: 'English' },
                { id: 'my', label: 'Myanmar' },
                { id: 'auto', label: 'Auto-detect' },
              ] as Array<{ id: SourceLanguageOption; label: string }>
            ).map((option) => {
              const active = sourceLang === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => onSelectSourceLang(option.id)}
                  className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-[var(--color-jade-soft)] text-[var(--color-jade)]'
                      : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
            {sourceLang === 'auto' && result && (
              <span className="hidden text-xs text-[var(--color-subtle)] sm:inline">
                · Detected {result.detectedSource === 'my' ? 'Myanmar' : 'English'}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onSwapLanguages}
            aria-label="Swap source and target languages"
            title="Swap languages"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
          >
            <ArrowLeftRight className="h-4 w-4" />
          </button>

          <div className="flex items-center justify-end gap-2">
            <span className="whitespace-nowrap px-2.5 py-1.5 text-sm font-semibold text-[var(--color-ink)]">
              {resolvedTargetForDisplay === 'my' ? 'Myanmar' : 'English'}
            </span>
            <span className="hidden text-xs text-[var(--color-subtle)] md:inline">
              · {activeToneMeta.myanmarLabel}
            </span>
          </div>
        </div>

        {/* Two-column Editor & Result */}
        <div className="grid grid-cols-1 items-stretch divide-y divide-[var(--color-line)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Source Pane */}
          <div className="flex min-h-[280px] flex-col justify-between p-4 sm:min-h-[320px] sm:p-5">
            <div className="flex-1">
              <div className="relative">
                <textarea
                  ref={textareaRef}
                  value={sourceText}
                  onChange={(e) => onSourceTextChange(e.target.value.slice(0, MAX_CHARS))}
                  onKeyDown={handleKeyDown}
                  placeholder={
                    sourceLang === 'my'
                      ? 'မြန်မာစာ ရိုက်ထည့်ပါ...'
                      : 'Enter English text to translate into Myanmar...'
                  }
                  aria-label="Source text"
                  spellCheck={sourceLang !== 'my'}
                  className={`min-h-[190px] w-full resize-none bg-transparent pr-8 text-[17px] leading-relaxed text-[var(--color-ink)] placeholder:text-slate-400 focus:outline-none sm:min-h-[220px] sm:text-lg ${
                    isSourceMyanmar ? 'font-myanmar' : ''
                  }`}
                />
                {sourceText && (
                  <button
                    type="button"
                    onClick={onClear}
                    aria-label="Clear text"
                    title="Clear text"
                    className="absolute top-0 right-0 flex h-8 w-8 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {pasteNotice && (
                <p className="mt-2 text-xs text-[var(--color-muted)]">{pasteNotice}</p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-3">
              <div className="flex items-center gap-1">
                {canSpeakSource && (
                  <button
                    type="button"
                    onClick={() => speakText(sourceText, resolvedSourceForDisplay)}
                    aria-label="Listen to source text"
                    title="Listen"
                    className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                  >
                    <Volume2 className="h-4 w-4" />
                  </button>
                )}
                {speechSupported && (
                  <button
                    type="button"
                    onClick={handleToggleDictation}
                    aria-label={isListening ? 'Stop voice input' : 'Start voice input'}
                    title={isListening ? 'Stop dictation' : 'Voice input'}
                    className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                      isListening
                        ? 'bg-red-50 text-red-700'
                        : 'text-[var(--color-muted)] hover:bg-slate-100 hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {isListening ? (
                      <MicOff className="h-4 w-4" />
                    ) : (
                      <Mic className="h-4 w-4" />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePaste}
                  aria-label="Paste from clipboard"
                  title="Paste"
                  className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                >
                  <ClipboardPaste className="h-4 w-4" />
                </button>
                {sourceText && (
                  <button
                    type="button"
                    onClick={() => handleCopy(sourceText, 'source')}
                    aria-label="Copy source text"
                    title="Copy source"
                    className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                  >
                    {copiedKey === 'source' ? (
                      <Check className="h-4 w-4 text-[var(--color-jade)]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono text-xs tabular-nums text-[var(--color-subtle)]">
                  {wordCount} {wordCount === 1 ? 'word' : 'words'} · {charCount}/{MAX_CHARS}
                </span>
                <button
                  type="button"
                  onClick={() => onTranslate()}
                  disabled={isTranslating || !sourceText.trim()}
                  className="shrink-0 whitespace-nowrap rounded-lg bg-[var(--color-jade)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-jade-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isTranslating ? 'Translating…' : 'Translate'}
                </button>
              </div>
            </div>
          </div>

          {/* Target Result Pane */}
          <div className="flex min-h-[280px] flex-col justify-between bg-[#fafbfc] p-4 sm:min-h-[320px] sm:p-5">
            <div className="flex-1">
              {isTranslating ? (
                <div className="space-y-3 py-1" aria-live="polite" aria-busy="true">
                  <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200/80" />
                  <div className="h-5 w-3/5 animate-pulse rounded bg-slate-200/80" />
                  <div className="mt-5 h-3.5 w-2/5 animate-pulse rounded bg-slate-200/60" />
                </div>
              ) : error ? (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50/70 p-4 text-sm text-red-900"
                >
                  <p className="font-medium">Translation failed</p>
                  <p className="mt-1 text-red-800">{error}</p>
                  <button
                    type="button"
                    onClick={() => onTranslate()}
                    className="mt-3 inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-red-200 bg-white px-3 py-1.5 text-xs font-medium text-red-800 transition-colors hover:bg-red-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Retry
                  </button>
                </div>
              ) : result ? (
                <div>
                  <p
                    className={`whitespace-pre-wrap text-[19px] font-medium text-[var(--color-ink)] sm:text-[21px] ${
                      isTargetMyanmar ? 'font-myanmar leading-[1.9]' : 'leading-relaxed'
                    }`}
                  >
                    {result.translation}
                  </p>
                  {showRomanization && result.romanization && (
                    <p className="mt-4 text-sm leading-relaxed text-[var(--color-muted)]">
                      {result.romanization}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-[17px] leading-relaxed text-slate-400">
                  {targetLang === 'my'
                    ? 'Myanmar translation will appear here.'
                    : 'English translation will appear here.'}
                </p>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-3">
              <div className="flex items-center gap-1">
                {result && !isTranslating && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopy(result.translation, 'target')}
                      className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-medium text-[var(--color-muted)] transition-colors hover:bg-slate-200/60 hover:text-[var(--color-ink)]"
                    >
                      {copiedKey === 'target' ? (
                        <>
                          <Check className="h-4 w-4 text-[var(--color-jade)]" />
                          <span className="text-[var(--color-jade)]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>

                    {canSpeakTarget && (
                      <button
                        type="button"
                        onClick={() =>
                          speakText(result.translation, resolvedTargetForDisplay)
                        }
                        aria-label="Listen to translation"
                        title="Listen"
                        className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-200/60 hover:text-[var(--color-ink)]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={onToggleSave}
                      className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 text-xs font-medium transition-colors ${
                        isCurrentSaved
                          ? 'bg-[var(--color-jade-soft)] text-[var(--color-jade)]'
                          : 'text-[var(--color-muted)] hover:bg-slate-200/60 hover:text-[var(--color-ink)]'
                      }`}
                    >
                      {isCurrentSaved ? (
                        <>
                          <BookmarkCheck className="h-4 w-4" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Bookmark className="h-4 w-4" />
                          <span>Save</span>
                        </>
                      )}
                    </button>
                  </>
                )}
              </div>

              {result && !isTranslating && (
                <button
                  type="button"
                  onClick={() => setShowRomanization((prev) => !prev)}
                  className="shrink-0 whitespace-nowrap text-xs font-medium text-[var(--color-muted)] transition-colors hover:text-[var(--color-ink)]"
                >
                  {showRomanization ? 'Hide pronunciation' : 'Show pronunciation'}
                </button>
              )}

              {!result && !isTranslating && (
                <span className="text-xs text-[var(--color-subtle)]">
                  Shortcut: Ctrl/⌘ + Enter
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Rich Language Breakdown */}
      {result && !isTranslating && !error && (
        (isLoadingDetails ||
          result.alternatives.length > 0 ||
          result.examples.length > 0 ||
          result.grammarNotes.length > 0) && (
          <section
            aria-label="Translation details"
            className="mt-8 grid grid-cols-1 gap-8 border-t border-[var(--color-line)] pt-8 lg:grid-cols-12"
          >
            {isLoadingDetails &&
            result.alternatives.length === 0 &&
            result.examples.length === 0 &&
            result.grammarNotes.length === 0 ? (
              <>
                <div className="space-y-4 lg:col-span-7">
                  <div className="h-4 w-36 animate-pulse rounded bg-slate-200/80" />
                  <div className="space-y-3 border-t border-[var(--color-line)] pt-3">
                    <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200/70" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-slate-200/60" />
                  </div>
                  <div className="space-y-3 border-t border-[var(--color-line)] pt-3">
                    <div className="h-4 w-3/5 animate-pulse rounded bg-slate-200/70" />
                    <div className="h-3 w-2/5 animate-pulse rounded bg-slate-200/60" />
                  </div>
                </div>
                <div className="space-y-4 lg:col-span-5">
                  <div className="h-4 w-44 animate-pulse rounded bg-slate-200/80" />
                  <div className="space-y-3 border-t border-[var(--color-line)] pt-3">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-200/70" />
                    <div className="h-3 w-5/6 animate-pulse rounded bg-slate-200/60" />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-8 lg:col-span-7">
                  {result.alternatives.length > 0 && (
                    <div>
                      <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                        Alternative Phrasings
                      </h2>
                      <ul className="mt-3 divide-y divide-[var(--color-line)]">
                        {result.alternatives.map((alt, idx) => {
                          const altKey = `alt-${idx}`;
                          return (
                            <li
                              key={altKey}
                              className="flex items-start justify-between gap-4 py-3"
                            >
                              <div className="min-w-0">
                                <p
                                  className={`text-[15px] font-medium text-[var(--color-ink)] ${
                                    isTargetMyanmar ? 'font-myanmar' : ''
                                  }`}
                                >
                                  {alt.text}
                                </p>
                                <p className="mt-0.5 text-xs text-[var(--color-muted)]">
                                  {alt.nuance}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleCopy(alt.text, altKey)}
                                aria-label="Copy alternative"
                                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-200/70 hover:text-[var(--color-ink)]"
                              >
                                {copiedKey === altKey ? (
                                  <Check className="h-3.5 w-3.5 text-[var(--color-jade)]" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  )}

                  {result.examples.length > 0 && (
                    <div>
                      <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                        Example Sentences
                      </h2>
                      <ul className="mt-3 divide-y divide-[var(--color-line)]">
                        {result.examples.map((example, idx) => (
                          <li key={`ex-${idx}`} className="py-3.5">
                            <p className="text-sm font-medium text-[var(--color-ink)]">
                              {example.source}
                            </p>
                            <p className="font-myanmar mt-1 text-[15px] text-[var(--color-ink)]">
                              {example.target}
                            </p>
                            {example.romanization && (
                              <p className="mt-1 text-xs text-[var(--color-muted)]">
                                {example.romanization}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {result.grammarNotes.length > 0 && (
                  <div className="lg:col-span-5">
                    <h2 className="text-sm font-semibold text-[var(--color-ink)]">
                      Vocabulary & Usage Notes
                    </h2>
                    <dl className="mt-3 divide-y divide-[var(--color-line)]">
                      {result.grammarNotes.map((item, idx) => (
                        <div key={`note-${idx}`} className="py-3">
                          <dt className="flex flex-wrap items-baseline gap-2">
                            <span className="font-myanmar text-sm font-semibold text-[var(--color-ink)]">
                              {item.term}
                            </span>
                            <span aria-hidden="true" className="text-xs text-slate-300">
                              ·
                            </span>
                            <span className="text-xs font-medium text-[var(--color-jade)]">
                              {item.meaning}
                            </span>
                          </dt>
                          <dd className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
                            {item.note}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                )}
              </>
            )}
          </section>
        )
      )}

      {/* Starter Phrases when idle */}
      {!result && !isTranslating && !error && (
        <section
          aria-label="Common phrases"
          className="mt-10 border-t border-[var(--color-line)] pt-8"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-sm font-semibold text-[var(--color-ink)]">
              Common Phrases
            </h2>
            <p className="text-xs text-[var(--color-subtle)]">
              Select any phrase to translate and inspect usage notes
            </p>
          </div>
          <div className="mt-4 grid grid-cols-1 divide-y divide-[var(--color-line)] md:grid-cols-2 md:gap-x-10 md:divide-y-0">
            {STARTER_PHRASES.map((phrase) => (
              <button
                key={phrase.text}
                type="button"
                onClick={() => onLoadStarter(phrase.text, phrase.tone)}
                className="group flex flex-col items-start border-b border-[var(--color-line)] py-4 text-left transition-colors hover:bg-white/70 md:px-2"
              >
                <div className="flex items-center gap-2 text-xs text-[var(--color-subtle)]">
                  <span>{phrase.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="capitalize">{phrase.tone}</span>
                </div>
                <span className="mt-1 text-sm font-medium text-[var(--color-ink)] group-hover:text-[var(--color-jade)]">
                  {phrase.text}
                </span>
                <span className="font-myanmar mt-1 text-sm text-[var(--color-muted)]">
                  {phrase.myanmar}
                </span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
