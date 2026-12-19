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
import { computeDashboardAnalytics, sortEntriesNewestFirst } from './utils/analytics';
import {
  DEFAULT_WEEKLY_GOAL,
  generateSampleEntries,
  loadInitialData,
  saveEntries,
  saveGoal,
} from './utils/storage';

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

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ActivityEntry | null>(null);
  const [timerPrefill, setTimerPrefill] = useState<TimerPrefill | null>(null);

  const [confirmState, setConfirmState] = useState<ConfirmState>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveEntries(entries);
  }, [entries]);

  useEffect(() => {
    saveGoal(weeklyGoal);
  }, [weeklyGoal]);

  const showToast = (msg: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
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
      showToast(`Logged ${input.minutes} min of ${input.activity}.`);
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
      showToast(`Deleted ${target.activity} (${target.minutes} min).`);
    } else if (confirmState.kind === 'clear') {
      setEntries([]);
      showToast('All activity records cleared.');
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
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <Header
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenLogModal={openNewEntryModal}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6 pb-24 md:px-6 md:pt-8 md:pb-12">
        {activeTab === 'dashboard' && (
          <DashboardView
            analytics={analytics}
            weeklyGoal={weeklyGoal}
            recentEntries={recentEntries}
            onUpdateGoal={handleUpdateGoal}
            onOpenLogModal={openNewEntryModal}
            onEditEntry={openEditEntryModal}
            onRequestDeleteEntry={(entry) => setConfirmState({ kind: 'delete', entry })}
            onNavigateTab={handleSelectTab}
          />
        )}

        {activeTab === 'history' && (
          <HistoryView
            entries={entries}
            onOpenLogModal={openNewEntryModal}
            onEditEntry={openEditEntryModal}
            onRequestDeleteEntry={(entry) => setConfirmState({ kind: 'delete', entry })}
            onRequestRestoreSample={() => setConfirmState({ kind: 'restore' })}
            onRequestClearAll={() => setConfirmState({ kind: 'clear' })}
          />
        )}

        {activeTab === 'timer' && <TimerView onLogFromTimer={handleLogFromTimer} />}

        {activeTab === 'milestones' && <MilestonesView analytics={analytics} />}
      </main>

      <footer className="mb-16 border-t border-slate-200 bg-white md:mb-0">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-5 text-xs text-slate-500 sm:flex-row sm:items-center md:px-6">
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

      <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
    </div>
  );
}
