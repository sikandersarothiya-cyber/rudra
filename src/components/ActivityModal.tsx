import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import {
  ActivityEntry,
  ActivityFormInput,
  PRESET_ACTIVITIES,
} from '../types/activity';
import { getTodayString, isValidPastOrTodayDate } from '../utils/dateUtils';

const CUSTOM_OPTION = '__custom__';

const ENERGY_LABELS: Record<number, string> = {
  1: 'Drained',
  2: 'Low',
  3: 'Okay',
  4: 'Good',
  5: 'Energized',
};

interface ActivityModalProps {
  isOpen: boolean;
  editingEntry: ActivityEntry | null;
  prefill?: {
    date?: string;
    activity?: string;
    isCustom?: boolean;
    minutes?: number;
    note?: string;
  } | null;
  onClose: () => void;
  onSave: (input: ActivityFormInput, editId?: string) => void;
}

interface FormErrors {
  date?: string;
  activity?: string;
  customActivity?: string;
  minutes?: string;
  energy?: string;
  note?: string;
}

export function ActivityModal({
  isOpen,
  editingEntry,
  prefill,
  onClose,
  onSave,
}: ActivityModalProps) {
  const todayStr = getTodayString();
  const [date, setDate] = useState(todayStr);
  const [selectedActivity, setSelectedActivity] = useState<string>(PRESET_ACTIVITIES[0]);
  const [customActivity, setCustomActivity] = useState('');
  const [minutesRaw, setMinutesRaw] = useState('');
  const [energy, setEnergy] = useState<number>(4);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (!isOpen) return;

    setErrors({});
    if (editingEntry) {
      setDate(editingEntry.date);
      const isPreset = (PRESET_ACTIVITIES as readonly string[]).includes(editingEntry.activity);
      if (isPreset && !editingEntry.isCustom) {
        setSelectedActivity(editingEntry.activity);
        setCustomActivity('');
      } else {
        setSelectedActivity(CUSTOM_OPTION);
        setCustomActivity(editingEntry.activity);
      }
      setMinutesRaw(String(editingEntry.minutes));
      setEnergy(editingEntry.energy);
      setNote(editingEntry.note ?? '');
    } else if (prefill) {
      setDate(prefill.date ?? todayStr);
      if (prefill.activity) {
        const isPreset = (PRESET_ACTIVITIES as readonly string[]).includes(prefill.activity);
        if (isPreset && !prefill.isCustom) {
          setSelectedActivity(prefill.activity);
          setCustomActivity('');
        } else {
          setSelectedActivity(CUSTOM_OPTION);
          setCustomActivity(prefill.activity);
        }
      } else {
        setSelectedActivity(PRESET_ACTIVITIES[0]);
        setCustomActivity('');
      }
      setMinutesRaw(prefill.minutes ? String(prefill.minutes) : '');
      setEnergy(4);
      setNote(prefill.note ?? '');
    } else {
      setDate(todayStr);
      setSelectedActivity(PRESET_ACTIVITIES[0]);
      setCustomActivity('');
      setMinutesRaw('');
      setEnergy(4);
      setNote('');
    }
  }, [isOpen, editingEntry, prefill, todayStr]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isCustomSelected = selectedActivity === CUSTOM_OPTION;

  const validate = (): FormErrors => {
    const next: FormErrors = {};

    const dateCheck = isValidPastOrTodayDate(date);
    if (!dateCheck.valid) {
      next.date = dateCheck.error;
    }

    if (!selectedActivity) {
      next.activity = 'Please choose an activity type.';
    } else if (isCustomSelected) {
      const trimmed = customActivity.trim();
      if (!trimmed) {
        next.customActivity = 'Enter a name for your custom activity.';
      } else if (trimmed.length < 2) {
        next.customActivity = 'Activity name must be at least 2 characters.';
      } else if (trimmed.length > 40) {
        next.customActivity = 'Keep the activity name under 40 characters.';
      }
    }

    const trimmedMinutes = minutesRaw.trim();
    if (!trimmedMinutes) {
      next.minutes = 'Please enter active minutes.';
    } else {
      const parsed = Number(trimmedMinutes);
      if (!Number.isFinite(parsed) || !Number.isInteger(parsed)) {
        next.minutes = 'Enter a whole number of minutes (e.g. 30).';
      } else if (parsed <= 0) {
        next.minutes = 'Minutes must be greater than zero.';
      } else if (parsed > 720) {
        next.minutes = 'Single session cannot exceed 720 minutes (12 hours).';
      }
    }

    if (!Number.isInteger(energy) || energy < 1 || energy > 5) {
      next.energy = 'Select an energy rating from 1 to 5.';
    }

    if (note.trim().length > 160) {
      next.note = 'Note must be 160 characters or fewer.';
    }

    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const finalActivity = isCustomSelected ? customActivity.trim() : selectedActivity;
    onSave(
      {
        date: date.trim(),
        activity: finalActivity,
        isCustom: isCustomSelected,
        minutes: Number(minutesRaw.trim()),
        energy,
        note: note.trim() || undefined,
      },
      editingEntry?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 backdrop-blur-[2px] sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="activity-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="animate-sheet-up sm:animate-modal-in flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:max-w-lg sm:rounded-2xl">
        {/* Grab handle on mobile */}
        <div className="pt-2.5 sm:hidden">
          <div className="mx-auto h-1.5 w-10 rounded-full bg-slate-200" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div>
            <h2 id="activity-modal-title" className="text-lg font-semibold text-slate-900">
              {editingEntry ? 'Edit Activity' : 'Log Activity'}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              {editingEntry
                ? 'Update any detail and your dashboard will recalculate immediately.'
                : 'Record movement to update your weekly total, charts, and alerts.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form body */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col overflow-y-auto">
          <div className="space-y-5 px-5 py-5 sm:px-6">
            {/* Date & Minutes row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="entry-date" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Date
                </label>
                <input
                  id="entry-date"
                  type="date"
                  value={date}
                  max={todayStr}
                  min="2020-01-01"
                  onChange={(e) => {
                    setDate(e.target.value);
                    if (errors.date) setErrors((prev) => ({ ...prev, date: undefined }));
                  }}
                  className={`min-h-[44px] w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 font-mono tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                    errors.date
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                      : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-100'
                  }`}
                />
                {errors.date && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.date}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="entry-minutes" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Active Minutes
                </label>
                <input
                  id="entry-minutes"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={720}
                  step={1}
                  placeholder="e.g. 30"
                  value={minutesRaw}
                  onChange={(e) => {
                    setMinutesRaw(e.target.value);
                    if (errors.minutes) setErrors((prev) => ({ ...prev, minutes: undefined }));
                  }}
                  className={`min-h-[44px] w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 font-mono tabular-nums transition-colors focus:outline-none focus:ring-2 ${
                    errors.minutes
                      ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                      : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-100'
                  }`}
                />
                {errors.minutes && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.minutes}
                  </p>
                )}
              </div>
            </div>

            {/* Activity Selector */}
            <div>
              <label htmlFor="entry-activity" className="mb-1.5 block text-sm font-medium text-slate-700">
                Activity Type
              </label>
              <select
                id="entry-activity"
                value={selectedActivity}
                onChange={(e) => {
                  setSelectedActivity(e.target.value);
                  if (errors.activity || errors.customActivity) {
                    setErrors((prev) => ({ ...prev, activity: undefined, customActivity: undefined }));
                  }
                }}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3.5 text-sm text-slate-900 transition-colors focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-100"
              >
                {PRESET_ACTIVITIES.map((act) => (
                  <option key={act} value={act}>
                    {act}
                  </option>
                ))}
                <option value={CUSTOM_OPTION}>Other / Custom activity...</option>
              </select>
              {errors.activity && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.activity}
                </p>
              )}

              {isCustomSelected && (
                <div className="mt-3">
                  <label htmlFor="entry-custom-activity" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Custom Activity Name
                  </label>
                  <input
                    id="entry-custom-activity"
                    type="text"
                    maxLength={40}
                    placeholder="e.g. Skating, Jump Rope, Table Tennis"
                    value={customActivity}
                    onChange={(e) => {
                      setCustomActivity(e.target.value);
                      if (errors.customActivity) {
                        setErrors((prev) => ({ ...prev, customActivity: undefined }));
                      }
                    }}
                    className={`min-h-[44px] w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
                      errors.customActivity
                        ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                        : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-100'
                    }`}
                  />
                  {errors.customActivity && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.customActivity}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Energy Rating 1–5 */}
            <div>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="text-sm font-medium text-slate-700">Energy After (1–5)</span>
                <span className="text-xs font-medium text-emerald-700">
                  {energy}/5 · {ENERGY_LABELS[energy]}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Energy after activity">
                {[1, 2, 3, 4, 5].map((value) => {
                  const active = energy === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setEnergy(value)}
                      className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-lg border transition-colors ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="font-mono text-sm font-semibold tabular-nums">{value}</span>
                      <span className="text-[11px] leading-tight text-slate-500">
                        {ENERGY_LABELS[value]}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.energy && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.energy}
                </p>
              )}
            </div>

            {/* Optional Note */}
            <div>
              <div className="mb-1.5 flex items-baseline justify-between">
                <label htmlFor="entry-note" className="text-sm font-medium text-slate-700">
                  Note <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <span className="font-mono text-xs text-slate-400 tabular-nums">
                  {note.length}/160
                </span>
              </div>
              <textarea
                id="entry-note"
                rows={2}
                maxLength={160}
                placeholder="Where did you go or how did it feel?"
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  if (errors.note) setErrors((prev) => ({ ...prev, note: undefined }));
                }}
                className={`w-full resize-none rounded-lg border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:outline-none focus:ring-2 ${
                  errors.note
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
                    : 'border-slate-300 focus:border-emerald-600 focus:ring-emerald-100'
                }`}
              />
              {errors.note && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-red-600">
                  {errors.note}
                </p>
              )}
            </div>
          </div>

          {/* Sticky Footer Actions */}
          <div className="pb-safe flex items-center justify-end gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3.5 sm:px-6">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] cursor-pointer rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] cursor-pointer rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 active:scale-[0.98]"
            >
              {editingEntry ? 'Save Changes' : 'Save Activity'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
