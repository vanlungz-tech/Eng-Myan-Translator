import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Copy,
  Download,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import { PHRASE_CATEGORIES } from '../data/starterPhrases';
import type { PhraseCategory, SavedPhrase } from '../types';
import { formatRelativeTime } from '../utils/storage';

interface PhrasebookViewProps {
  phrases: SavedPhrase[];
  onDelete: (id: string) => void;
  onUpdate: (id: string, patch: Partial<Pick<SavedPhrase, 'category' | 'note'>>) => void;
  onOpenInTranslator: (phrase: SavedPhrase) => void;
  onGoToTranslator: () => void;
}

function csvEscape(value: string): string {
  const safe = value.replace(/\r?\n/g, ' ').replace(/"/g, '""');
  return `"${safe}"`;
}

export function PhrasebookView({
  phrases,
  onDelete,
  onUpdate,
  onOpenInTranslator,
  onGoToTranslator,
}: PhrasebookViewProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PhraseCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftNote, setDraftNote] = useState('');
  const [draftCategory, setDraftCategory] = useState<PhraseCategory>('Daily');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return phrases.filter((item) => {
      if (categoryFilter !== 'All' && item.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.sourceText.toLowerCase().includes(q) ||
        item.translatedText.toLowerCase().includes(q) ||
        item.romanization.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q)
      );
    });
  }, [phrases, query, categoryFilter]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleStartEdit = (phrase: SavedPhrase) => {
    setEditingId(phrase.id);
    setDraftNote(phrase.note);
    setDraftCategory(phrase.category);
  };

  const handleSaveEdit = (id: string) => {
    onUpdate(id, { note: draftNote.trim(), category: draftCategory });
    setEditingId(null);
  };

  const handleExportCsv = () => {
    if (filtered.length === 0) return;
    const header = [
      'Source Language',
      'Target Language',
      'Source Text',
      'Translation',
      'Pronunciation',
      'Tone',
      'Category',
      'Note',
    ].join(',');
    const rows = filtered.map((p) =>
      [
        csvEscape(p.sourceLang),
        csvEscape(p.targetLang),
        csvEscape(p.sourceText),
        csvEscape(p.translatedText),
        csvEscape(p.romanization),
        csvEscape(p.tone),
        csvEscape(p.category),
        csvEscape(p.note),
      ].join(',')
    );
    const csv = `\uFEFF${[header, ...rows].join('\n')}`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sarpay-phrasebook.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Saved Phrasebook
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Keep useful expressions organized for work, study, and everyday conversation.
          </p>
        </div>

        {phrases.length > 0 && (
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex w-fit shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--color-line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        )}
      </div>

      {phrases.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 border-b border-[var(--color-line)] pb-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved phrases…"
              aria-label="Search saved phrases"
              className="w-full rounded-lg border border-[var(--color-line)] bg-white py-2 pr-3 pl-9 text-sm text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-jade)] focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter by category"
            className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
          >
            {(['All', ...PHRASE_CATEGORIES] as Array<'All' | PhraseCategory>).map(
              (category) => {
                const active = categoryFilter === category;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategoryFilter(category)}
                    className={`shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-[var(--color-ink)] shadow-sm'
                        : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {category}
                  </button>
                );
              }
            )}
          </div>
        </div>
      )}

      {phrases.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[var(--color-line)] bg-white px-6 py-14 text-center">
          <h2 className="text-base font-semibold text-[var(--color-ink)]">
            No saved phrases yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--color-muted)]">
            Translate a phrase and click Save to keep it here with its pronunciation and notes.
          </p>
          <button
            type="button"
            onClick={onGoToTranslator}
            className="mt-5 rounded-lg bg-[var(--color-jade)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-jade-hover)]"
          >
            Go to Translator
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 py-12 text-center">
          <p className="text-sm text-[var(--color-muted)]">
            No phrases match your current search or category filter.
          </p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white">
          {filtered.map((phrase) => {
            const isEditing = editingId === phrase.id;
            return (
              <li key={phrase.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-subtle)]">
                      <span>
                        {phrase.sourceLang.toUpperCase()} → {phrase.targetLang.toUpperCase()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{phrase.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span>{phrase.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatRelativeTime(phrase.savedAt)}
                      </span>
                    </div>

                    <p
                      className={`mt-2 text-[15px] text-[var(--color-muted)] ${
                        phrase.sourceLang === 'my' ? 'font-myanmar' : ''
                      }`}
                    >
                      {phrase.sourceText}
                    </p>
                    <p
                      className={`mt-1 text-lg font-medium text-[var(--color-ink)] ${
                        phrase.targetLang === 'my' ? 'font-myanmar' : ''
                      }`}
                    >
                      {phrase.translatedText}
                    </p>
                    {phrase.romanization && (
                      <p className="mt-1 text-xs text-[var(--color-muted)]">
                        {phrase.romanization}
                      </p>
                    )}

                    {!isEditing && phrase.note && (
                      <p className="mt-2 text-xs text-[var(--color-jade)]">
                        Note: {phrase.note}
                      </p>
                    )}

                    {isEditing && (
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                        <select
                          value={draftCategory}
                          onChange={(e) =>
                            setDraftCategory(e.target.value as PhraseCategory)
                          }
                          aria-label="Category"
                          className="rounded-md border border-[var(--color-line)] bg-white px-2.5 py-1.5 text-xs text-[var(--color-ink)]"
                        >
                          {PHRASE_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={draftNote}
                          onChange={(e) => setDraftNote(e.target.value)}
                          placeholder="Add a personal usage note…"
                          aria-label="Personal note"
                          className="flex-1 rounded-md border border-[var(--color-line)] bg-white px-3 py-1.5 text-xs text-[var(--color-ink)]"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEdit(phrase.id)}
                            className="shrink-0 whitespace-nowrap rounded-md bg-[var(--color-jade)] px-3 py-1.5 text-xs font-medium text-white hover:bg-[var(--color-jade-hover)]"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="shrink-0 whitespace-nowrap rounded-md border border-[var(--color-line)] px-3 py-1.5 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(phrase.translatedText, phrase.id)}
                      aria-label="Copy translation"
                      title="Copy translation"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                    >
                      {copiedId === phrase.id ? (
                        <Check className="h-4 w-4 text-[var(--color-jade)]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEdit(phrase)}
                      aria-label="Edit note and category"
                      title="Edit"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenInTranslator(phrase)}
                      aria-label="Open in translator"
                      title="Open in translator"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(phrase.id)}
                      aria-label="Delete saved phrase"
                      title="Delete"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
