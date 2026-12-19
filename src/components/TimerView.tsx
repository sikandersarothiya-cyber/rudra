import { useEffect, useRef, useState } from 'react';
import { Check, Pause, Play, RotateCcw } from 'lucide-react';
import { PRESET_ACTIVITIES } from '../types/activity';
import { getTodayString } from '../utils/dateUtils';

interface TimerViewProps {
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

export function TimerView({ onLogFromTimer }: TimerViewProps) {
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Workout Timer
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Time a quick walk, stretch, or workout and log the minutes directly to your history
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Main Clock Card */}
        <section className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10 lg:col-span-7">
          {/* Mode Switch */}
          <div className="grid w-full max-w-[260px] grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode('stopwatch')}
              className={`min-h-[38px] cursor-pointer rounded-md text-xs font-medium transition-colors ${
                mode === 'stopwatch'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Stopwatch
            </button>
            <button
              type="button"
              onClick={() => switchMode('countdown')}
              className={`min-h-[38px] cursor-pointer rounded-md text-xs font-medium transition-colors ${
                mode === 'countdown'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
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
                    className={`min-h-[36px] cursor-pointer rounded-lg border px-3 font-mono text-xs font-medium tabular-nums transition-colors ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {mins} min
                  </button>
                );
              })}
            </div>
          )}

          {/* Circular visual readout */}
          <div className="relative mt-8 flex h-56 w-56 items-center justify-center sm:h-64 sm:w-64">
            <svg className="h-full w-full -rotate-90" viewBox="0 0 200 200" aria-hidden="true">
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke="#f1f5f9"
                strokeWidth="8"
              />
              <circle
                cx="100"
                cy="100"
                r="90"
                fill="none"
                stroke={countdownDone ? '#047857' : '#059669'}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 90}
                strokeDashoffset={2 * Math.PI * 90 * (1 - progressRatio)}
                className="transition-all duration-200"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-4xl font-semibold tracking-tight text-slate-900 tabular-nums sm:text-5xl">
                {formatClock(displaySeconds)}
              </span>
              <span className="mt-2 text-xs font-medium text-slate-500">
                {countdownDone
                  ? 'Session complete'
                  : isRunning
                    ? 'In progress'
                    : elapsedMs > 0
                      ? 'Paused'
                      : mode === 'countdown'
                        ? `${targetMinutes}-minute goal`
                        : 'Ready to start'}
              </span>
            </div>
          </div>

          {/* Primary Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleToggle}
              className="inline-flex min-h-[48px] min-w-[140px] cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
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
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>
          </div>
        </section>

        {/* Session Setup & Log Handoff */}
        <section className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Session Details</h2>
              <p className="mt-1 text-sm text-slate-500">
                Choose the activity you&apos;re doing. When you finish, click below to rate your energy and save it.
              </p>
            </div>

            <div>
              <label htmlFor="timer-activity" className="mb-1.5 block text-sm font-medium text-slate-700">
                Activity
              </label>
              <select
                id="timer-activity"
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              >
                {PRESET_ACTIVITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-4">
              <p className="text-xs font-medium text-slate-500">Elapsed Time Summary</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-sm text-slate-700">Logged duration</span>
                <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                  {elapsedMs === 0 ? '0 min' : `${loggedMinutesPreview} min`}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Uses accurate clock timestamps so the timer keeps true time even if you switch tabs.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={elapsedMs < 5000}
            onClick={handleLogSession}
            className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Check className="h-4 w-4" />
            Log This Session
          </button>
        </section>
      </div>
    </div>
  );
}
