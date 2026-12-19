import { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Compass,
  Flame,
  Footprints,
  Lock,
  Target,
  Zap,
} from 'lucide-react';
import parkShoesBanner from '../assets/images/milestones_park_shoes_1797687104027.jpg';
import { useCountUp } from '../hooks/useCountUp';
import { ActivityEntry, BadgeInfo, DashboardAnalytics } from '../types/activity';
import { ActivityIconTile, EnergyMeter } from '../utils/activityVisuals';
import { formatFullDate, getLastNDays, getTodayString } from '../utils/dateUtils';

interface MilestonesViewProps {
  analytics: DashboardAnalytics;
  entries: ActivityEntry[];
}

function BadgeIcon({ name, earned }: { name: BadgeInfo['icon']; earned: boolean }) {
  const cls = `h-5 w-5 ${
    earned ? 'text-brand-700 dark:text-brand-300' : 'text-slate-400 dark:text-slate-500'
  }`;
  switch (name) {
    case 'flame':
      return <Flame className={cls} strokeWidth={2} />;
    case 'target':
      return <Target className={cls} strokeWidth={2} />;
    case 'calendar':
      return <Calendar className={cls} strokeWidth={2} />;
    case 'zap':
      return <Zap className={cls} strokeWidth={2} />;
    case 'compass':
      return <Compass className={cls} strokeWidth={2} />;
    case 'footprints':
      return <Footprints className={cls} strokeWidth={2} />;
  }
}

function getHeatClass(minutes: number): string {
  if (minutes <= 0) {
    return 'bg-slate-100 border-slate-200/80 text-slate-400 dark:bg-slate-800/80 dark:border-slate-700/80 dark:text-slate-500';
  }
  if (minutes < 25) {
    return 'bg-brand-100 border-brand-200 text-brand-900 dark:bg-brand-900/55 dark:border-brand-700/60 dark:text-brand-200';
  }
  if (minutes < 45) {
    return 'bg-brand-300 border-brand-400 text-brand-950 dark:bg-brand-700/75 dark:border-brand-500/70 dark:text-white';
  }
  if (minutes < 60) {
    return 'bg-brand-500 border-brand-600 text-white dark:bg-brand-500 dark:border-brand-400 dark:text-white';
  }
  return 'bg-brand-700 border-brand-800 text-white dark:bg-brand-400 dark:border-brand-300 dark:text-slate-950';
}

