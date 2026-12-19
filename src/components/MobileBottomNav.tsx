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
      className="pb-safe fixed right-0 bottom-0 left-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md md:hidden"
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
              className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
                isActive ? 'text-emerald-700' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Icon className="h-[20px] w-[20px]" strokeWidth={isActive ? 2.25 : 1.85} />
              <span className="text-[11px] font-medium leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
