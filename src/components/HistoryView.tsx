import { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Search,
  Trash2,
} from 'lucide-react';
import type { HistoryItem } from '../types';
import { formatRelativeTime } from '../utils/storage';

interface HistoryViewProps {
  items: HistoryItem[];
  savedKeys: Set<string>;
  onToggleSaveItem: (item: HistoryItem) => void;
  onRestore: (item: HistoryItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onGoToTranslator: () => void;
}

export function HistoryView({
  items,
  savedKeys,
  onToggleSaveItem,
  onRestore,
  onDelete,
  onClearAll,
  onGoToTranslator,
}: HistoryViewProps) {
  const [query, setQuery] = useState('');
  const [directionFilter, setDirectionFilter] = useState<'all' | 'en-my' | 'my-en'>('all');
  const [confirmClear, setConfirmClear] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const dir = `${item.sourceLang}-${item.targetLang}`;
      if (directionFilter !== 'all' && dir !== directionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.sourceText.toLowerCase().includes(q) ||
        item.result.translation.toLowerCase().includes(q) ||
        item.result.romanization.toLowerCase().includes(q)
      );
    });
  }, [items, query, directionFilter]);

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

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--color-ink)]">
            Translation History
          </h1>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Recent translations are stored locally in your browser so you can revisit them anytime.
          </p>
        </div>

        {items.length > 0 && (
          <div className="flex items-center gap-2">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onClearAll();
                    setConfirmClear(false);
                  }}
                  className="shrink-0 whitespace-nowrap rounded-lg bg-red-700 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-red-800"
                >
                  Confirm Clear
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="shrink-0 whitespace-nowrap rounded-lg border border-[var(--color-line)] bg-white px-3.5 py-2 text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="shrink-0 whitespace-nowrap rounded-lg border border-[var(--color-line)] bg-white px-4 py-2 text-sm font-medium text-[var(--color-muted)] transition-colors hover:bg-slate-50 hover:text-[var(--color-ink)]"
              >
                Clear History
              </button>
            )}
          </div>
        )}
      </div>

      {items.length > 0 && (
        <div className="mt-6 flex flex-col gap-3 border-b border-[var(--color-line)] pb-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search history…"
              aria-label="Search history"
              className="w-full rounded-lg border border-[var(--color-line)] bg-white py-2 pr-3 pl-9 text-sm text-[var(--color-ink)] placeholder:text-slate-400 focus:border-[var(--color-jade)] focus:outline-none"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter by direction"
            className="inline-flex w-fit items-center gap-1 rounded-lg bg-slate-200/70 p-1"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'en-my', label: 'EN → MY' },
                { id: 'my-en', label: 'MY → EN' },
              ] as const
            ).map((option) => {
              const active = directionFilter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setDirectionFilter(option.id)}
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
      )}

      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-[var(--color-line)] bg-white px-6 py-14 text-center">
          <h2 className="text-base font-semibold text-[var(--color-ink)]">
            No translation history yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[var(--color-muted)]">
            Your recent English and Myanmar translations will appear here automatically.
          </p>
          <button
            type="button"
            onClick={onGoToTranslator}
            className="mt-5 rounded-lg bg-[var(--color-jade)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-jade-hover)]"
          >
            Start Translating
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-8 py-12 text-center">
          <p className="text-sm text-[var(--color-muted)]">
            No history entries match your current search or filter.
          </p>
        </div>
      ) : (
        <ul className="mt-2 divide-y divide-[var(--color-line)] rounded-xl border border-[var(--color-line)] bg-white">
          {filtered.map((item) => {
            const key = `${item.sourceText.trim().toLowerCase()}::${item.result.translation.trim()}`;
            const isSaved = savedKeys.has(key);
            return (
              <li key={item.id} className="p-4 sm:p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-subtle)]">
                      <span>
                        {item.sourceLang.toUpperCase()} → {item.targetLang.toUpperCase()}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{item.tone}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatRelativeTime(item.createdAt)}
                      </span>
                    </div>

                    <p
                      className={`mt-2 text-[15px] text-[var(--color-muted)] ${
                        item.sourceLang === 'my' ? 'font-myanmar' : ''
                      }`}
                    >
                      {item.sourceText}
                    </p>
                    <p
                      className={`mt-1 text-base font-medium text-[var(--color-ink)] ${
                        item.targetLang === 'my' ? 'font-myanmar' : ''
                      }`}
                    >
                      {item.result.translation}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(item.result.translation, item.id)}
                      aria-label="Copy translation"
                      title="Copy"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                    >
                      {copiedId === item.id ? (
                        <Check className="h-4 w-4 text-[var(--color-jade)]" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSaveItem(item)}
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
                    <button
                      type="button"
                      onClick={() => onRestore(item)}
                      aria-label="Open in translator"
                      title="Open in translator"
                      className="flex h-9 w-9 items-center justify-center rounded-md text-[var(--color-muted)] transition-colors hover:bg-slate-100 hover:text-[var(--color-ink)]"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label="Delete history item"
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
