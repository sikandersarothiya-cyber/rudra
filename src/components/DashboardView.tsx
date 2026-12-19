import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Flame,
  Info,
  Pencil,
  Plus,
  Timer,
  Trash2,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import heroTrack from '../assets/images/hero_fitstreak_track_1797686889494.jpg';
import { useCountUp } from '../hooks/useCountUp';
import {
  ActiveTab,
  ActivityEntry,
  DashboardAnalytics,
  SmartAlert,
} from '../types/activity';
import { ActivityIconTile, EnergyMeter } from '../utils/activityVisuals';
import { formatDisplayDate } from '../utils/dateUtils';
import { THEME_LIST, ThemeId, ThemePalette } from '../utils/themes';

interface DashboardViewProps {
  analytics: DashboardAnalytics;
  weeklyGoal: number;
  recentEntries: ActivityEntry[];
  themeId: ThemeId;
  palette: ThemePalette;
  isDark: boolean;
  onChangeTheme: (id: ThemeId) => void;
  onUpdateGoal: (nextGoal: number) => void;
  onOpenLogModal: () => void;
  onQuickAdd: (activity: string, minutes: number, energy: number) => void;
  onQuickLogForDate: (date: string) => void;
  onCopySummary: () => void;
  onEditEntry: (entry: ActivityEntry) => void;
  onRequestDeleteEntry: (entry: ActivityEntry) => void;
  onNavigateTab: (tab: ActiveTab) => void;
}

