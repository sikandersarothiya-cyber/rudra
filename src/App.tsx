import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityModal } from './components/ActivityModal';
import { ConfirmModal } from './components/ConfirmModal';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { MilestonesView } from './components/MilestonesView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { TimerView } from './components/TimerView';
import { Toast } from './components/Toast';
import { ActiveTab, ActivityEntry, ActivityFormInput } from './types/activity';
import {
  computeDashboardAnalytics,
  parseImportedBackup,
  sortEntriesNewestFirst,
} from './utils/analytics';
import { getTodayString } from './utils/dateUtils';
import {
  DEFAULT_WEEKLY_GOAL,
  generateSampleEntries,
  loadInitialData,
  saveEntries,
  saveGoal,
} from './utils/storage';
import {
  ColorMode,
  THEME_PALETTES,
  ThemeId,
  applyColorMode,
  applyTheme,
  loadColorMode,
  loadSavedTheme,
} from './utils/themes';

type ConfirmState =
  | { kind: 'delete'; entry: ActivityEntry }
  | { kind: 'clear' }
  | { kind: 'restore' }
  | null;

interface TimerPrefill {
  date?: string;
  activity?: string;
  isCustom?: boolean;
  minutes?: number;
  note?: string;
}

interface ToastState {
  message: string;
  onUndo?: () => void;
}

