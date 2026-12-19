import { useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import { PRESET_ACTIVITIES } from '../types/activity';
import { ActivityIconTile } from '../utils/activityVisuals';
import { getTodayString } from '../utils/dateUtils';
import { ThemePalette } from '../utils/themes';

interface TimerViewProps {
  palette: ThemePalette;
  onLogFromTimer: (payload: {
    date: string;
    activity: string;
    isCustom: boolean;
    minutes: number;
    note: string;
  }) => void;
}

type TimerMode = 'stopwatch' | 'countdown';

const COUNTDOWN_PRESETS = [10, 20, 30] as const;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function TimerView({ palette, onLogFromTimer }: TimerViewProps) {
  const [mode, setMode] = useState<TimerMode>('stopwatch');
  const [targetMinutes, setTargetMinutes] = useState<number>(20);
  const [activity, setActivity] = useState<string>(PRESET_ACTIVITIES[0]);
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [countdownDone, setCountdownDone] = useState(false);

  const startedAtRef = useRef<number | null>(null);
  const baseElapsedRef = useRef<number>(0);

  useEffect(() => {
    if (!isRunning) return;

    startedAtRef.current = Date.now();
    const interval = window.setInterval(() => {
      if (startedAtRef.current === null) return;
      const next = baseElapsedRef.current + (Date.now() - startedAtRef.current);

      if (mode === 'countdown') {
        const limitMs = targetMinutes * 60 * 1000;
        if (next >= limitMs) {
          setElapsedMs(limitMs);
          baseElapsedRef.current = limitMs;
          startedAtRef.current = null;
          setIsRunning(false);
          setCountdownDone(true);
          return;
        }
      }

      setElapsedMs(next);
    }, 200);

    return () => window.clearInterval(interval);
  }, [isRunning, mode, targetMinutes]);

  const handleToggle = () => {
    if (isRunning) {
      if (startedAtRef.current !== null) {
        baseElapsedRef.current += Date.now() - startedAtRef.current;
        startedAtRef.current = null;
      }
      setElapsedMs(baseElapsedRef.current);
      setIsRunning(false);
    } else {
      if (mode === 'countdown' && elapsedMs >= targetMinutes * 60 * 1000) {
        baseElapsedRef.current = 0;
        setElapsedMs(0);
        setCountdownDone(false);
      }
      setIsRunning(true);
    }
  };

  const handleReset = () => {
    setIsRunning(false);
    startedAtRef.current = null;
    baseElapsedRef.current = 0;
    setElapsedMs(0);
    setCountdownDone(false);
  };

  const switchMode = (nextMode: TimerMode) => {
    handleReset();
    setMode(nextMode);
  };

  const selectPreset = (mins: number) => {
    handleReset();
    setTargetMinutes(mins);
  };

  const elapsedSeconds = Math.floor(elapsedMs / 1000);
  const displaySeconds =
    mode === 'stopwatch'
      ? elapsedSeconds
      : Math.max(0, Math.ceil((targetMinutes * 60 * 1000 - elapsedMs) / 1000));

  const progressRatio =
    mode === 'countdown'
      ? Math.min(1, elapsedMs / (targetMinutes * 60 * 1000))
      : Math.min(1, (elapsedSeconds % 60) / 60);

  const loggedMinutesPreview = Math.max(1, Math.round(elapsedMs / 60000));

  const handleLogSession = () => {
    if (isRunning) {
      handleToggle();
    }
    const mins = Math.max(1, Math.round((baseElapsedRef.current || elapsedMs) / 60000));
    onLogFromTimer({
      date: getTodayString(),
      activity,
      isCustom: false,
      minutes: mins,
      note: `Recorded with FitStreak ${mode === 'countdown' ? `${targetMinutes}-min countdown` : 'workout timer'}`,
    });
  };

  return (
    <div className="animate-view-in space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-3xl">
          Workout Timer
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Time a quick walk, stretch, or workout and log the minutes directly to your history
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Atmospheric Deep-Slate Sports-Watch Clock Card */}
        <section className="flex flex-col items-center rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-brand-950 p-6 text-center text-white shadow-sm dark:border dark:border-slate-800 sm:p-10 lg:col-span-7">
          {/* Mode Switch */}
          <div className="grid w-full max-w-[260px] grid-cols-2 gap-1 rounded-xl bg-white/10 p-1">
            <button
              type="button"
              onClick={() => switchMode('stopwatch')}
              className={`min-h-[38px] cursor-pointer rounded-lg text-xs font-medium transition-colors ${
                mode === 'stopwatch'
                  ? 'bg-brand-500 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Stopwatch
            </button>
            <button
              type="button"
              onClick={() => switchMode('countdown')}
              className={`min-h-[38px] cursor-pointer rounded-lg text-xs font-medium transition-colors ${
                mode === 'countdown'
                  ? 'bg-brand-500 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Countdown
            </button>
          </div>

          {/* Preset row (Countdown only) */}
          {mode === 'countdown' && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {COUNTDOWN_PRESETS.map((mins) => {
                const selected = targetMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => selectPreset(mins)}
                    className={`min-h-[36px] cursor-pointer rounded-lg border px-3.5 font-mono text-xs font-medium tabular-nums transition-colors ${
                      selected
                        ? 'border-brand-400 bg-brand-500/20 text-brand-200'
                        : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {mins} min
                  </button>
                );
              })}
            </div>
          )}

          {/* Circular visual readout with running breath aura */}
          <div className="relative mt-8 flex h-60 w-60 items-center justify-center sm:h-64 sm:w-64">
            {isRunning && (
              <div
                aria-hidden="true"
                className="animate-timer-breath pointer-events-none absolute inset-2 rounded-full bg-brand-500/20 blur-xl"
              />
            )}
            <svg className="relative h-full w-full -rotate-90" viewBox="0 0 200 200" aria-hidden="true">
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="9"
              />
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke={countdownDone ? palette.ringComplete : palette.ring}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 90}
                strokeDashoffset={2 * Math.PI * 90 * (1 - progressRatio)}
                className="transition-[stroke-dashoffset] duration-200 ease-linear"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={`font-mono text-4xl font-semibold tracking-tight text-white tabular-nums transition-transform duration-200 sm:text-5xl ${
                  isRunning ? 'scale-[1.03]' : 'scale-100'
                }`}
              >
                {formatClock(displaySeconds)}
              </span>
              <span className="mt-2 text-xs font-medium text-brand-200/85">
                {countdownDone
                  ? 'Session complete'
                  : isRunning
                    ? 'In progress'
                    : elapsedMs > 0
                      ? 'Paused'
                      : mode === 'countdown'
                        ? `${targetMinutes}-minute target`
                        : 'Ready to start'}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              className="motion-btn inline-flex min-h-[48px] min-w-[144px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-500 px-6 text-sm font-semibold text-white hover:bg-brand-400 hover:shadow-md"
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {elapsedMs > 0 && !countdownDone ? 'Resume' : 'Start'}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              disabled={elapsedMs === 0 && !isRunning}
              className="motion-btn inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 text-sm font-medium text-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </section>

        {/* Session Setup & Log Handoff */}
        <section className="flex flex-col justify-between gap-6 rounded-3xl border border-slate-200 bg-white p-6 transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 sm:p-7 lg:col-span-5">
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Session Details</h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Choose your activity. When you finish, tap below to rate your energy and save directly to history.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <ActivityIconTile activity={activity} />
              <div className="min-w-0 flex-1">
                <label htmlFor="timer-activity" className="mb-1 block text-xs font-medium text-slate-500 dark:text-slate-400">
                  Selected Activity
                </label>
                <select
                  id="timer-activity"
                  value={activity}
                  onChange={(e) => setActivity(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-900 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-brand-400 dark:focus:ring-brand-500/25"
                >
                  {PRESET_ACTIVITIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick Guided Presets</p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: '5m Stretch', activity: 'Yoga & Stretching', minutes: 5 },
                  { label: '15m Walk', activity: 'Walking', minutes: 15 },
                  { label: '20m Workout', activity: 'Home Workout', minutes: 20 },
                  { label: '30m Cycling', activity: 'Cycling', minutes: 30 },
                ].map((preset) => {
                  const selected =
                    mode === 'countdown' &&
                    targetMinutes === preset.minutes &&
                    activity === preset.activity;
                  return (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        handleReset();
                        setMode('countdown');
                        setTargetMinutes(preset.minutes);
                        setActivity(preset.activity);
                      }}
                      className={`motion-btn min-h-[40px] cursor-pointer rounded-xl border px-3 text-left text-xs font-medium ${
                        selected
                          ? 'border-brand-600 bg-brand-50 text-brand-800 dark:border-brand-400 dark:bg-brand-500/15 dark:text-brand-300'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50/40 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200 dark:hover:border-brand-400/50 dark:hover:bg-brand-500/10'
                      }`}
                    >
                      {preset.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Elapsed Time Summary</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-sm text-slate-700 dark:text-slate-300">Minutes to log</span>
                <span className="font-mono text-lg font-semibold text-brand-700 tabular-nums dark:text-brand-400">
                  {elapsedMs === 0 ? '0 min' : `${loggedMinutesPreview} min`}
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Uses accurate clock timestamps so the timer stays exact even if you switch tabs or lock your phone.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={elapsedMs < 5000}
            onClick={handleLogSession}
            className="motion-btn inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
          >
            <Check className="h-4 w-4" />
            Log This Session
          </button>
        </section>
      </div>
    </div>
  );
}
