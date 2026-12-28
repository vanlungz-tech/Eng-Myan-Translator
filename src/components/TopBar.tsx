import type { ActiveView } from '../types';

interface TopBarProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
  onPrimaryAction: () => void;
  isTranslating: boolean;
  phrasebookCount: number;
  historyCount: number;
}

export function TopBar({
  activeView,
  onNavigate,
  onPrimaryAction,
  isTranslating,
  phrasebookCount,
  historyCount,
}: TopBarProps) {
  const navItems: Array<{ id: ActiveView; label: string; count?: number }> = [
    { id: 'translator', label: 'Translator' },
    { id: 'dictionary', label: 'Dictionary' },
    { id: 'phrasebook', label: 'Phrasebook', count: phrasebookCount },
    { id: 'history', label: 'History', count: historyCount },
  ];

  const primaryLabel =
    activeView === 'translator'
      ? isTranslating
        ? 'Translating…'
        : 'Translate'
      : 'New Translation';

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--color-line)] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('translator')}
          className="shrink-0 whitespace-nowrap text-lg font-bold tracking-tight text-[var(--color-ink)] transition-colors hover:text-[var(--color-jade)]"
        >
          Sarpay Translate
        </button>

        <nav
          aria-label="Primary navigation"
          className="flex items-center gap-5 sm:gap-7"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-[var(--color-jade)]'
                    : 'text-[var(--color-muted)] hover:text-[var(--color-ink)]'
                }`}
              >
                <span>{item.label}</span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span className="ml-1.5 font-mono text-xs tabular-nums text-[var(--color-subtle)]">
                    {item.count}
                  </span>
                )}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute right-0 bottom-0 left-0 h-0.5 bg-[var(--color-jade)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden shrink-0 sm:flex">
          <button
            type="button"
            onClick={onPrimaryAction}
            disabled={activeView === 'translator' && isTranslating}
            className="shrink-0 whitespace-nowrap rounded-lg bg-[var(--color-jade)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--color-jade-hover)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {primaryLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
