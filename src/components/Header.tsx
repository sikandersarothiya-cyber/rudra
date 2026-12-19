import { Moon, Plus, Sun } from 'lucide-react';
import { ActiveTab } from '../types/activity';
import { ColorMode } from '../utils/themes';

interface HeaderProps {
  activeTab: ActiveTab;
  colorMode: ColorMode;
  onToggleColorMode: () => void;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenLogModal: () => void;
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'history', label: 'History' },
  { id: 'timer', label: 'Timer' },
  { id: 'milestones', label: 'Milestones' },
];

export function Header({
  activeTab,
  colorMode,
  onToggleColorMode,
  onSelectTab,
  onOpenLogModal,
}: HeaderProps) {
  const isDark = colorMode === 'dark';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/90 backdrop-blur-md transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-4 px-4 md:h-16 md:gap-8 md:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('dashboard')}
          className="motion-btn cursor-pointer whitespace-nowrap shrink-0 font-display text-lg font-bold tracking-tight text-slate-900 hover:text-brand-700 dark:text-slate-100 dark:hover:text-brand-400 md:text-xl"
        >
          FitStreak
        </button>

        {/* Zone 2: Clean single-line text navigation links with animated underline */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative cursor-pointer whitespace-nowrap shrink-0 py-2 text-sm font-medium transition-colors duration-150 ${
                  isActive
                    ? 'text-brand-700 dark:text-brand-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
                aria-current={isActive ? 'page' : undefined}
              >
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="animate-tab-underline absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-brand-600 dark:bg-brand-400"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme mode toggle + primary action */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onToggleColorMode}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="motion-btn flex h-[38px] w-[38px] cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-700 md:h-[40px] md:w-[40px]"
          >
            {isDark ? (
              <Sun key="sun" className="animate-mode-icon h-4 w-4" strokeWidth={2.1} />
            ) : (
              <Moon key="moon" className="animate-mode-icon h-4 w-4" strokeWidth={2.1} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenLogModal}
            className="motion-btn group inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-brand-600 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-brand-700 hover:shadow-sm md:min-h-[40px] md:px-4 md:py-2"
          >
            <Plus
              className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:rotate-90"
              strokeWidth={2.25}
            />
            <span className="hidden sm:inline">Log Activity</span>
            <span className="sm:hidden">Log</span>
          </button>
        </div>
      </div>
    </header>
  );
}
