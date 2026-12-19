import { Award, History, LayoutGrid, Timer } from 'lucide-react';
import { ActiveTab } from '../types/activity';

interface MobileBottomNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
}

const MOBILE_ITEMS: Array<{
  id: ActiveTab;
  label: string;
  Icon: typeof LayoutGrid;
}> = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutGrid },
  { id: 'history', label: 'History', Icon: History },
  { id: 'timer', label: 'Timer', Icon: Timer },
  { id: 'milestones', label: 'Badges', Icon: Award },
];

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200/90 bg-white/95 backdrop-blur-md transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900/95 md:hidden"
    >
      <div className="grid h-[60px] grid-cols-4 items-center">
        {MOBILE_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`motion-btn relative flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                isActive
                  ? 'text-brand-700 dark:text-brand-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="animate-tab-underline absolute top-0 h-[2px] w-8 rounded-full bg-brand-600 dark:bg-brand-400"
                />
              )}
              <Icon
                className={`h-[20px] w-[20px] transition-transform duration-200 ${
                  isActive ? 'animate-pop-in -translate-y-[1px]' : ''
                }`}
                strokeWidth={isActive ? 2.25 : 1.85}
              />
              <span className="text-[11px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