function AlertRow({ alert, index }: { alert: SmartAlert; index: number }) {
  const styles =
    alert.tone === 'warning'
      ? {
          wrap: 'border-amber-200/90 bg-amber-50/70 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/35 dark:text-amber-100',
          iconTile: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300',
          title: 'text-amber-800/80 dark:text-amber-300/90',
          detail: 'text-amber-900/75 dark:text-amber-200/80',
          Icon: AlertCircle,
        }
      : alert.tone === 'success'
        ? {
            wrap: 'border-brand-200/90 bg-brand-50/70 text-brand-950 dark:border-brand-500/30 dark:bg-brand-950/35 dark:text-brand-100',
            iconTile: 'bg-brand-100 text-brand-700 dark:bg-brand-500/20 dark:text-brand-300',
            title: 'text-brand-800/80 dark:text-brand-300/90',
            detail: 'text-brand-900/75 dark:text-brand-200/80',
            Icon: CheckCircle2,
          }
        : {
            wrap: 'border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100',
            iconTile: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
            title: 'text-slate-500 dark:text-slate-400',
            detail: 'text-slate-600 dark:text-slate-400',
            Icon: Info,
          };

  const Icon = styles.Icon;

  return (
    <div
      style={{ '--stagger': index } as React.CSSProperties}
      className={`animate-stagger motion-card group flex h-full items-start gap-3.5 rounded-2xl border p-4 sm:p-5 ${styles.wrap}`}
    >
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110 ${styles.iconTile}`}
      >
        <Icon className="h-[18px] w-[18px]" strokeWidth={2.1} />
      </div>
      <div className="min-w-0 flex-1">
        <p className={`text-xs font-medium ${styles.title}`}>{alert.title}</p>
        <p className="mt-0.5 text-sm font-semibold leading-snug">{alert.message}</p>
        {alert.detail && (
          <p className={`mt-1.5 text-xs leading-relaxed ${styles.detail}`}>{alert.detail}</p>
        )}
      </div>
    </div>
  );
}

export function DashboardView({
  analytics,
  weeklyGoal,
  recentEntries,
  themeId,
  palette,
  isDark,
  onChangeTheme,
  onUpdateGoal,
  onOpenLogModal,
  onQuickAdd,
  onQuickLogForDate,
  onCopySummary,
  onEditEntry,
  onRequestDeleteEntry,
  onNavigateTab,
}: DashboardViewProps) {
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalDraft, setGoalDraft] = useState(String(weeklyGoal));
  const [goalError, setGoalError] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [chartMode, setChartMode] = useState<'bar' | 'donut'>('bar');
  const [copiedRecently, setCopiedRecently] = useState(false);

  const handleCopyClick = () => {
    onCopySummary();
    setCopiedRecently(true);
    window.setTimeout(() => setCopiedRecently(false), 1800);
  };

  const dailyPaceTarget = Math.max(10, Math.ceil(weeklyGoal / 7));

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
  const animatedWeeklyMin = useCountUp(analytics.weeklyTotalMinutes, 650);
  const animatedPercent = useCountUp(analytics.weeklyGoalPercent, 700);
  const animatedActiveDays = useCountUp(analytics.weeklyActiveDays, 520);
  const animatedStreak = useCountUp(analytics.currentStreak, 520);
  const animatedAvgEnergy = useCountUp(analytics.weeklyAvgEnergy ?? 0, 560, 1);
  const animatedBadges = useCountUp(earnedBadgesCount, 520);

  const ringRadius = 56;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - analytics.weeklyGoalPercent / 100);
  const goalMet = analytics.weeklyGoalRemaining === 0;

  const gridStroke = isDark ? '#1e293b' : '#f1f5f9';
  const axisStroke = isDark ? '#334155' : '#e2e8f0';
  const tickFill = isDark ? '#94a3b8' : '#64748b';
  const labelTickFill = isDark ? '#cbd5e1' : '#334155';
  const xTickFill = isDark ? '#94a3b8' : '#475569';
  const cursorFill = isDark ? 'rgba(148,163,184,0.08)' : '#f8fafc';
  const tooltipStyle = {
    borderRadius: '12px',
    border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
    backgroundColor: isDark ? '#1e293b' : '#ffffff',
    color: isDark ? '#f1f5f9' : '#0f172a',
    fontSize: '12px',
    boxShadow: isDark ? '0 10px 28px rgba(0,0,0,0.45)' : '0 8px 24px rgba(15,23,42,0.08)',
  };
  const tooltipItemStyle = { color: isDark ? '#e2e8f0' : '#0f172a' };
  const tooltipLabelStyle = { color: isDark ? '#f8fafc' : '#0f172a', fontWeight: 600 };

  return (
    <div className="animate-view-in space-y-6">
      {/* Atmospheric Editorial Hero Goal Card */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-950 via-slate-900 to-slate-950 text-white shadow-sm dark:ring-1 dark:ring-white/10">
        {!heroImgFailed && (
          <img
            src={heroTrack}
            alt="Sunlit outdoor park path curving through emerald trees"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="animate-ken-burns pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-45"
          />
        )}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-950/92 via-slate-950/78 to-slate-950/58"
        />

        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Left content */}
            <div className="max-w-xl">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium tracking-wide text-brand-300">
                  Weekly Movement Overview · Last 7 days
                </p>
                {/* Live Color Theme Picker */}
                <div className="flex items-center gap-1.5" role="group" aria-label="Color theme">
                  <span className="mr-0.5 text-[11px] text-slate-300/80">Theme</span>
                  {THEME_LIST.map((theme) => {
                    const active = theme.id === themeId;
                    return (
                      <button
                        key={theme.id}
                        type="button"
                        onClick={() => onChangeTheme(theme.id)}
                        title={`Switch theme to ${theme.label}`}
                        aria-label={`Switch theme to ${theme.label}`}
                        aria-pressed={active}
                        className={`motion-btn h-5 w-5 cursor-pointer rounded-full border ${
                          active
                            ? 'scale-110 border-white ring-2 ring-white/50'
                            : 'border-white/40 opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: theme.swatch }}
                      />
                    );
                  })}
                </div>
              </div>

              <div className="mt-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h1 className="font-mono text-5xl font-semibold tracking-tight text-white tabular-nums sm:text-6xl">
                  {animatedWeeklyMin}
                </h1>
                <span className="font-mono text-xl text-slate-300/90 tabular-nums sm:text-2xl">
                  / {weeklyGoal} min
                </span>
              </div>

              <p className="mt-2.5 max-w-lg text-sm leading-relaxed text-slate-200/95 sm:text-[15px]">
                {goalMet
                  ? `Target reached with ${analytics.weeklyTotalMinutes - weeklyGoal} bonus minutes logged. Keep your rhythm going!`
                  : `${analytics.weeklyGoalRemaining} active minutes left to reach this week's goal across the last 7 days.`}
              </p>

              {goalMet && (
                <div className="animate-pop-in animate-goal-sheen mt-3.5 inline-flex items-center gap-2 rounded-xl border border-brand-400/35 bg-brand-500/20 px-3.5 py-2 text-xs font-medium text-brand-100 backdrop-blur-sm">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-300" />
                  Weekly goal achieved — Goal Crusher badge unlocked!
                </div>
              )}

              {/* Action Buttons */}
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={onOpenLogModal}
                  className="motion-btn group inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-brand-500 px-5 text-sm font-semibold text-white hover:bg-brand-400 hover:shadow-md"
                >
                  <Plus className="h-4 w-4 transition-transform duration-200 group-hover:rotate-90" strokeWidth={2.5} />
                  Log Activity
                </button>

                <button
                  type="button"
                  onClick={() => onNavigateTab('timer')}
                  className="motion-btn inline-flex min-h-[44px] cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-white/25 bg-white/10 px-4 text-sm font-medium text-white backdrop-blur-sm hover:bg-white/20"
                >
                  <Timer className="h-4 w-4" />
                  Start Timer
                </button>

                {!editingGoal && (
                  <button
                    type="button"
                    onClick={openGoalEditor}
                    className="motion-btn inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-white/20 bg-slate-950/35 px-4 text-sm font-medium text-slate-100 backdrop-blur-sm hover:bg-white/15"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit Goal
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleCopyClick}
                  className="motion-btn inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-white/15 bg-slate-950/25 px-3.5 text-sm font-medium text-slate-200 backdrop-blur-sm hover:bg-white/15"
                >
                  {copiedRecently ? (
                    <>
                      <Check className="animate-pop-in h-4 w-4 text-brand-300" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Share Recap
                    </>
                  )}
                </button>
              </div>

              {/* Inline Goal Editor */}
              {editingGoal && (
                <form
                  onSubmit={submitGoal}
                  noValidate
                  className="animate-field-reveal mt-4 max-w-sm rounded-2xl border border-white/20 bg-slate-950/75 p-4 backdrop-blur-md"
                >
                  <label htmlFor="weekly-goal-input" className="block text-xs font-medium text-brand-200">
                    Set weekly active-minutes target (30–2,500)
                  </label>
                  <div className="mt-2 flex items-center gap-2">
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
                      className="min-h-[40px] w-full rounded-lg border border-white/25 bg-white/10 px-3 font-mono text-sm text-white placeholder:text-slate-400 tabular-nums focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-400/30"
                    />
                    <button
                      type="submit"
                      className="min-h-[40px] cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-brand-500 px-3.5 text-sm font-semibold text-white hover:bg-brand-400"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingGoal(false);
                        setGoalError(null);
                      }}
                      className="min-h-[40px] cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-white/20 bg-white/10 px-3 text-sm font-medium text-slate-200 hover:bg-white/20"
                    >
                      Cancel
                    </button>
                  </div>
                  {goalError && (
                    <p role="alert" className="mt-2 text-xs font-medium text-amber-300">
                      {goalError}
                    </p>
                  )}
                </form>
              )}
            </div>

            {/* Right Progress Ring */}
            <div className="flex items-center gap-5 lg:flex-col lg:items-center lg:gap-2">
              <div className="animate-float-gentle relative flex h-36 w-36 shrink-0 items-center justify-center sm:h-40 sm:w-40">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 140 140" aria-hidden="true">
                  <circle
                    cx="70"
                    cy="70"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.16)"
                    strokeWidth="11"
                  />
                  <circle
                    cx="70"
                    cy="70"
                    r={ringRadius}
                    fill="none"
                    stroke={goalMet ? palette.ringComplete : palette.ring}
                    strokeWidth="11"
                    strokeLinecap="round"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                    className="transition-all duration-700 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-3xl font-semibold text-white tabular-nums">
                    {animatedPercent}%
                  </span>
                  <span className="text-[11px] font-medium text-brand-200/90">
                    {goalMet ? 'Goal met' : 'of goal'}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-300 lg:text-center">
                {analytics.weeklyActiveDays} of 7 days active this week
              </p>
            </div>
          </div>

          {/* Sleek linear progress track anchored at bottom of hero */}
          <div className="mt-6">
            <div
              role="progressbar"
              aria-valuenow={analytics.weeklyGoalPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Weekly active minutes goal progress"
              className="h-2.5 w-full overflow-hidden rounded-full bg-white/15"
            >
              <div
                className={`h-full w-full origin-left rounded-full bg-brand-400 transition-transform duration-700 ease-out ${
                  goalMet ? 'animate-goal-sheen' : ''
                }`}
                style={{ transform: `scaleX(${analytics.weeklyGoalPercent / 100})` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-slate-300/80 tabular-nums">
              <span>0 min</span>
              <span>Midpoint · {Math.round(weeklyGoal / 2)} min</span>
              <span>Target · {weeklyGoal} min</span>
            </div>
          </div>
        </div>
      </section>

      {/* 7-Day Interactive Streak Strip + 1-Tap Quick Add */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Your Last 7 Days</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Tap any day to log activity for that date</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
          {analytics.dailyLast7.map((day, idx) => {
            const active = day.minutes > 0;
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => onQuickLogForDate(day.date)}
                title={`Log activity for ${day.label} (${day.shortDate})`}
                style={{ '--stagger': idx } as React.CSSProperties}
                className={`animate-stagger motion-btn group flex min-h-[76px] cursor-pointer flex-col items-center justify-center rounded-xl border px-1 py-2.5 hover:-translate-y-[2px] ${
                  active
                    ? 'border-brand-200 bg-brand-50/90 text-brand-900 hover:border-brand-300 hover:shadow-xs dark:border-brand-500/40 dark:bg-brand-500/15 dark:text-brand-200 dark:hover:border-brand-400/60'
                    : day.isToday
                      ? 'border-brand-500/70 bg-white text-slate-900 hover:bg-brand-50/40 dark:border-brand-400/70 dark:bg-slate-800/80 dark:text-slate-100 dark:hover:bg-brand-500/10'
                      : 'border-slate-200/80 bg-slate-50/70 text-slate-500 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400 dark:hover:border-slate-700 dark:hover:bg-slate-800'
                }`}
              >
                <span
                  className={`text-[11px] font-medium ${
                    day.isToday
                      ? 'text-brand-700 dark:text-brand-300'
                      : active
                        ? 'text-brand-800 dark:text-brand-300'
                        : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {day.label}
                </span>
                <span
                  className={`mt-1.5 font-mono text-xs font-semibold tabular-nums sm:text-sm ${
                    active ? 'text-brand-800 dark:text-brand-200' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {active ? `${day.minutes}m` : '—'}
                </span>
                <span
                  aria-hidden="true"
                  className={`mt-1.5 h-1.5 w-6 rounded-full transition-all duration-200 group-hover:w-8 ${
                    active
                      ? 'bg-brand-500 dark:bg-brand-400'
                      : day.isToday
                        ? 'bg-brand-200 group-hover:bg-brand-400 dark:bg-brand-500/40 dark:group-hover:bg-brand-400'
                        : 'bg-slate-200 group-hover:bg-slate-300 dark:bg-slate-700 dark:group-hover:bg-slate-600'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* One-tap quick add strip */}
        <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-3.5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick-log for today:</span>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: '+15m Walk', activity: 'Walking', minutes: 15, energy: 4 },
              { label: '+20m Stretch', activity: 'Yoga & Stretching', minutes: 20, energy: 4 },
              { label: '+25m Workout', activity: 'Home Workout', minutes: 25, energy: 4 },
              { label: '+30m Cycling', activity: 'Cycling', minutes: 30, energy: 5 },
              { label: '+45m Sports', activity: 'Sports', minutes: 45, energy: 5 },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => onQuickAdd(item.activity, item.minutes, item.energy)}
                className="motion-btn min-h-[34px] cursor-pointer whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-slate-50/80 px-3 text-xs font-medium text-slate-700 hover:-translate-y-[1px] hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-brand-400/50 dark:hover:bg-brand-500/15 dark:hover:text-brand-300"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip with crisp icon tiles & staggered rolling numbers */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div
          style={{ '--stagger': 0 } as React.CSSProperties}
          className="animate-stagger motion-card group rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Days (7d)</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-700 transition-transform duration-200 group-hover:scale-110 dark:bg-brand-500/15 dark:text-brand-300">
              <CalendarCheck2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100 sm:text-3xl">
            {animatedActiveDays}
            <span className="text-base font-normal text-slate-400 dark:text-slate-500"> / 7</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {analytics.weeklySessionCount}{' '}
            {analytics.weeklySessionCount === 1 ? 'session' : 'sessions'} logged
          </p>
        </div>

        <div
          style={{ '--stagger': 1 } as React.CSSProperties}
          className="animate-stagger motion-card group rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Current Streak</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700 transition-transform duration-200 group-hover:scale-110 dark:bg-amber-500/15 dark:text-amber-300">
              <Flame className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100 sm:text-3xl">
            {animatedStreak}
            <span className="text-base font-normal text-slate-400 dark:text-slate-500">
              {' '}
              {analytics.currentStreak === 1 ? 'day' : 'days'}
            </span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Best: {analytics.longestStreak} {analytics.longestStreak === 1 ? 'day' : 'days'}
          </p>
        </div>

        <div
          style={{ '--stagger': 2 } as React.CSSProperties}
          className="animate-stagger motion-card group rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Avg Energy After</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-700 transition-transform duration-200 group-hover:scale-110 dark:bg-teal-500/15 dark:text-teal-300">
              <Zap className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100 sm:text-3xl">
            {analytics.weeklyAvgEnergy !== null ? animatedAvgEnergy.toFixed(1) : '—'}
            <span className="text-base font-normal text-slate-400 dark:text-slate-500"> / 5</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {analytics.weeklyAvgEnergy !== null ? 'Last 7 days rating' : 'No logs this week'}
          </p>
        </div>

        <div
          style={{ '--stagger': 3 } as React.CSSProperties}
          className="animate-stagger motion-card group rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Badges Earned</p>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700 transition-transform duration-200 group-hover:scale-110 dark:bg-slate-800 dark:text-slate-300">
              <Award className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2 font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100 sm:text-3xl">
            {animatedBadges}
            <span className="text-base font-normal text-slate-400 dark:text-slate-500">
              {' '}
              / {analytics.badges.length}
            </span>
          </p>
          <button
            type="button"
            onClick={() => onNavigateTab('milestones')}
            className="mt-1 cursor-pointer text-xs font-medium text-brand-700 hover:underline dark:text-brand-400"
          >
            View badges &amp; milestones
          </button>
        </div>
      </section>

      {/* Smart Alerts (F6) */}
      <section aria-label="Smart activity alerts" className="space-y-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Smart Alerts</h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">Live insights from your activity dates &amp; goal</span>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {analytics.smartAlerts.map((alert, idx) => (
            <AlertRow key={alert.id} alert={alert} index={idx} />
          ))}
        </div>
      </section>

      {/* Week-over-Week Comparison + Daily/Weekly Challenges */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* This Week vs Last Week */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6 lg:col-span-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">This Week vs Last Week</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Last 7 days compared to days 8–14 ago</p>
            </div>
            {analytics.weeklyComparison.deltaMinutes >= 0 ? (
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-brand-700 tabular-nums dark:text-brand-400">
                <TrendingUp className="h-4 w-4" />
                {analytics.weeklyComparison.deltaPercent !== null
                  ? `+${analytics.weeklyComparison.deltaPercent}%`
                  : `+${analytics.weeklyComparison.deltaMinutes}m`}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-amber-700 tabular-nums dark:text-amber-400">
                <TrendingDown className="h-4 w-4" />
                {analytics.weeklyComparison.deltaPercent !== null
                  ? `${analytics.weeklyComparison.deltaPercent}%`
                  : `${analytics.weeklyComparison.deltaMinutes}m`}
              </span>
            )}
          </div>

          <div className="mt-5 space-y-4">
            {(() => {
              const maxMin = Math.max(
                1,
                analytics.weeklyComparison.currentMinutes,
                analytics.weeklyComparison.previousMinutes
              );
              const curPct = Math.round((analytics.weeklyComparison.currentMinutes / maxMin) * 100);
              const prevPct = Math.round((analytics.weeklyComparison.previousMinutes / maxMin) * 100);
              return (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">
                        This week · {analytics.weeklyComparison.currentActiveDays} active days
                      </span>
                      <span className="font-mono font-semibold text-brand-700 tabular-nums dark:text-brand-400">
                        {analytics.weeklyComparison.currentMinutes} min
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="animate-bar-grow h-full w-full rounded-full bg-brand-600 dark:bg-brand-500"
                        style={{ '--bar-scale': curPct / 100 } as React.CSSProperties}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between text-xs">
                      <span className="font-medium text-slate-500 dark:text-slate-400">
                        Previous week · {analytics.weeklyComparison.previousActiveDays} active days
                      </span>
                      <span className="font-mono font-medium text-slate-600 tabular-nums dark:text-slate-300">
                        {analytics.weeklyComparison.previousMinutes} min
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="animate-bar-grow h-full w-full rounded-full bg-slate-300 dark:bg-slate-600"
                        style={{ '--bar-scale': prevPct / 100 } as React.CSSProperties}
                      />
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {analytics.weeklyComparison.deltaMinutes > 0
              ? `Great progress — you've moved ${analytics.weeklyComparison.deltaMinutes} more minutes than the week before.`
              : analytics.weeklyComparison.deltaMinutes === 0
                ? 'Right on pace with last week. One short walk puts you ahead!'
                : `Just ${Math.abs(analytics.weeklyComparison.deltaMinutes)} minutes behind last week’s total.`}
          </p>
        </div>

        {/* Daily & Weekly Challenges */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Active Challenges</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Auto-tracked mini goals to keep moving</p>
            </div>
            <span className="font-mono text-xs font-medium text-brand-700 tabular-nums dark:text-brand-400">
              {analytics.challenges.filter((c) => c.completed).length} / {analytics.challenges.length} done
            </span>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {analytics.challenges.map((challenge) => {
              const pct = Math.min(100, Math.round((challenge.current / challenge.target) * 100));
              return (
                <li key={challenge.id} className="py-3.5 first:pt-0 last:pb-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            challenge.completed
                              ? 'text-brand-600 dark:text-brand-400'
                              : 'text-slate-300 dark:text-slate-600'
                          }`}
                        />
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {challenge.title}
                        </span>
                      </div>
                      <p className="mt-0.5 pl-6 text-xs text-slate-500 dark:text-slate-400">{challenge.description}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-medium text-slate-700 tabular-nums dark:text-slate-300">
                      {challenge.current}/{challenge.target} {challenge.unit}
                    </span>
                  </div>
                  <div className="mt-2 pl-6">
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className={`animate-bar-grow h-full w-full rounded-full ${
                          challenge.completed ? 'animate-goal-sheen bg-brand-600 dark:bg-brand-500' : 'bg-brand-500'
                        }`}
                        style={{ '--bar-scale': pct / 100 } as React.CSSProperties}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* Charts 2-Column Split */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Minutes by Activity Type (Bar / Donut Toggle) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Minutes by Activity Type</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Breakdown for the last 7 days</p>
            </div>
            <div className="inline-flex shrink-0 items-center rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setChartMode('bar')}
                className={`min-h-[30px] cursor-pointer rounded-md px-2.5 text-xs font-medium transition-colors ${
                  chartMode === 'bar'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Bar
              </button>
              <button
                type="button"
                onClick={() => setChartMode('donut')}
                className={`min-h-[30px] cursor-pointer rounded-md px-2.5 text-xs font-medium transition-colors ${
                  chartMode === 'donut'
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-700 dark:text-slate-100'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                }`}
              >
                Share
              </button>
            </div>
          </div>

          {analytics.byActivityType.length === 0 ? (
            <div className="flex h-[250px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 text-center dark:border-slate-700 dark:bg-slate-800/40">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No activities in the last 7 days</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Log a session to see your breakdown chart here.
              </p>
              <button
                type="button"
                onClick={onOpenLogModal}
                className="motion-btn mt-3 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 text-xs font-medium text-white hover:bg-brand-700"
              >
                <Plus className="h-3.5 w-3.5" />
                Log Activity
              </button>
            </div>
          ) : chartMode === 'bar' ? (
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.byActivityType}
                  layout="vertical"
                  margin={{ top: 4, right: 20, left: 4, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={gridStroke} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 12, fill: tickFill }}
                    axisLine={{ stroke: axisStroke }}
                    tickLine={false}
                    unit="m"
                  />
                  <YAxis
                    type="category"
                    dataKey="activity"
                    width={112}
                    tick={{ fontSize: 12, fill: labelTickFill }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: cursorFill }}
                    contentStyle={tooltipStyle}
                    itemStyle={tooltipItemStyle}
                    labelStyle={tooltipLabelStyle}
                    formatter={(value: unknown) => [`${Number(value)} min`, 'Active Time']}
                  />
                  <Bar dataKey="minutes" radius={[0, 8, 8, 0]} maxBarSize={28}>
                    {analytics.byActivityType.map((entry, idx) => (
                      <Cell
                        key={entry.activity}
                        fill={palette.charts[idx % palette.charts.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="grid h-[250px] grid-cols-1 items-center gap-3 sm:grid-cols-12">
              <div className="relative h-[180px] sm:col-span-6 sm:h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analytics.byActivityType}
                      dataKey="minutes"
                      nameKey="activity"
                      innerRadius="56%"
                      outerRadius="86%"
                      paddingAngle={2}
                      stroke="none"
                    >
                      {analytics.byActivityType.map((entry, idx) => (
                        <Cell
                          key={entry.activity}
                          fill={palette.charts[idx % palette.charts.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={tooltipStyle}
                      itemStyle={tooltipItemStyle}
                      labelStyle={tooltipLabelStyle}
                      formatter={(value: unknown) => [`${Number(value)} min`, 'Active Time']}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                    {analytics.weeklyTotalMinutes}
                  </span>
                  <span className="text-[11px] text-slate-500 dark:text-slate-400">min</span>
                </div>
              </div>
              <ul className="space-y-2 overflow-y-auto text-xs sm:col-span-6">
                {analytics.byActivityType.map((item, idx) => (
                  <li key={item.activity} className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-2 text-slate-700 dark:text-slate-300">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ backgroundColor: palette.charts[idx % palette.charts.length] }}
                      />
                      <span className="truncate">{item.activity}</span>
                    </span>
                    <span className="shrink-0 font-mono text-slate-900 tabular-nums dark:text-slate-100">
                      {item.share}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Last 7 Days Daily Minutes with Pace Reference Line */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Daily Movement (Last 7 Days)</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Dashed line shows your {dailyPaceTarget} min/day pace target
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {analytics.weeklyTotalMinutes} min total
            </span>
          </div>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={analytics.dailyLast7}
                margin={{ top: 10, right: 8, left: -12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridStroke} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: xTickFill }}
                  axisLine={{ stroke: axisStroke }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: tickFill }}
                  axisLine={false}
                  tickLine={false}
                  unit="m"
                />
                <ReferenceLine
                  y={dailyPaceTarget}
                  stroke={palette.secondary}
                  strokeDasharray="4 4"
                  strokeOpacity={0.85}
                />
                <Tooltip
                  cursor={{ fill: cursorFill }}
                  contentStyle={tooltipStyle}
                  itemStyle={tooltipItemStyle}
                  labelStyle={tooltipLabelStyle}
                  labelFormatter={(_, payload) => {
                    const item = payload?.[0]?.payload as { shortDate?: string; label?: string } | undefined;
                    return item ? `${item.label} · ${item.shortDate}` : '';
                  }}
                  formatter={(value: unknown) => [`${Number(value)} min`, 'Active Time']}
                />
                <Bar dataKey="minutes" radius={[8, 8, 0, 0]} maxBarSize={38}>
                  {analytics.dailyLast7.map((day) => (
                    <Cell
                      key={day.date}
                      fill={
                        day.minutes === 0
                          ? isDark
                            ? '#1e293b'
                            : '#e2e8f0'
                          : day.isToday
                            ? palette.secondary
                            : palette.primary
                      }
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Recent Activity Preview with Icons & Energy Meter */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800 sm:px-6">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Recent Entries</h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">Newest first · Saved in browser storage</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('history')}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 text-sm font-medium text-brand-700 hover:text-brand-800 hover:underline dark:text-brand-400 dark:hover:text-brand-300"
          >
            View all history
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        {recentEntries.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No activities logged yet</p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Start by recording today&apos;s walk, cycle, stretch, or sport session.
            </p>
            <button
              type="button"
              onClick={onOpenLogModal}
              className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-4 text-sm font-medium text-white hover:bg-brand-700"
            >
              <Plus className="h-4 w-4" />
              Log First Activity
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentEntries.map((entry, idx) => (
              <li
                key={entry.id}
                style={{ '--stagger': idx } as React.CSSProperties}
                className="animate-stagger group flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-slate-50/85 dark:hover:bg-slate-800/50 sm:px-6"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <div className="transition-transform duration-200 group-hover:scale-105">
                    <ActivityIconTile activity={entry.activity} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {entry.activity}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">{formatDisplayDate(entry.date)}</span>
                      <span aria-hidden="true" className="hidden text-slate-300 dark:text-slate-600 sm:inline">
                        ·
                      </span>
                      <span className="hidden sm:inline-flex">
                        <EnergyMeter level={entry.energy} />
                      </span>
                    </div>
                    {entry.note && (
                      <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">{entry.note}</p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                  <span className="mr-1 font-mono text-sm font-semibold text-brand-700 tabular-nums dark:text-brand-400">
                    {entry.minutes} min
                  </span>
                  <button
                    type="button"
                    onClick={() => onEditEntry(entry)}
                    aria-label={`Edit ${entry.activity}`}
                    className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRequestDeleteEntry(entry)}
                    aria-label={`Delete ${entry.activity}`}
                    className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-500/15 dark:hover:text-red-400"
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
