import {
  Activity,
  Bike,
  Dumbbell,
  Flame,
  Footprints,
  Music,
  Trophy,
  Waves,
  Wind,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ActivityVisual {
  Icon: LucideIcon;
  bgClass: string;
  textClass: string;
}

const VISUAL_MAP: Record<string, ActivityVisual> = {
  walking: {
    Icon: Footprints,
    bgClass: 'bg-brand-50 border-brand-100 dark:bg-brand-500/15 dark:border-brand-500/30',
    textClass: 'text-brand-700 dark:text-brand-300',
  },
  cycling: {
    Icon: Bike,
    bgClass: 'bg-teal-50 border-teal-100 dark:bg-teal-500/15 dark:border-teal-500/30',
    textClass: 'text-teal-700 dark:text-teal-300',
  },
  sports: {
    Icon: Trophy,
    bgClass: 'bg-amber-50 border-amber-100 dark:bg-amber-500/15 dark:border-amber-500/30',
    textClass: 'text-amber-700 dark:text-amber-300',
  },
  running: {
    Icon: Activity,
    bgClass: 'bg-brand-50 border-brand-100 dark:bg-brand-500/15 dark:border-brand-500/30',
    textClass: 'text-brand-800 dark:text-brand-300',
  },
  'yoga & stretching': {
    Icon: Wind,
    bgClass: 'bg-cyan-50 border-cyan-100 dark:bg-cyan-500/15 dark:border-cyan-500/30',
    textClass: 'text-cyan-700 dark:text-cyan-300',
  },
  'home workout': {
    Icon: Dumbbell,
    bgClass: 'bg-slate-100 border-slate-200 dark:bg-slate-800 dark:border-slate-700',
    textClass: 'text-slate-700 dark:text-slate-300',
  },
  dancing: {
    Icon: Music,
    bgClass: 'bg-rose-50 border-rose-100 dark:bg-rose-500/15 dark:border-rose-500/30',
    textClass: 'text-rose-700 dark:text-rose-300',
  },
  swimming: {
    Icon: Waves,
    bgClass: 'bg-sky-50 border-sky-100 dark:bg-sky-500/15 dark:border-sky-500/30',
    textClass: 'text-sky-700 dark:text-sky-300',
  },
};

const DEFAULT_VISUAL: ActivityVisual = {
  Icon: Flame,
  bgClass: 'bg-brand-50 border-brand-100 dark:bg-brand-500/15 dark:border-brand-500/30',
  textClass: 'text-brand-700 dark:text-brand-300',
};

export function getActivityVisual(activityName: string): ActivityVisual {
  const key = activityName.trim().toLowerCase();
  return VISUAL_MAP[key] ?? DEFAULT_VISUAL;
}

export function ActivityIconTile({
  activity,
  size = 'md',
}: {
  activity: string;
  size?: 'sm' | 'md';
}) {
  const { Icon, bgClass, textClass } = getActivityVisual(activity);
  const boxSize = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-[18px] w-[18px]';

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center border ${boxSize} ${bgClass} ${textClass}`}
    >
      <Icon className={iconSize} strokeWidth={2} />
    </div>
  );
}

export function EnergyMeter({ level }: { level: number }) {
  const clamped = Math.max(1, Math.min(5, Math.round(level)));
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Energy ${clamped} out of 5`}>
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={`h-2.5 w-1.5 rounded-[2px] transition-colors ${
              step <= clamped ? 'bg-brand-500 dark:bg-brand-400' : 'bg-slate-200 dark:bg-slate-700'
            }`}
          />
        ))}
      </span>
      <span className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">{clamped}/5</span>
    </span>
  );
}
