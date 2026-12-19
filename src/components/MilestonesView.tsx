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
import { BadgeInfo, DashboardAnalytics } from '../types/activity';

interface MilestonesViewProps {
  analytics: DashboardAnalytics;
}

function BadgeIcon({ name, earned }: { name: BadgeInfo['icon']; earned: boolean }) {
  const cls = `h-5 w-5 ${earned ? 'text-emerald-700' : 'text-slate-400'}`;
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

export function MilestonesView({ analytics }: MilestonesViewProps) {
  const earnedCount = analytics.badges.filter((b) => b.earned).length;
  const completedMilestones = analytics.milestones.filter((m) => m.completed).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Streak Badges &amp; Milestones
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Celebrate consistency and track your cumulative movement over time
        </p>
      </div>

      {/* Summary Row */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Lifetime Minutes</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
            {analytics.lifetimeMinutes}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {(analytics.lifetimeMinutes / 60).toFixed(1)} hours total
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Total Sessions</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
            {analytics.lifetimeSessions}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {analytics.uniqueActivitiesCount} activity{' '}
            {analytics.uniqueActivitiesCount === 1 ? 'type' : 'types'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Badges Earned</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-emerald-700 tabular-nums sm:text-3xl">
            {earnedCount}
            <span className="text-base font-normal text-slate-400">
              {' '}
              / {analytics.badges.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Longest streak: {analytics.longestStreak}d</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Milestones Met</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
            {completedMilestones}
            <span className="text-base font-normal text-slate-400">
              {' '}
              / {analytics.milestones.length}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Lifetime progress</p>
        </div>
      </section>

      {/* Badges Grid */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Activity Streak Badges</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {analytics.badges.map((badge) => (
            <article
              key={badge.id}
              className={`rounded-2xl border p-5 transition-colors ${
                badge.earned
                  ? 'border-emerald-200 bg-emerald-50/45'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    badge.earned ? 'bg-emerald-100' : 'bg-slate-100'
                  }`}
                >
                  <BadgeIcon name={badge.icon} earned={badge.earned} />
                </div>
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    badge.earned ? 'text-emerald-700' : 'text-slate-400'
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

              <h3 className="mt-4 text-sm font-semibold text-slate-900">{badge.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600">{badge.description}</p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs">
                <span className="text-slate-500">{badge.requirement}</span>
                <span className="font-mono font-medium text-slate-800 tabular-nums">
                  {badge.progressText}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Personal Activity Milestones */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">Personal Activity Milestones</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Cumulative targets across all saved activity history
          </p>
        </div>

        <ul className="divide-y divide-slate-100">
          {analytics.milestones.map((milestone) => {
            const pct = Math.min(100, Math.round((milestone.current / milestone.target) * 100));
            return (
              <li key={milestone.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="text-sm font-semibold text-slate-900">
                      {milestone.title}
                    </span>
                    <span className="ml-2 text-xs text-slate-500">
                      {milestone.completed ? 'Completed' : `${pct}% complete`}
                    </span>
                  </div>
                  <span className="font-mono text-xs font-medium text-slate-700 tabular-nums">
                    {milestone.current} / {milestone.target} {milestone.unit}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">{milestone.description}</p>
                <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      milestone.completed ? 'bg-emerald-600' : 'bg-emerald-500/80'
                    }`}
                    style={{ width: `${pct}%` }}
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
