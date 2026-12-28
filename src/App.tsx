import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { DictionaryView } from './components/DictionaryView';
import { HistoryView } from './components/HistoryView';
import { PhrasebookView } from './components/PhrasebookView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { TopBar } from './components/TopBar';
import { TranslatorView } from './components/TranslatorView';
import {
  lookupExactOfflineTranslation,
  type OfflineEntry,
} from './data/offlineDictionary';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type {
  ActiveView,
  HistoryItem,
  LanguageCode,
  PhraseCategory,
  SavedPhrase,
  SourceLanguageOption,
  ToneMode,
  TranslationResult,
} from './types';
import {
  loadHistory,
  loadPhrasebook,
  saveHistory,
  savePhrasebook,
} from './utils/storage';

function phraseKey(sourceText: string, translatedText: string): string {
  return `${sourceText.trim().toLowerCase()}::${translatedText.trim()}`;
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('translator');
  const [sourceText, setSourceText] = useState('');
  const [sourceLang, setSourceLang] = useState<SourceLanguageOption>('en');
  const [targetLang, setTargetLang] = useState<LanguageCode>('my');
  const [tone, setTone] = useState<ToneMode>('natural');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focusSignal, setFocusSignal] = useState(0);

  const isOnline = useOnlineStatus();
  const [offlineSourceNotice, setOfflineSourceNotice] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(() => loadHistory());
  const [phrasebook, setPhrasebook] = useState<SavedPhrase[]>(() => loadPhrasebook());

  const abortRef = useRef<AbortController | null>(null);
  const detailsAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    saveHistory(history);
  }, [history]);

  useEffect(() => {
    savePhrasebook(phrasebook);
  }, [phrasebook]);

  const savedKeys = useMemo(() => {
    const set = new Set<string>();
    for (const entry of phrasebook) {
      set.add(phraseKey(entry.sourceText, entry.translatedText));
    }
    return set;
  }, [phrasebook]);

  const isCurrentSaved = useMemo(() => {
    if (!result || !sourceText.trim()) return false;
    return savedKeys.has(phraseKey(sourceText, result.translation));
  }, [result, sourceText, savedKeys]);

  const runTranslate = useCallback(
    async (options?: {
      text?: string;
      source?: SourceLanguageOption;
      target?: LanguageCode;
      tone?: ToneMode;
    }) => {
      const textToTranslate = (options?.text ?? sourceText).trim();
      const nextSource = options?.source ?? sourceLang;
      const nextTarget = options?.target ?? targetLang;
      const nextTone = options?.tone ?? tone;

      if (!textToTranslate) {
        setError('Please enter text to translate.');
        setFocusSignal((n) => n + 1);
        return;
      }

      abortRef.current?.abort();
      detailsAbortRef.current?.abort();
      setOfflineSourceNotice(null);

      // Instant offline lookup against saved history and built-in dictionary
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        const lowerQuery = textToTranslate.toLowerCase();
        const historyMatch = history.find(
          (item) => item.sourceText.trim().toLowerCase() === lowerQuery
        );
        if (historyMatch) {
          setResult(historyMatch.result);
          setOfflineSourceNotice('Offline mode — shown from your saved translation history.');
          return;
        }
        const dictMatch = lookupExactOfflineTranslation(textToTranslate, nextSource);
        if (dictMatch) {
          const isMyInput =
            nextSource === 'my' ||
            (nextSource === 'auto' && /[\u1000-\u109F]/.test(textToTranslate));
          setResult({
            translation: isMyInput ? dictMatch.en : dictMatch.my,
            romanization: dictMatch.romanization,
            detectedSource: isMyInput ? 'my' : 'en',
            resolvedTarget: isMyInput ? 'en' : 'my',
            tone: dictMatch.tone,
            alternatives: [],
            grammarNotes: dictMatch.note
              ? [{ term: dictMatch.my, meaning: dictMatch.en, note: dictMatch.note }]
              : [],
            examples: [],
          });
          setOfflineSourceNotice('Offline mode — shown from built-in phrase dictionary.');
          return;
        }
        setResult(null);
        setError(
          'You are offline and this phrase is not in the built-in dictionary yet. Open the Dictionary tab to search 120+ offline phrases.'
        );
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;

      setIsTranslating(true);
      setIsLoadingDetails(false);
      setError(null);

      try {
        const response = await fetch('/api/translate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: textToTranslate,
            sourceLang: nextSource,
            targetLang: nextTarget,
            tone: nextTone,
          }),
          signal: controller.signal,
        });

        const data = (await response.json()) as TranslationResult & { error?: string };

        if (!response.ok) {
          throw new Error(data.error || 'Translation request failed. Please try again.');
        }

        setResult(data);
        setIsTranslating(false);

        const entryId = makeId();
        const entry: HistoryItem = {
          id: entryId,
          sourceText: textToTranslate,
          sourceLang: data.detectedSource,
          targetLang: data.resolvedTarget,
          tone: nextTone,
          result: data,
          createdAt: Date.now(),
        };

        setHistory((prev) => {
          const deduped = prev.filter(
            (item) =>
              !(
                item.sourceText.trim().toLowerCase() === textToTranslate.toLowerCase() &&
                item.targetLang === entry.targetLang &&
                item.tone === entry.tone
              )
          );
          return [entry, ...deduped].slice(0, 60);
        });

        // Fetch alternatives, examples, and usage notes in the background
        const detailsController = new AbortController();
        detailsAbortRef.current = detailsController;
        setIsLoadingDetails(true);
        void fetch('/api/translate/details', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: textToTranslate,
            translation: data.translation,
            sourceLang: data.detectedSource,
            targetLang: data.resolvedTarget,
            tone: nextTone,
          }),
          signal: detailsController.signal,
        })
          .then(async (detailsRes) => {
            if (!detailsRes.ok) return;
            const details = (await detailsRes.json()) as {
              alternatives?: TranslationResult['alternatives'];
              grammarNotes?: TranslationResult['grammarNotes'];
              examples?: TranslationResult['examples'];
            };
            const merged: TranslationResult = {
              ...data,
              alternatives: details.alternatives ?? [],
              grammarNotes: details.grammarNotes ?? [],
              examples: details.examples ?? [],
            };
            setResult((current) =>
              current && current.translation === data.translation && current.tone === data.tone
                ? merged
                : current
            );
            setHistory((prev) =>
              prev.map((item) => (item.id === entryId ? { ...item, result: merged } : item))
            );
          })
          .catch(() => {
            // Keep instant primary translation intact if background notes fail or abort
          })
          .finally(() => {
            if (detailsAbortRef.current === detailsController) {
              setIsLoadingDetails(false);
            }
          });
      } catch (err) {
        if ((err as { name?: string }).name === 'AbortError') {
          return;
        }
        setResult(null);
        setError(
          err instanceof Error
            ? err.message
            : 'Could not reach the translation service. Please try again.'
        );
      } finally {
        if (abortRef.current === controller) {
          setIsTranslating(false);
        }
      }
    },
    [sourceText, sourceLang, targetLang, tone, history]
  );

  const handleSelectSourceLang = (nextSource: SourceLanguageOption) => {
    setSourceLang(nextSource);
    if (nextSource === 'en') {
      setTargetLang('my');
    } else if (nextSource === 'my') {
      setTargetLang('en');
    }
    setError(null);
  };

  const handleSwapLanguages = () => {
    const resolvedSource: LanguageCode =
      sourceLang === 'auto' ? result?.detectedSource ?? 'en' : sourceLang;
    const resolvedTarget: LanguageCode =
      sourceLang === 'auto' ? result?.resolvedTarget ?? targetLang : targetLang;

    setSourceLang(resolvedTarget);
    setTargetLang(resolvedSource);
    setError(null);

    if (result?.translation) {
      setSourceText(result.translation);
      setResult(null);
    }
  };

  const handleSelectTone = (nextTone: ToneMode) => {
    setTone(nextTone);
    if (sourceText.trim() && result) {
      void runTranslate({ tone: nextTone });
    }
  };

  const handleClear = () => {
    abortRef.current?.abort();
    detailsAbortRef.current?.abort();
    setSourceText('');
    setResult(null);
    setError(null);
    setOfflineSourceNotice(null);
    setIsTranslating(false);
    setIsLoadingDetails(false);
    setFocusSignal((n) => n + 1);
  };

  const handleToggleSaveCurrent = () => {
    if (!result || !sourceText.trim()) return;
    const key = phraseKey(sourceText, result.translation);
    if (savedKeys.has(key)) {
      setPhrasebook((prev) =>
        prev.filter((item) => phraseKey(item.sourceText, item.translatedText) !== key)
      );
      return;
    }

    const newPhrase: SavedPhrase = {
      id: makeId(),
      sourceText: sourceText.trim(),
      translatedText: result.translation,
      romanization: result.romanization,
      sourceLang: result.detectedSource,
      targetLang: result.resolvedTarget,
      tone: result.tone,
      category: 'Daily',
      note: '',
      savedAt: Date.now(),
    };
    setPhrasebook((prev) => [newPhrase, ...prev]);
  };

  const handleToggleSaveHistoryItem = (item: HistoryItem) => {
    const key = phraseKey(item.sourceText, item.result.translation);
    if (savedKeys.has(key)) {
      setPhrasebook((prev) =>
        prev.filter((entry) => phraseKey(entry.sourceText, entry.translatedText) !== key)
      );
      return;
    }

    const newPhrase: SavedPhrase = {
      id: makeId(),
      sourceText: item.sourceText,
      translatedText: item.result.translation,
      romanization: item.result.romanization,
      sourceLang: item.sourceLang,
      targetLang: item.targetLang,
      tone: item.tone,
      category: 'Daily',
      note: '',
      savedAt: Date.now(),
    };
    setPhrasebook((prev) => [newPhrase, ...prev]);
  };

  const handleToggleSaveOfflineEntry = (entry: OfflineEntry) => {
    const key = phraseKey(entry.en, entry.my);
    if (savedKeys.has(key)) {
      setPhrasebook((prev) =>
        prev.filter((item) => phraseKey(item.sourceText, item.translatedText) !== key)
      );
      return;
    }

    const mappedCategory: PhraseCategory =
      entry.category === 'Greetings'
        ? 'Greetings'
        : entry.category === 'Travel'
          ? 'Travel'
          : entry.category === 'Work & Study'
            ? 'Work'
            : 'Daily';

    const newPhrase: SavedPhrase = {
      id: makeId(),
      sourceText: entry.en,
      translatedText: entry.my,
      romanization: entry.romanization,
      sourceLang: 'en',
      targetLang: 'my',
      tone: entry.tone,
      category: mappedCategory,
      note: entry.note ?? '',
      savedAt: Date.now(),
    };
    setPhrasebook((prev) => [newPhrase, ...prev]);
  };

  const handleLoadStarter = (text: string, starterTone: ToneMode) => {
    setSourceLang('en');
    setTargetLang('my');
    setSourceText(text);
    setTone(starterTone);
    void runTranslate({ text, source: 'en', target: 'my', tone: starterTone });
  };

  const handleUpdatePhrase = (
    id: string,
    patch: Partial<Pick<SavedPhrase, 'category' | 'note'>>
  ) => {
    setPhrasebook((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const handleOpenPhrase = (phrase: SavedPhrase) => {
    setSourceLang(phrase.sourceLang);
    setTargetLang(phrase.targetLang);
    setTone(phrase.tone);
    setSourceText(phrase.sourceText);
    setError(null);
    setResult({
      translation: phrase.translatedText,
      romanization: phrase.romanization,
      detectedSource: phrase.sourceLang,
      resolvedTarget: phrase.targetLang,
      tone: phrase.tone,
      alternatives: [],
      grammarNotes: [],
      examples: [],
    });
    setActiveView('translator');
  };

  const handleRestoreHistory = (item: HistoryItem) => {
    setSourceLang(item.sourceLang);
    setTargetLang(item.targetLang);
    setTone(item.tone);
    setSourceText(item.sourceText);
    setError(null);
    setResult(item.result);
    setActiveView('translator');
  };

  const handlePrimaryHeaderAction = () => {
    if (activeView === 'translator') {
      void runTranslate();
    } else {
      setActiveView('translator');
      setFocusSignal((n) => n + 1);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-canvas)] text-[var(--color-ink)]">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        onPrimaryAction={handlePrimaryHeaderAction}
        isTranslating={isTranslating}
        phrasebookCount={phrasebook.length}
        historyCount={history.length}
      />

      {!isOnline && (
        <div
          role="status"
          className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900"
        >
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 sm:px-2">
            <span className="inline-flex items-center gap-2 font-medium">
              <WifiOff className="h-3.5 w-3.5 shrink-0" />
              Offline mode — built-in dictionary, Phrasebook, and History remain available.
            </span>
            {activeView !== 'dictionary' && (
              <button
                type="button"
                onClick={() => setActiveView('dictionary')}
                className="shrink-0 whitespace-nowrap font-semibold underline underline-offset-2 hover:text-amber-950"
              >
                Open Offline Dictionary
              </button>
            )}
          </div>
        </div>
      )}

      {offlineSourceNotice && activeView === 'translator' && (
        <div className="mx-auto mt-4 w-full max-w-6xl px-4 sm:px-6">
          <p className="text-xs font-medium text-[var(--color-jade)]">
            {offlineSourceNotice}
          </p>
        </div>
      )}

      <main className="flex-1">
        {activeView === 'translator' && (
          <TranslatorView
            sourceText={sourceText}
            onSourceTextChange={(val) => {
              setSourceText(val);
              if (error) setError(null);
              if (offlineSourceNotice) setOfflineSourceNotice(null);
            }}
            sourceLang={sourceLang}
            targetLang={targetLang}
            onSelectSourceLang={handleSelectSourceLang}
            onSwapLanguages={handleSwapLanguages}
            tone={tone}
            onSelectTone={handleSelectTone}
            result={result}
            isTranslating={isTranslating}
            isLoadingDetails={isLoadingDetails}
            error={error}
            onTranslate={(overrideText, overrideTone) =>
              void runTranslate({ text: overrideText, tone: overrideTone })
            }
            onClear={handleClear}
            isCurrentSaved={isCurrentSaved}
            onToggleSave={handleToggleSaveCurrent}
            onLoadStarter={handleLoadStarter}
            focusSignal={focusSignal}
          />
        )}

        {activeView === 'dictionary' && (
          <DictionaryView
            savedKeys={savedKeys}
            onToggleSaveEntry={handleToggleSaveOfflineEntry}
          />
        )}

        {activeView === 'phrasebook' && (
          <PhrasebookView
            phrases={phrasebook}
            onDelete={(id) =>
              setPhrasebook((prev) => prev.filter((item) => item.id !== id))
            }
            onUpdate={handleUpdatePhrase}
            onOpenInTranslator={handleOpenPhrase}
            onGoToTranslator={() => {
              setActiveView('translator');
              setFocusSignal((n) => n + 1);
            }}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            items={history}
            savedKeys={savedKeys}
            onToggleSaveItem={handleToggleSaveHistoryItem}
            onRestore={handleRestoreHistory}
            onDelete={(id) =>
              setHistory((prev) => prev.filter((item) => item.id !== id))
            }
            onClearAll={() => setHistory([])}
            onGoToTranslator={() => {
              setActiveView('translator');
              setFocusSignal((n) => n + 1);
            }}
          />
        )}
      </main>

      <footer className="mt-12 border-t border-[var(--color-line)] bg-white/60">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-4 py-5 text-xs text-[var(--color-subtle)] sm:flex-row sm:items-center sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span>Sarpay Translate</span>
            <span aria-hidden="true">·</span>
            <span>Standard Myanmar Unicode</span>
            <span aria-hidden="true">·</span>
            <span>Offline dictionary ready</span>
          </div>
          <PWAInstallButton />
        </div>
      </footer>
    </div>
  );
}
