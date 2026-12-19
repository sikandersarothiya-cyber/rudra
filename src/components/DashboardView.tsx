import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Info,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ActiveTab,
  ActivityEntry,
  DashboardAnalytics,
  SmartAlert,
} from '../types/activity';
import { formatDisplayDate } from '../utils/dateUtils';

interface DashboardViewProps {
  analytics: DashboardAnalytics;
  weeklyGoal: number;
  recentEntries: ActivityEntry[];
  onUpdateGoal: (nextGoal: number) => void;
  onOpenLogModal: () => void;
  onEditEntry: (entry: ActivityEntry) => void;
  onRequestDeleteEntry: (entry: ActivityEntry) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

const CHART_GREENS = [
  '#059669',
  '#10b981',
  '#34d399',
  '#6ee7b7',
  '#0f766e',
  '#14b8a6',
];

function AlertRow({ alert }: { alert: SmartAlert }) {
  const styles =
    alert.tone === 'warning'
      ? {
          wrap: 'border-amber-200 bg-amber-50/75 text-amber-950',
          iconWrap: 'text-amber-700',
          detail: 'text-amber-800/90',
          Icon: AlertCircle,
        }
      : alert.tone === 'success'
        ? {
            wrap: 'border-emerald-200 bg-emerald-50/75 text-emerald-950',
            iconWrap: 'text-emerald-700',
            detail: 'text-emerald-800/90',
            Icon: CheckCircle2,
          }
        : {
            wrap: 'border-slate-200 bg-slate-50/90 text-slate-900',
            iconWrap: 'text-slate-600',
            detail: 'text-slate-600',
            Icon: Info,
          };

  const Icon = styles.Icon;

  return (
    <div className={`flex items-start gap-3 rounded-xl border p-4 ${styles.wrap}`}>
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${styles.iconWrap}`} strokeWidth={2} />
      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-slate-500">{alert.title}</p>
        <p className="mt-0.5 text-sm font-semibold leading-snug">{alert.message}</p>
        {alert.detail && (
          <p className={`mt-1 text-xs leading-relaxed ${styles.detail}`}>{alert.detail}</p>
        )}
      </div>
    </div>
  );
}

export function DashboardView({
  analytics,
  weeklyGoal,
  recentEntries,
  onUpdateGoal,
  onOpenLogModal,
  onEditEntry,
  onRequestDeleteEntry,
  onNavigateTab,
}: DashboardViewProps) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(weeklyGoal));
  const [goalError, setGoalError] = useState<string | null>(null);

  const openGoalEditor = () => {
    setGoalDraft(String(weeklyGoal));
    setGoalError(null);
    setEditingGoal(true);
  };

  const submitGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(goalDraft.trim());
    if (!goalDraft.trim() || !Number.isInteger(parsed)) {
      setGoalError('Enter a whole number of minutes.');
      return;
    }
    if (parsed < 30 || parsed > 2500) {
      setGoalError('Choose a weekly goal between 30 and 2,500 minutes.');
      return;
    }
    onUpdateGoal(parsed);
    setEditingGoal(false);
    setGoalError(null);
  };

  const earnedBadgesCount = analytics.badges.filter((b) => b.earned).length;

  return (
    <div className="space-y-6">
      {/* Page Heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Weekly Movement Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Last 7 days including today · All data stays saved privately in this browser
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigateTab('timer')}
          className="inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
        >
          Open Workout Timer
          <ArrowRight className="h-4 w-4 text-slate-500" />
        </button>
      </div>

      {/* Hero Weekly Goal Card */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-medium text-slate-500">Weekly Active Minutes Goal</p>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
              <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-5xl">
                {analytics.weeklyTotalMinutes}
              </span>
              <span className="font-mono text-lg text-slate-400 tabular-nums">
                / {weeklyGoal} min
              </span>
            </div>
            <p className="mt-1.5 text-sm text-slate-600">
              {analytics.weeklyGoalRemaining > 0
                ? `${analytics.weeklyGoalRemaining} minutes remaining to reach this week's target`
                : `Goal achieved — ${analytics.weeklyTotalMinutes - weeklyGoal} bonus minutes logged`}
            </p>
          </div>

          {!editingGoal ? (
            <button
              type="button"
              onClick={openGoalEditor}
              className="inline-flex min-h-[40px] w-fit cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              <Edit3 className="h-4 w-4" />
              Edit Goal
            </button>
          ) : (
            <form
              onSubmit={submitGoal}
              noValidate
              className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:min-w-[280px]"
            >
              <label htmlFor="weekly-goal-input" className="text-xs font-medium text-slate-700">
                Weekly Target (minutes)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="weekly-goal-input"
                  type="number"
                  inputMode="numeric"
                  min={30}
                  max={2500}
                  step={10}
                  value={goalDraft}
                  onChange={(e) => {
                    setGoalDraft(e.target.value);
                    if (goalError) setGoalError(null);
                  }}
                  className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="submit"
                  className="min-h-[40px] cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-emerald-600 px-3.5 text-sm font-medium text-white transition-colors hover:bg-emerald-700"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingGoal(false);
                    setGoalError(null);
                  }}
                  className="min-h-[40px] cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>
              {goalError && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {goalError}
                </p>
              )}
            </form>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="mb-2 flex items-center justify-between text-xs font-medium text-slate-600">
            <span>Progress towards weekly target</span>
            <span className="font-mono font-semibold text-emerald-700 tabular-nums">
              {analytics.weeklyGoalPercent}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={analytics.weeklyGoalPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Weekly active minutes goal progress"
            className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100"
          >
            <div
              className="h-full w-full origin-left rounded-full bg-emerald-600 transition-transform duration-300 ease-out"
              style={{ transform: `scaleX(${analytics.weeklyGoalPercent / 100})` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-slate-400 font-mono tabular-nums">
            <span>0 min</span>
            <span>{Math.round(weeklyGoal / 2)} min</span>
            <span>{weeklyGoal} min</span>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Active Days (7d)</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
            {analytics.weeklyActiveDays}
            <span className="text-base font-normal text-slate-400"> / 7</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {analytics.weeklySessionCount}{' '}
            {analytics.weeklySessionCount === 1 ? 'session' : 'sessions'} logged
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Current Streak</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
            {analytics.currentStreak}
            <span className="text-base font-normal text-slate-400">
              {' '}
              {analytics.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Best: {analytics.longestStreak} {analytics.longestStreak === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Avg Energy After</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
            {analytics.weeklyAvgEnergy !== null ? analytics.weeklyAvgEnergy.toFixed(1) : '—'}
            <span className="text-base font-normal text-slate-400"> / 5</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {analytics.weeklyAvgEnergy !== null ? 'Last 7 days rating' : 'No logs this week'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="text-xs font-medium text-slate-500">Badges Earned</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums sm:text-3xl">
            {earnedBadgesCount}
            <span className="text-base font-normal text-slate-400">
              {' '}
              / {analytics.badges.length}
            </span>
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('milestones')}
            className="mt-1 cursor-pointer text-xs font-medium text-emerald-700 hover:underline"
          >
            View badges
          </button>
        </div>
      </section>

      {/* Smart Alerts (F6) */}
      <section aria-label="Smart activity alerts" className="space-y-3">
        <div className="flex items-baseline justify-between">
          <h2 className="text-base font-semibold text-slate-900">Smart Alerts</h2>
          <span className="text-xs text-slate-500">Updates live from your activity dates &amp; goal</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {analytics.smartAlerts.map((alert) => (
            <AlertRow key={alert.id} alert={alert} />
          ))}
        </div>
      </section>

      {/* Charts 2-Column Split */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Minutes by Activity Type */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Minutes by Activity Type</h2>
              <p className="mt-0.5 text-xs text-slate-500">Breakdown for the last 7 days</p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {analytics.byActivityType.length}{' '}
              {analytics.byActivityType.length === 1 ? 'type' : 'types'}
            </span>
          </div>

          {analytics.byActivityType.length === 0 ? (
            <div className="flex h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center">
              <p className="text-sm font-medium text-slate-700">No activities in the last 7 days</p>
              <p className="mt-1 text-xs text-slate-500">
                Log a session to see your breakdown chart here.
              </p>
              <button
                type="button"
                onClick={onOpenLogModal}
                className="mt-3 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-medium text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Log Activity
              </button>
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.byActivityType}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 12, fill: '#64748b' }}
                    axisLine={{ stroke: '#e2e8f0' }}
                    tickLine={false}
                    unit="m"
                  />
                  <YAxis
                    type="category"
                    dataKey="activity"
                    width={112}
                    tick={{ fontSize: 12, fill: '#334155' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{
                      borderRadius: '10px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                      boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                    }}
                    formatter={(value: unknown) => [`${Number(value)} min`, 'Active Time']}
                  />
                  <Bar dataKey="minutes" radius={[0, 6, 6, 0]} maxBarSize={28}>
                    {analytics.byActivityType.map((entry, idx) => (
                      <Cell
                        key={entry.activity}
                        fill={CHART_GREENS[idx % CHART_GREENS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Last 7 Days Daily Minutes */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Daily Movement (Last 7 Days)</h2>
              <p className="mt-0.5 text-xs text-slate-500">Spot gaps and keep active days balanced</p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {analytics.weeklyTotalMinutes} min total
            </span>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.dailyLast7}
                margin={{ top: 4, right: 8, left: -12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#e2e8f0' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  axisLine={false}
                  tickLine={false}
                  unit="m"
                />
                <Tooltip
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
                  }}
                  labelFormatter={(_, payload) => {
                    const item = payload?.[0]?.payload as { shortDate?: string; label?: string } | undefined;
                    return item ? `${item.label} · ${item.shortDate}` : '';
                  }}
                  formatter={(value: unknown) => [`${Number(value)} min`, 'Active Time']}
                />
                <Bar dataKey="minutes" radius={[6, 6, 0, 0]} maxBarSize={38}>
                  {analytics.dailyLast7.map((day) => (
                    <Cell
                      key={day.date}
                      fill={
                        day.minutes === 0
                          ? '#e2e8f0'
                          : day.isToday
                            ? '#047857'
                            : '#059669'
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Recent Activity Preview */}
      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Recent Entries</h2>
            <p className="mt-0.5 text-xs text-slate-500">Newest first</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 text-sm font-medium text-emerald-700 hover:text-emerald-800 hover:underline"
          >
            View all history
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {recentEntries.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-700">No activities logged yet</p>
            <p className="mt-1 text-xs text-slate-500">
              Start by recording today&apos;s walk, cycle, stretch, or sport session.
            </p>
            <button
              type="button"
              onClick={onOpenLogModal}
              className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Log First Activity
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentEntries.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70 sm:px-6"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {entry.activity}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="text-xs text-slate-500">{formatDisplayDate(entry.date)}</span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      Energy {entry.energy}/5
                    </span>
                  </div>
                  {entry.note && (
                    <p className="mt-0.5 truncate text-xs text-slate-500">{entry.note}</p>
                  )}
                </div>

                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                  <span className="mr-1 font-mono text-sm font-semibold text-emerald-700 tabular-nums">
                    {entry.minutes} min
                  </span>
                  <button
                    type="button"
                    onClick={() => onEditEntry(entry)}
                    aria-label={`Edit ${entry.activity}`}
                    className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDeleteEntry(entry)}
                    aria-label={`Delete ${entry.activity}`}
                    className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
