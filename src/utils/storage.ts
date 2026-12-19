import { ActivityEntry, PRESET_ACTIVITIES } from '../types/activity';
import { getOffsetDateString, parseLocalDate } from './dateUtils';

const STORAGE_KEYS = {
  entries: 'fitstreak_entries_v1',
  goal: 'fitstreak_goal_v1',
  initialized: 'fitstreak_initialized_v1',
} as const;

export const DEFAULT_WEEKLY_GOAL = 300;

export function generateSampleEntries(): ActivityEntry[] {
  const now = Date.now();
  const presets = new Set<string>(PRESET_ACTIVITIES);

  const items: Array<{
    id: string;
    daysAgo: number;
    activity: string;
    minutes: number;
    energy: number;
    note: string;
  }> = [
    // Last 7 days total: 45 + 60 + 30 + 20 + 25 = 180 min (120 min short of 300 min goal)
    // Most recent activity: 3 days ago (triggers the 3-day inactivity smart alert on first visit)
    {
      id: 'sample-1',
      daysAgo: 3,
      activity: 'Cycling',
      minutes: 45,
      energy: 5,
      note: 'Evening loop around the park',
    },
    {
      id: 'sample-2',
      daysAgo: 4,
      activity: 'Sports',
      minutes: 60,
      energy: 4,
      note: 'Badminton match after class',
    },
    {
      id: 'sample-3',
      daysAgo: 5,
      activity: 'Walking',
      minutes: 30,
      energy: 3,
      note: 'Brisk walk home from tuition',
    },
    {
      id: 'sample-4',
      daysAgo: 6,
      activity: 'Home Workout',
      minutes: 25,
      energy: 4,
      note: 'Bodyweight strength circuit',
    },
    {
      id: 'sample-5',
      daysAgo: 6,
      activity: 'Yoga & Stretching',
      minutes: 20,
      energy: 4,
      note: 'Morning stretch before school',
    },
    // Earlier fictional sessions to demonstrate history filters and lifetime milestones
    {
      id: 'sample-6',
      daysAgo: 9,
      activity: 'Running',
      minutes: 30,
      energy: 5,
      note: 'Easy jog on the track',
    },
    {
      id: 'sample-7',
      daysAgo: 11,
      activity: 'Walking',
      minutes: 25,
      energy: 4,
      note: 'Walked back from the library',
    },
    {
      id: 'sample-8',
      daysAgo: 13,
      activity: 'Dancing',
      minutes: 40,
      energy: 5,
      note: 'Weekend dance practice session',
    },
  ];

  return items.map((item, idx) => ({
    id: item.id,
    date: getOffsetDateString(item.daysAgo),
    activity: item.activity,
    isCustom: !presets.has(item.activity),
    minutes: item.minutes,
    energy: item.energy,
    note: item.note,
    createdAt: now - (idx + 1) * 60000,
  }));
}

function isValidEntry(candidate: unknown): candidate is ActivityEntry {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;

  if (typeof obj.id !== 'string' || !obj.id.trim()) return false;
  if (typeof obj.date !== 'string' || !parseLocalDate(obj.date)) return false;
  if (typeof obj.activity !== 'string' || !obj.activity.trim()) return false;
  if (typeof obj.minutes !== 'number' || !Number.isFinite(obj.minutes) || obj.minutes <= 0) {
    return false;
  }
  if (typeof obj.energy !== 'number' || !Number.isInteger(obj.energy) || obj.energy < 1 || obj.energy > 5) {
    return false;
  }
  return true;
}

export function loadInitialData(): {
  entries: ActivityEntry[];
  weeklyGoal: number;
  usedSampleSeed: boolean;
} {
  try {
    const initialized = localStorage.getItem(STORAGE_KEYS.initialized);
    const rawGoal = localStorage.getItem(STORAGE_KEYS.goal);
    const parsedGoal = rawGoal ? Number(rawGoal) : DEFAULT_WEEKLY_GOAL;
    const weeklyGoal =
      Number.isInteger(parsedGoal) && parsedGoal >= 30 && parsedGoal <= 2500
        ? parsedGoal
        : DEFAULT_WEEKLY_GOAL;

    if (!initialized) {
      const sample = generateSampleEntries();
      saveEntries(sample);
      saveGoal(DEFAULT_WEEKLY_GOAL);
      localStorage.setItem(STORAGE_KEYS.initialized, 'true');
      return { entries: sample, weeklyGoal: DEFAULT_WEEKLY_GOAL, usedSampleSeed: true };
    }

    const rawEntries = localStorage.getItem(STORAGE_KEYS.entries);
    if (!rawEntries) {
      return { entries: [], weeklyGoal, usedSampleSeed: false };
    }

    const parsed = JSON.parse(rawEntries);
    if (!Array.isArray(parsed)) {
      return { entries: [], weeklyGoal, usedSampleSeed: false };
    }

    const cleaned: ActivityEntry[] = parsed.filter(isValidEntry).map((entry) => ({
      id: entry.id,
      date: entry.date,
      activity: entry.activity.trim(),
      isCustom: Boolean(entry.isCustom),
      minutes: Math.round(entry.minutes),
      energy: entry.energy,
      note: typeof entry.note === 'string' ? entry.note.trim() : undefined,
      createdAt: typeof entry.createdAt === 'number' && Number.isFinite(entry.createdAt) ? entry.createdAt : Date.now(),
    }));

    return { entries: cleaned, weeklyGoal, usedSampleSeed: false };
  } catch {
    return { entries: generateSampleEntries(), weeklyGoal: DEFAULT_WEEKLY_GOAL, usedSampleSeed: true };
  }
}

export function saveEntries(entries: ActivityEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
    localStorage.setItem(STORAGE_KEYS.initialized, 'true');
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function saveGoal(goalMinutes: number): void {
  try {
    localStorage.setItem(STORAGE_KEYS.goal, String(goalMinutes));
    localStorage.setItem(STORAGE_KEYS.initialized, 'true');
  } catch {
    // Ignore storage quota errors gracefully
  }
}