export function MilestonesView({ analytics, entries }: MilestonesViewProps) {
  const [bannerFailed, setBannerFailed] = useState(false);
  const [selectedDay, setSelectedDay] = useState<{ date: string; minutes: number } | null>(null);

  const earnedCount = analytics.badges.filter((b) => b.earned).length;
  const completedMilestones = analytics.milestones.filter((m) => m.completed).length;

  const animatedHours = useCountUp(Number((analytics.lifetimeMinutes / 60).toFixed(1)), 680, 1);
  const animatedEarned = useCountUp(earnedCount, 540);
  const animatedBestStreak = useCountUp(analytics.longestStreak, 540);

  const todayStr = getTodayString();

  // 28-day movement consistency heatmap data
  const heatmapDays = useMemo(() => {
    const dates = getLastNDays(28, todayStr);
    const map = new Map<string, number>();
    for (const entry of entries) {
      map.set(entry.date, (map.get(entry.date) ?? 0) + entry.minutes);
    }
    return dates.map((date) => ({
      date,
      minutes: map.get(date) ?? 0,
      dayNumber: Number(date.slice(8, 10)),
      isToday: date === todayStr,
    }));
  }, [entries, todayStr]);

  const activeDaysLast28 = heatmapDays.filter((d) => d.minutes > 0).length;

  // All-time favorite activities breakdown
  const favoriteActivities = useMemo(() => {
    const map = new Map<string, { minutes: number; sessions: number; energySum: number }>();
    for (const entry of entries) {
      const name = entry.activity.trim();
      const prev = map.get(name) ?? { minutes: 0, sessions: 0, energySum: 0 };
      map.set(name, {
        minutes: prev.minutes + entry.minutes,
        sessions: prev.sessions + 1,
        energySum: prev.energySum + entry.energy,
      });
    }
    const maxMin = Math.max(1, ...Array.from(map.values()).map((v) => v.minutes));
    return Array.from(map.entries())
      .map(([activity, stats]) => ({
        activity,
        minutes: stats.minutes,
        sessions: stats.sessions,
        avgEnergy: stats.energySum / stats.sessions,
        pctOfTop: Math.round((stats.minutes / maxMin) * 100),
      }))
      .sort((a, b) => b.minutes - a.minutes)
      .slice(0, 6);
  }, [entries]);

  return (
    <div className="animate-view-in space-y-6">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-slate-900 to-slate-950 text-white shadow-sm dark:ring-1 dark:ring-white/10">
        {!bannerFailed && (
          <img
            src={parkShoesBanner}
            alt="Running shoes and steel water bottle on a sunlit park bench"
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
            className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-950/92 via-slate-950/78 to-slate-950/55"
        />

        <div className="relative z-10 flex flex-col gap-6 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
          <div className="max-w-lg">
            <p className="text-xs font-medium tracking-wide text-brand-300">
              Consistency &amp; Progress
            </p>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-4xl">
              Streak Badges &amp; Milestones
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-200/95">
              Every walk, ride, and stretch builds up over time. Track your last 4 weeks and unlock badges as your routine sticks.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 sm:gap-6">
            <div>
              <p className="text-[11px] font-medium text-brand-200/80">Total Time</p>
              <p className="mt-0.5 font-mono text-2xl font-semibold text-white tabular-nums sm:text-3xl">
                {animatedHours.toFixed(1)}h
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-brand-200/80">Badges</p>
              <p className="mt-0.5 font-mono text-2xl font-semibold text-white tabular-nums sm:text-3xl">
                {animatedEarned}/{analytics.badges.length}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-brand-200/80">Best Streak</p>
              <p className="mt-0.5 font-mono text-2xl font-semibold text-white tabular-nums sm:text-3xl">
                {animatedBestStreak}d
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 28-Day Movement Consistency Heatmap + Favorite Activities */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Heatmap */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6 lg:col-span-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">28-Day Consistency Map</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Active on{' '}
                <span className="font-mono font-semibold text-slate-800 tabular-nums dark:text-slate-200">
                  {activeDaysLast28}
                </span>{' '}
                of the last 28 days
              </p>
            </div>

            <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Less</span>
              <span className="h-3 w-3 rounded-[3px] border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800" />
              <span className="h-3 w-3 rounded-[3px] border border-brand-200 bg-brand-100 dark:border-brand-700/60 dark:bg-brand-900/55" />
              <span className="h-3 w-3 rounded-[3px] border border-brand-400 bg-brand-300 dark:border-brand-500/70 dark:bg-brand-700/75" />
              <span className="h-3 w-3 rounded-[3px] border border-brand-600 bg-brand-500 dark:border-brand-400 dark:bg-brand-500" />
              <span className="h-3 w-3 rounded-[3px] border border-brand-800 bg-brand-700 dark:border-brand-300 dark:bg-brand-400" />
              <span>More</span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-2">
            {heatmapDays.map((day, idx) => {
              const isSelected = selectedDay?.date === day.date;
              return (
                <button
                  key={day.date}
                  type="button"
                  onClick={() => setSelectedDay({ date: day.date, minutes: day.minutes })}
                  title={`${formatFullDate(day.date)}: ${day.minutes} min`}
                  style={{ '--stagger': idx } as React.CSSProperties}
                  className={`animate-heat-tile flex aspect-square cursor-pointer items-center justify-center rounded-lg border font-mono text-xs font-medium tabular-nums transition-transform duration-150 hover:scale-110 active:scale-95 ${getHeatClass(
                    day.minutes
                  )} ${
                    day.isToday
                      ? 'ring-2 ring-slate-900 ring-offset-1 dark:ring-slate-100 dark:ring-offset-slate-900'
                      : ''
                  } ${
                    isSelected
                      ? 'ring-2 ring-brand-600 ring-offset-1 dark:ring-brand-400 dark:ring-offset-slate-900'
                      : ''
                  }`}
                >
                  {day.dayNumber}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex min-h-[24px] items-center justify-between text-xs text-slate-600 dark:text-slate-400">
            {selectedDay ? (
              <span>
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  {formatFullDate(selectedDay.date)}
                </strong>
                {' · '}
                <span className="font-mono font-medium text-brand-700 tabular-nums dark:text-brand-400">
                  {selectedDay.minutes} active min
                </span>
              </span>
            ) : (
              <span className="text-slate-400 dark:text-slate-500">Tap any square to inspect that day&apos;s minutes</span>
            )}
            <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">Ring = today</span>
          </div>
        </div>

        {/* All-Time Favorite Activities */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6 lg:col-span-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Top Activities (All-Time)</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Ranked by total minutes across {analytics.lifetimeSessions} saved sessions
            </p>
          </div>

          {favoriteActivities.length === 0 ? (
            <div className="flex h-[200px] items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/70 px-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/40 dark:text-slate-400">
              Log activities to reveal your top favorites here.
            </div>
          ) : (
            <ul className="space-y-4">
              {favoriteActivities.map((item, idx) => (
                <li
                  key={item.activity}
                  style={{ '--stagger': idx } as React.CSSProperties}
                  className="animate-stagger group space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="transition-transform duration-200 group-hover:scale-105">
                        <ActivityIconTile activity={item.activity} size="sm" />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {item.activity}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {item.sessions} {item.sessions === 1 ? 'session' : 'sessions'}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden sm:inline-flex">
                        <EnergyMeter level={item.avgEnergy} />
                      </span>
                      <span className="font-mono text-sm font-semibold text-brand-700 tabular-nums dark:text-brand-400">
                        {item.minutes} min
                      </span>
                    </div>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                    <div
                      className="animate-bar-grow h-full w-full rounded-full bg-brand-500 dark:bg-brand-400"
                      style={{ '--bar-scale': item.pctOfTop / 100 } as React.CSSProperties}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Badges Grid */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Activity Streak Badges</h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {earnedCount} / {analytics.badges.length} unlocked
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {analytics.badges.map((badge, idx) => (
            <article
              key={badge.id}
              style={{ '--stagger': idx } as React.CSSProperties}
              className={`animate-stagger motion-card group rounded-2xl border p-5 ${
                badge.earned
                  ? 'border-brand-200 bg-gradient-to-br from-brand-50/90 to-white shadow-xs dark:border-brand-500/35 dark:from-brand-950/50 dark:to-slate-900'
                  : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 ${
                    badge.earned
                      ? 'border-brand-200 bg-brand-100/90 dark:border-brand-500/35 dark:bg-brand-500/20'
                      : 'border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <BadgeIcon name={badge.icon} earned={badge.earned} />
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    badge.earned ? 'text-brand-700 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {badge.earned ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Earned
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      In progress
                    </>
                  )}
                </span>
              </div>

              <h3 className="mt-4 text-sm font-semibold text-slate-900 dark:text-slate-100">{badge.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{badge.description}</p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs dark:border-slate-800">
                <span className="text-slate-500 dark:text-slate-400">{badge.requirement}</span>
                <span className="font-mono font-medium text-slate-800 tabular-nums dark:text-slate-200">
                  {badge.progressText}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Personal Activity Milestones */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Personal Activity Milestones</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Cumulative targets across all saved activity history
            </p>
          </div>
          <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
            {completedMilestones} / {analytics.milestones.length} completed
          </span>
        </div>

        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {analytics.milestones.map((milestone, idx) => {
            const pct = Math.min(100, Math.round((milestone.current / milestone.target) * 100));
            return (
              <li
                key={milestone.id}
                style={{ '--stagger': idx } as React.CSSProperties}
                className="animate-stagger py-4 first:pt-0 last:pb-0"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {milestone.title}
                    </span>
                    <span
                      className={`ml-2 text-xs ${
                        milestone.completed
                          ? 'font-medium text-brand-700 dark:text-brand-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {milestone.completed ? 'Completed' : `${pct}% complete`}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-medium text-slate-700 tabular-nums dark:text-slate-300">
                    {milestone.current} / {milestone.target} {milestone.unit}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{milestone.description}</p>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className={`animate-bar-grow h-full w-full rounded-full ${
                      milestone.completed ? 'animate-goal-sheen bg-brand-600 dark:bg-brand-500' : 'bg-brand-500/85'
                    }`}
                    style={{ '--bar-scale': pct / 100 } as React.CSSProperties}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