function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `act-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export default function App() {
  const initialRef = useRef<ReturnType<typeof loadInitialData> | null>(null);
  if (initialRef.current === null) {
    initialRef.current = loadInitialData();
  }

  const [entries, setEntries] = useState<ActivityEntry[]>(initialRef.current.entries);
  const [weeklyGoal, setWeeklyGoal] = useState<number>(initialRef.current.weeklyGoal);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [themeId, setThemeId] = useState<ThemeId>(() => loadSavedTheme());
  const [colorMode, setColorMode] = useState<ColorMode>(() => loadColorMode());

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ActivityEntry | null>(null);
  const [timerPrefill, setTimerPrefill] = useState<TimerPrefill | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    applyTheme(themeId);
  }, [themeId]);

  useEffect(() => {
    applyColorMode(colorMode);
  }, [colorMode]);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveGoal(weeklyGoal);
  }, [weeklyGoal]);

  const palette = THEME_PALETTES[themeId];

  const clearToast = () => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  };

  const showToast = (message: string, onUndo?: () => void) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ message, onUndo });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, onUndo ? 5000 : 3200);
  };

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const analytics = useMemo(
    () => computeDashboardAnalytics(entries, weeklyGoal),
    [entries, weeklyGoal]
  );

  const recentEntries = useMemo(
    () => sortEntriesNewestFirst(entries).slice(0, 5),
    [entries]
  );

  const openNewEntryModal = () => {
    setEditingEntry(null);
    setTimerPrefill(null);
    setIsModalOpen(true);
  };

  const openEditEntryModal = (entry: ActivityEntry) => {
    setEditingEntry(entry);
    setTimerPrefill(null);
    setIsModalOpen(true);
  };

  const handleQuickLogForDate = (date: string) => {
    setEditingEntry(null);
    setTimerPrefill({ date });
    setIsModalOpen(true);
  };

  const handleChangeTheme = (nextId: ThemeId) => {
    setThemeId(nextId);
    showToast(`Theme switched to ${THEME_PALETTES[nextId].label}.`);
  };

  const handleToggleColorMode = () => {
    setColorMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleQuickAdd = (activity: string, minutes: number, energy: number) => {
    const newId = createId();
    const nextEntry: ActivityEntry = {
      id: newId,
      date: getTodayString(),
      activity,
      isCustom: false,
      minutes,
      energy,
      note: 'Quick-logged from dashboard',
      createdAt: Date.now(),
    };
    setEntries((prev) => [nextEntry, ...prev]);
    showToast(`Added ${minutes} min of ${activity}.`, () => {
      setEntries((prev) => prev.filter((item) => item.id !== newId));
      clearToast();
    });
  };

  const handleImportBackup = (rawText: string) => {
    const result = parseImportedBackup(rawText);
    if ('error' in result) {
      showToast(result.error);
      return;
    }
    const previousEntries = entries;
    const previousGoal = weeklyGoal;
    setEntries(result.entries);
    if (result.weeklyGoal) {
      setWeeklyGoal(result.weeklyGoal);
    }
    showToast(`Imported ${result.entries.length} activity entries.`, () => {
      setEntries(previousEntries);
      setWeeklyGoal(previousGoal);
      clearToast();
    });
  };

  const handleCopySummary = async () => {
    const topActivity = analytics.byActivityType[0];
    const earnedBadges = analytics.badges.filter((b) => b.earned).length;
    const lines = [
      `FitStreak Weekly Recap (${getTodayString()})`,
      `• Active minutes (last 7d): ${analytics.weeklyTotalMinutes} / ${weeklyGoal} min (${analytics.weeklyGoalPercent}%)`,
      `• Active days: ${analytics.weeklyActiveDays} / 7`,
      `• Current streak: ${analytics.currentStreak} ${analytics.currentStreak === 1 ? 'day' : 'days'}`,
      topActivity ? `• Top activity: ${topActivity.activity} (${topActivity.minutes} min)` : null,
      `• Badges earned: ${earnedBadges} / ${analytics.badges.length}`,
    ].filter(Boolean);

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      showToast('Weekly recap copied to clipboard.');
    } catch {
      showToast('Summary ready — clipboard permission blocked.');
    }
  };

  const handleLogFromTimer = (payload: TimerPrefill) => {
    setEditingEntry(null);
    setTimerPrefill(payload);
    setIsModalOpen(true);
  };

  const handleSaveEntry = (input: ActivityFormInput, editId?: string) => {
    if (editId) {
      setEntries((prev) =>
        prev.map((item) =>
          item.id === editId
            ? {
                ...item,
                date: input.date,
                activity: input.activity,
                isCustom: input.isCustom,
                minutes: input.minutes,
                energy: input.energy,
                note: input.note,
              }
            : item
        )
      );
      showToast(`Updated ${input.activity} (${input.minutes} min).`);
    } else {
      const nextEntry: ActivityEntry = {
        id: createId(),
        date: input.date,
        activity: input.activity,
        isCustom: input.isCustom,
        minutes: input.minutes,
        energy: input.energy,
        note: input.note,
        createdAt: Date.now(),
      };
      setEntries((prev) => [nextEntry, ...prev]);
      showToast(`Logged ${input.minutes} min of ${input.activity}.`, () => {
        setEntries((prev) => prev.filter((item) => item.id !== nextEntry.id));
        clearToast();
      });
    }
    setIsModalOpen(false);
    setEditingEntry(null);
    setTimerPrefill(null);
  };

  const handleUpdateGoal = (nextGoal: number) => {
    setWeeklyGoal(nextGoal);
    showToast(`Weekly goal updated to ${nextGoal} minutes.`);
  };

  const handleConfirmAction = () => {
    if (!confirmState) return;

    if (confirmState.kind === 'delete') {
      const target = confirmState.entry;
      setEntries((prev) => prev.filter((item) => item.id !== target.id));
      showToast(`Deleted ${target.activity} (${target.minutes} min).`, () => {
        setEntries((prev) => [target, ...prev]);
        clearToast();
      });
    } else if (confirmState.kind === 'clear') {
      const backup = entries;
      setEntries([]);
      showToast('All activity records cleared.', () => {
        setEntries(backup);
        clearToast();
      });
    } else if (confirmState.kind === 'restore') {
      const sample = generateSampleEntries();
      setEntries(sample);
      setWeeklyGoal(DEFAULT_WEEKLY_GOAL);
      showToast('Loaded fictional sample week (180 / 300 min).');
    }

    setConfirmState(null);
  };

  const confirmDialogProps = (() => {
    if (!confirmState) {
      return {
        isOpen: false,
        title: '',
        message: '',
        confirmLabel: '',
        destructive: false,
      };
    }
    if (confirmState.kind === 'delete') {
      return {
        isOpen: true,
        title: 'Delete Activity Entry?',
        message: `Remove "${confirmState.entry.activity}" (${confirmState.entry.minutes} min on ${confirmState.entry.date})? Your dashboard totals, charts, and alerts will update immediately.`,
        confirmLabel: 'Delete',
        destructive: true,
      };
    }
    if (confirmState.kind === 'clear') {
      return {
        isOpen: true,
        title: 'Clear All Activity History?',
        message:
          'This removes every saved entry from this browser. You can always load the sample week again later.',
        confirmLabel: 'Clear All',
        destructive: true,
      };
    }
    return {
      isOpen: true,
      title: 'Load Fictional Sample Week?',
      message:
        'This replaces current entries with a fictional student week totaling 180 of 300 minutes (last logged 3 days ago) so you can preview every chart and smart alert.',
      confirmLabel: 'Load Sample Week',
      destructive: false,
    };
  })();

  const handleSelectTab = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb] text-slate-900 transition-colors duration-200 dark:bg-[#0b1120] dark:text-slate-100">
      <Header
        activeTab={activeTab}
        colorMode={colorMode}
        onToggleColorMode={handleToggleColorMode}
        onSelectTab={handleSelectTab}
        onOpenLogModal={openNewEntryModal}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 md:px-6 md:pt-8 md:pb-12">
        {activeTab === 'dashboard' && (
          <DashboardView
            analytics={analytics}
            weeklyGoal={weeklyGoal}
            recentEntries={recentEntries}
            themeId={themeId}
            palette={palette}
            isDark={colorMode === 'dark'}
            onChangeTheme={handleChangeTheme}
            onUpdateGoal={handleUpdateGoal}
            onOpenLogModal={openNewEntryModal}
            onQuickAdd={handleQuickAdd}
            onQuickLogForDate={handleQuickLogForDate}
            onCopySummary={handleCopySummary}
            onEditEntry={openEditEntryModal}
            onRequestDeleteEntry={(entry) => setConfirmState({ kind: 'delete', entry })}
            onNavigateTab={handleSelectTab}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            entries={entries}
            weeklyGoal={weeklyGoal}
            onOpenLogModal={openNewEntryModal}
            onEditEntry={openEditEntryModal}
            onRequestDeleteEntry={(entry) => setConfirmState({ kind: 'delete', entry })}
            onRequestRestoreSample={() => setConfirmState({ kind: 'restore' })}
            onRequestClearAll={() => setConfirmState({ kind: 'clear' })}
            onImportBackup={handleImportBackup}
          />
        )}

        {activeTab === 'timer' && (
          <TimerView palette={palette} onLogFromTimer={handleLogFromTimer} />
        )}

        {activeTab === 'milestones' && (
          <MilestonesView analytics={analytics} entries={entries} />
        )}
      </main>

      <footer className="mb-16 border-t border-slate-200 bg-white transition-colors duration-200 dark:border-slate-800 dark:bg-slate-900 md:mb-0">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:items-center md:px-6">
          <span>FitStreak · Fictional sample data included for demonstration</span>
          <span>Saved locally in your browser · No account or server required</span>
        </div>
      </footer>

      <MobileBottomNav activeTab={activeTab} onSelectTab={handleSelectTab} />

      <ActivityModal
        isOpen={isModalOpen}
        editingEntry={editingEntry}
        prefill={timerPrefill}
        onClose={() => {
          setIsModalOpen(false);
          setEditingEntry(null);
          setTimerPrefill(null);
        }}
        onSave={handleSaveEntry}
      />

      <ConfirmModal
        {...confirmDialogProps}
        onConfirm={handleConfirmAction}
        onCancel={() => setConfirmState(null)}
      />

      <Toast
        message={toast?.message ?? null}
        onUndo={toast?.onUndo}
        onDismiss={clearToast}
      />
    </div>
  );
}
