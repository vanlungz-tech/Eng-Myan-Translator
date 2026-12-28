import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Search,
  Volume2,
} from 'lucide-react';
import {
  OFFLINE_CATEGORIES,
  OFFLINE_DICTIONARY,
  type OfflineCategory,
  type OfflineEntry,
} from '../data/offlineDictionary';
import { speakText } from '../utils/speech';

interface DictionaryViewProps {
  savedKeys: Set<string>;
  onToggleSaveEntry: (entry: OfflineEntry) => void;
}

export function DictionaryView({
  savedKeys,
  onToggleSaveEntry,
}: DictionaryViewProps) {
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | OfflineCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rawQ = query.trim();
    return OFFLINE_DICTIONARY.filter((entry) => {
      if (categoryFilter !== 'All' && entry.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        entry.en.toLowerCase().includes(q) ||
        entry.my.includes(rawQ) ||
        entry.romanization.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [query, categoryFilter]);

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

  const canSpeak =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Offline Dictionary
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Instant lookup across {OFFLINE_DICTIONARY.length} everyday English and Myanmar phrases — works without an internet connection.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[var(--color-subtle)]">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      <div className="mt-6 space-y-3 border-b border-[var(--color-line)] pb-4">
        <div className="relative w-full md:max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search English, Myanmar, or pronunciation…"
            aria-label="Search offline dictionary"
            className="w-full rounded-lg border border-[var(--color-line)] bg-white py-2.5 pr-3 pl-9 text-sm text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-jade)] focus:outline-none"
          />
        </div>

        <div
          role="tablist"
          aria-label="Filter dictionary by category"
          className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1"
        >
          {(['All', ...OFFLINE_CATEGORIES] as Array<'All' | OfflineCategory>).map(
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

      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[var(--color-line)] bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-[var(--color-ink)]">
            No offline entries matched “{query}”
          </p>
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            Try a shorter keyword or switch to Translator when online for full sentence translation.
          </p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white">
          {filtered.map((entry) => {
            const key = `${entry.en.trim().toLowerCase()}::${entry.my.trim()}`;
            const isSaved = savedKeys.has(key);
            return (
              <li
                key={entry.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-subtle)]">
                    <span>{entry.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">{entry.tone}</span>
                  </div>
                  <div className="mt-1 grid grid-cols-1 gap-1 md:grid-cols-2 md:items-baseline md:gap-6">
                    <p className="text-[15px] font-medium text-[var(--color-ink)]">
                      {entry.en}
                    </p>
                    <div>
                      <p className="font-myanmar text-base font-medium text-[var(--color-ink)]">
                        {entry.my}
                      </p>
                      <p className="text-xs text-[var(--color-muted)]">
                        {entry.romanization}
                      </p>
                    </div>
                  </div>
                  {entry.note && (
                    <p className="mt-1.5 text-xs text-[var(--color-jade)]">
                      {entry.note}
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  {canSpeak && (
                    <button
                      type="button"
                      onClick={() => speakText(entry.en, 'en')}
                      aria-label={`Listen to ${entry.en}`}
                      title="Listen"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleCopy(entry.my, entry.id)}
                    aria-label={`Copy ${entry.my}`}
                    title="Copy Myanmar"
                    className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                  >
                    {copiedId === entry.id ? (
                      <Check className="h-4 w-4 text-[var(--color-jade)]" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSaveEntry(entry)}
                    aria-label={isSaved ? 'Remove from phrasebook' : 'Save to phrasebook'}
                    title={isSaved ? 'Saved' : 'Save'}
                    className={`flex h-9 w-9 items-center justify-center rounded-md transition-colors ${
                      isSaved
                        ? 'bg-[var(--color-jade-soft)] text-[var(--color-jade)]'
                        : 'text-[var(--color-muted)] hover:bg-slate-100 hover:text-[var(--color-ink)]'
                    }`}
                  >
                    {isSaved ? (
                      <BookmarkCheck className="h-4 w-4" />
                    ) : (
                      <Bookmark className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
