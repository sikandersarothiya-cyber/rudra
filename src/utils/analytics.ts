import {
  ActivityEntry,
  ActivityTypeBreakdown,
  BadgeInfo,
  ChallengeInfo,
  DailyActivityPoint,
  DashboardAnalytics,
  MilestoneInfo,
  SmartAlert,
  WeeklyComparison,
} from '../types/activity';
import {
  diffDays,
  formatShortMonthDay,
  formatShortWeekday,
  getLastNDays,
  getOffsetDateString,
  getTodayString,
  parseLocalDate,
} from './dateUtils';

export function sortEntriesNewestFirst(entries: ActivityEntry[]): ActivityEntry[] {
  return [...entries].sort((a, b) => {
    if (a.date !== b.date) {
      return a.date < b.date ? 1 : -1;
    }
    return b.createdAt - a.createdAt;
  });
}

function computeStreaks(uniqueSortedDescDates: string[], todayStr: string): {
  currentStreak: number;
  longestStreak: number;
} {
  if (uniqueSortedDescDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  // Current streak counts consecutive active days ending today or yesterday
  const latest = uniqueSortedDescDates[0];
  const gapFromToday = diffDays(latest, todayStr);
  let currentStreak = 0;

  if (gapFromToday <= 1 && gapFromToday >= 0) {
    currentStreak = 1;
    for (let i = 1; i < uniqueSortedDescDates.length; i++) {
      const gap = diffDays(uniqueSortedDescDates[i], uniqueSortedDescDates[i - 1]);
      if (gap === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  // Longest historical streak
  let longestStreak = 1;
  let run = 1;
  for (let i = 1; i < uniqueSortedDescDates.length; i++) {
    const gap = diffDays(uniqueSortedDescDates[i], uniqueSortedDescDates[i - 1]);
    if (gap === 1) {
      run += 1;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 1;
    }
  }

  return { currentStreak, longestStreak };
}

export function computeDashboardAnalytics(
  entries: ActivityEntry[],
  weeklyGoal: number,
  todayStr: string = getTodayString()
): DashboardAnalytics {
  const last7Dates = getLastNDays(7, todayStr);
  const last7Set = new Set(last7Dates);

  const weeklyEntries = entries.filter((entry) => last7Set.has(entry.date));
  const weeklyTotalMinutes = weeklyEntries.reduce((sum, e) => sum + e.minutes, 0);
  const weeklyActiveDaysSet = new Set(weeklyEntries.map((e) => e.date));
  const weeklyActiveDays = weeklyActiveDaysSet.size;
  const weeklySessionCount = weeklyEntries.length;

  const weeklyGoalPercent = weeklyGoal > 0 ? Math.min(100, Math.round((weeklyTotalMinutes / weeklyGoal) * 100)) : 0;
  const weeklyGoalRemaining = Math.max(0, weeklyGoal - weeklyTotalMinutes);

  const weeklyAvgEnergy =
    weeklyEntries.length > 0
      ? Number((weeklyEntries.reduce((sum, e) => sum + e.energy, 0) / weeklyEntries.length).toFixed(1))
      : null;

  const lifetimeMinutes = entries.reduce((sum, e) => sum + e.minutes, 0);
  const lifetimeSessions = entries.length;
  const lifetimeAvgEnergy =
    entries.length > 0
      ? Number((entries.reduce((sum, e) => sum + e.energy, 0) / entries.length).toFixed(1))
      : null;

  const uniqueActivities = new Set(entries.map((e) => e.activity.trim().toLowerCase()));
  const uniqueActivitiesCount = uniqueActivities.size;

  // Date-based inactivity & streak math
  const uniqueDatesDesc = Array.from(new Set(entries.map((e) => e.date))).sort((a, b) =>
    a < b ? 1 : a > b ? -1 : 0
  );
  const lastActivityDate = uniqueDatesDesc[0] ?? null;
  const daysSinceLastActivity = lastActivityDate ? Math.max(0, diffDays(lastActivityDate, todayStr)) : null;

  const { currentStreak, longestStreak } = computeStreaks(uniqueDatesDesc, todayStr);

  // Minutes by activity type (for the last 7 days)
  const activityMap = new Map<string, { minutes: number; sessions: number }>();
  for (const entry of weeklyEntries) {
    const key = entry.activity.trim();
    const existing = activityMap.get(key) ?? { minutes: 0, sessions: 0 };
    activityMap.set(key, {
      minutes: existing.minutes + entry.minutes,
      sessions: existing.sessions + 1,
    });
  }

  const byActivityType: ActivityTypeBreakdown[] = Array.from(activityMap.entries())
    .map(([activity, stats]) => ({
      activity,
      minutes: stats.minutes,
      sessions: stats.sessions,
      share: weeklyTotalMinutes > 0 ? Math.round((stats.minutes / weeklyTotalMinutes) * 100) : 0,
    }))
    .sort((a, b) => b.minutes - a.minutes);

  // Daily active minutes for the last 7 days
  const dailyMap = new Map<string, number>();
  for (const entry of weeklyEntries) {
    dailyMap.set(entry.date, (dailyMap.get(entry.date) ?? 0) + entry.minutes);
  }

  const dailyLast7: DailyActivityPoint[] = last7Dates.map((date) => ({
    date,
    label: date === todayStr ? 'Today' : formatShortWeekday(date),
    shortDate: formatShortMonthDay(date),
    minutes: dailyMap.get(date) ?? 0,
    isToday: date === todayStr,
  }));

  // Smart Alerts (F6)
  const smartAlerts: SmartAlert[] = [];

  // Alert 1: Date-based inactivity / streak reminder
  if (daysSinceLastActivity === null) {
    smartAlerts.push({
      id: 'inactivity-empty',
      tone: 'warning',
      title: 'Start Moving',
      message: 'No activity logged yet. Time to move!',
      detail: 'Record your first short walk, stretch, or sport session to start your streak.',
    });
  } else if (daysSinceLastActivity >= 3) {
    smartAlerts.push({
      id: 'inactivity-alert',
      tone: 'warning',
      title: 'Activity Reminder',
      message: `No activity logged for ${daysSinceLastActivity} ${daysSinceLastActivity === 1 ? 'day' : 'days'}. Time to move!`,
      detail: `Last session was on ${formatShortMonthDay(lastActivityDate!)}. Even a 15-minute walk resets your streak.`,
    });
  } else if (daysSinceLastActivity === 0) {
    smartAlerts.push({
      id: 'streak-active',
      tone: 'success',
      title: 'Active Today',
      message:
        currentStreak >= 2
          ? `Nice consistency — you're on a ${currentStreak}-day active streak!`
          : 'Great job moving today! Keep the momentum going tomorrow.',
      detail: `You've been active on ${weeklyActiveDays} of the last 7 days.`,
    });
  } else {
    smartAlerts.push({
      id: 'streak-nudge',
      tone: 'info',
      title: 'Keep Your Rhythm',
      message:
        daysSinceLastActivity === 1
          ? `Last logged yesterday. A quick session today extends your ${Math.max(currentStreak, 1)}-day streak.`
          : 'No activity logged for 2 days. Log a quick session today to stay consistent.',
      detail: `You have ${weeklyActiveDays} active ${weeklyActiveDays === 1 ? 'day' : 'days'} in the last 7 days.`,
    });
  }

  // Alert 2: Weekly goal gap / completion
  if (weeklyGoalRemaining > 0) {
    const remainingDaysHint = Math.max(1, 7 - weeklyActiveDays);
    const suggestedPerDay = Math.ceil(weeklyGoalRemaining / Math.min(3, remainingDaysHint));
    smartAlerts.push({
      id: 'goal-gap',
      tone: 'warning',
      title: 'Weekly Target',
      message: `You're ${weeklyGoalRemaining} ${weeklyGoalRemaining === 1 ? 'minute' : 'minutes'} short of this week's goal.`,
      detail: `Try adding about ${suggestedPerDay} min/day over your next ${Math.min(3, remainingDaysHint)} sessions to reach ${weeklyGoal} min.`,
    });
  } else {
    const surplus = weeklyTotalMinutes - weeklyGoal;
    smartAlerts.push({
      id: 'goal-met',
      tone: 'success',
      title: 'Weekly Goal Reached',
      message:
        surplus > 0
          ? `You've hit your ${weeklyGoal}-minute weekly goal with ${surplus} bonus minutes!`
          : `You've reached 100% of your ${weeklyGoal}-minute weekly goal!`,
      detail: 'Want a fresh challenge? You can raise your target anytime from the dashboard.',
    });
  }

  // Alert 3: Energy & top-activity pattern insight
  if (entries.length >= 3) {
    const energyByActivity = new Map<string, { total: number; count: number }>();
    for (const entry of entries) {
      const name = entry.activity.trim();
      const prev = energyByActivity.get(name) ?? { total: 0, count: 0 };
      energyByActivity.set(name, { total: prev.total + entry.energy, count: prev.count + 1 });
    }

    let bestActivity = '';
    let bestScore = -1;
    for (const [name, stats] of energyByActivity.entries()) {
      const avg = stats.total / stats.count;
      if (avg > bestScore) {
        bestScore = avg;
        bestActivity = name;
      }
    }

    if (bestActivity && lifetimeAvgEnergy !== null) {
      smartAlerts.push({
        id: 'energy-insight',
        tone: 'info',
        title: 'Energy Insight',
        message: `${bestActivity} gives you the highest post-activity energy (${bestScore.toFixed(1)}/5).`,
        detail: `Across all ${lifetimeSessions} logged sessions, your average energy after moving is ${lifetimeAvgEnergy.toFixed(1)}/5.`,
      });
    }
  }

  // Streak & Habit Badges (Bonus)
  const badges: BadgeInfo[] = [
    {
      id: 'first-step',
      title: 'First Step',
      description: 'Log your first physical activity session.',
      requirement: '1 session logged',
      earned: lifetimeSessions >= 1,
      progressText: `${Math.min(lifetimeSessions, 1)} / 1`,
      icon: 'footprints',
    },
    {
      id: 'three-day-spark',
      title: '3-Day Spark',
      description: 'Stay active for 3 consecutive calendar days.',
      requirement: '3-day streak',
      earned: longestStreak >= 3,
      progressText: `${Math.min(longestStreak, 3)} / 3 days`,
      icon: 'flame',
    },
    {
      id: 'seven-day-streak',
      title: 'Full Week Streak',
      description: 'Move every single day for 7 days in a row.',
      requirement: '7-day streak',
      earned: longestStreak >= 7,
      progressText: `${Math.min(longestStreak, 7)} / 7 days`,
      icon: 'calendar',
    },
    {
      id: 'goal-crusher',
      title: 'Goal Crusher',
      description: 'Hit 100% of your weekly active-minutes target.',
      requirement: `${weeklyGoal} min this week`,
      earned: weeklyTotalMinutes >= weeklyGoal && weeklyGoal > 0,
      progressText: `${Math.min(weeklyTotalMinutes, weeklyGoal)} / ${weeklyGoal} min`,
      icon: 'target',
    },
    {
      id: 'variety-mover',
      title: 'All-Rounder',
      description: 'Mix up your routine across 4 or more activity types.',
      requirement: '4 unique activities',
      earned: uniqueActivitiesCount >= 4,
      progressText: `${Math.min(uniqueActivitiesCount, 4)} / 4 types`,
      icon: 'compass',
    },
    {
      id: 'high-energy',
      title: 'Energy Booster',
      description: 'Maintain an average energy rating of 4.0+ over 5+ sessions.',
      requirement: '4.0+ avg (5+ logs)',
      earned: lifetimeSessions >= 5 && (lifetimeAvgEnergy ?? 0) >= 4.0,
      progressText:
        lifetimeSessions < 5
          ? `${lifetimeSessions} / 5 logs`
          : `${(lifetimeAvgEnergy ?? 0).toFixed(1)} / 4.0 avg`,
      icon: 'zap',
    },
  ];

  // Personal Activity Milestones (Bonus)
  const milestones: MilestoneInfo[] = [
    {
      id: 'min-100',
      title: '100 Active Minutes',
      description: 'Build your movement habit with your first 100 minutes.',
      current: Math.min(lifetimeMinutes, 100),
      target: 100,
      unit: 'min',
      completed: lifetimeMinutes >= 100,
    },
    {
      id: 'min-300',
      title: '300 Active Minutes',
      description: 'Equal to five full hours of recorded movement.',
      current: Math.min(lifetimeMinutes, 300),
      target: 300,
      unit: 'min',
      completed: lifetimeMinutes >= 300,
    },
    {
      id: 'min-600',
      title: '600 Active Minutes',
      description: 'Ten hours of moving beyond screens and desks.',
      current: Math.min(lifetimeMinutes, 600),
      target: 600,
      unit: 'min',
      completed: lifetimeMinutes >= 600,
    },
    {
      id: 'sessions-10',
      title: '10 Sessions Logged',
      description: 'Consistency grows one recorded session at a time.',
      current: Math.min(lifetimeSessions, 10),
      target: 10,
      unit: 'sessions',
      completed: lifetimeSessions >= 10,
    },
    {
      id: 'sessions-25',
      title: '25 Sessions Logged',
      description: 'Turn physical activity into a lasting student routine.',
      current: Math.min(lifetimeSessions, 25),
      target: 25,
      unit: 'sessions',
      completed: lifetimeSessions >= 25,
    },
  ];

  // Prior 7 days comparison (days 7..13 ago vs days 0..6 ago)
  const prev7Set = new Set<string>();
  for (let i = 7; i <= 13; i++) {
    prev7Set.add(getOffsetDateString(i, todayStr));
  }
  const previousEntries = entries.filter((entry) => prev7Set.has(entry.date));
  const previousMinutes = previousEntries.reduce((sum, e) => sum + e.minutes, 0);
  const previousActiveDays = new Set(previousEntries.map((e) => e.date)).size;
  const deltaMinutes = weeklyTotalMinutes - previousMinutes;
  const deltaPercent =
    previousMinutes > 0 ? Math.round((deltaMinutes / previousMinutes) * 100) : null;

  const weeklyComparison: WeeklyComparison = {
    currentMinutes: weeklyTotalMinutes,
    previousMinutes,
    deltaMinutes,
    deltaPercent,
    currentActiveDays: weeklyActiveDays,
    previousActiveDays,
  };

  // Live Daily & Weekly Challenges
  const todayMinutes = entries
    .filter((entry) => entry.date === todayStr)
    .reduce((sum, e) => sum + e.minutes, 0);
  const weeklyUniqueTypes = new Set(weeklyEntries.map((e) => e.activity.trim().toLowerCase())).size;
  const beatPrevTarget = Math.max(60, previousMinutes + 1);

  const challenges: ChallengeInfo[] = [
    {
      id: 'today-20',
      title: 'Move 20 min today',
      description: 'Break up screen time with a short walk, stretch, or workout today.',
      current: Math.min(todayMinutes, 20),
      target: 20,
      unit: 'min',
      completed: todayMinutes >= 20,
    },
    {
      id: 'weekly-variety',
      title: '3 different activities this week',
      description: 'Mix cardio, play, and stretching across the last 7 days.',
      current: Math.min(weeklyUniqueTypes, 3),
      target: 3,
      unit: 'types',
      completed: weeklyUniqueTypes >= 3,
    },
    {
      id: 'beat-last-week',
      title: previousMinutes > 0 ? 'Beat last week’s total' : 'Reach 60 active minutes',
      description:
        previousMinutes > 0
          ? `Top your prior 7-day total of ${previousMinutes} minutes.`
          : 'Build momentum with your first hour of logged movement.',
      current: Math.min(weeklyTotalMinutes, beatPrevTarget),
      target: beatPrevTarget,
      unit: 'min',
      completed: weeklyTotalMinutes >= beatPrevTarget,
    },
  ];

  return {
    weeklyTotalMinutes,
    weeklyActiveDays,
    weeklySessionCount,
    weeklyGoalPercent,
    weeklyGoalRemaining,
    weeklyAvgEnergy,
    lifetimeMinutes,
    lifetimeSessions,
    lifetimeAvgEnergy,
    uniqueActivitiesCount,
    daysSinceLastActivity,
    lastActivityDate,
    currentStreak,
    longestStreak,
    byActivityType,
    dailyLast7,
    smartAlerts,
    badges,
    milestones,
    weeklyComparison,
    challenges,
  };
}

export function filterActivities(
  entries: ActivityEntry[],
  search: string,
  category: string,
  datePreset: 'all' | '7d' | '30d' | 'custom',
  customFrom: string,
  customTo: string,
  todayStr: string = getTodayString()
): ActivityEntry[] {
  const query = search.trim().toLowerCase();
  const min7d = getOffsetDateString(6, todayStr);
  const min30d = getOffsetDateString(29, todayStr);

  return sortEntriesNewestFirst(entries).filter((entry) => {
    if (category !== 'all' && entry.activity !== category) {
      return false;
    }

    if (datePreset === '7d' && (entry.date < min7d || entry.date > todayStr)) {
      return false;
    }
    if (datePreset === '30d' && (entry.date < min30d || entry.date > todayStr)) {
      return false;
    }
    if (datePreset === 'custom') {
      if (customFrom && entry.date < customFrom) return false;
      if (customTo && entry.date > customTo) return false;
    }

    if (query) {
      const haystack = `${entry.activity} ${entry.note ?? ''} ${entry.date}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }

    return true;
  });
}

export function exportEntriesToCsv(entries: ActivityEntry[]): void {
  const sorted = sortEntriesNewestFirst(entries);
  const header = ['Date', 'Activity', 'Minutes', 'Energy (1-5)', 'Note'];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;

  const rows = sorted.map((entry) => [
    entry.date,
    escape(entry.activity),
    String(entry.minutes),
    String(entry.energy),
    escape(entry.note ?? ''),
  ]);

  const csvContent = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fitstreak-activities-${getTodayString()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportBackupJson(entries: ActivityEntry[], weeklyGoal: number): void {
  const payload = {
    app: 'FitStreak',
    version: 1,
    exportedAt: new Date().toISOString(),
    weeklyGoal,
    entries: sortEntriesNewestFirst(entries),
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `fitstreak-backup-${getTodayString()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseImportedBackup(rawText: string): {
  entries: ActivityEntry[];
  weeklyGoal?: number;
} | { error: string } {
  try {
    const parsed = JSON.parse(rawText) as unknown;
    const list = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === 'object' && Array.isArray((parsed as { entries?: unknown }).entries)
        ? (parsed as { entries: unknown[] }).entries
        : null;

    if (!list) {
      return { error: 'Invalid backup file. Choose a FitStreak JSON backup.' };
    }

    const cleaned: ActivityEntry[] = [];
    for (const item of list) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      if (typeof obj.date !== 'string' || !parseLocalDate(obj.date)) continue;
      if (typeof obj.activity !== 'string' || !obj.activity.trim()) continue;
      if (typeof obj.minutes !== 'number' || !Number.isFinite(obj.minutes) || obj.minutes <= 0) continue;
      if (typeof obj.energy !== 'number' || obj.energy < 1 || obj.energy > 5) continue;

      cleaned.push({
        id:
          typeof obj.id === 'string' && obj.id.trim()
            ? obj.id.trim()
            : `imp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        date: obj.date,
        activity: obj.activity.trim().slice(0, 40),
        isCustom: Boolean(obj.isCustom),
        minutes: Math.min(720, Math.max(1, Math.round(obj.minutes))),
        energy: Math.min(5, Math.max(1, Math.round(obj.energy))),
        note: typeof obj.note === 'string' ? obj.note.trim().slice(0, 160) || undefined : undefined,
        createdAt:
          typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt)
            ? obj.createdAt
            : Date.now(),
      });
    }

    if (cleaned.length === 0) {
      return { error: 'No valid activity entries found in that file.' };
    }

    const rawGoal =
      parsed && typeof parsed === 'object' && !Array.isArray(parsed)
        ? (parsed as { weeklyGoal?: unknown }).weeklyGoal
        : undefined;
    const weeklyGoal =
      typeof rawGoal === 'number' && Number.isInteger(rawGoal) && rawGoal >= 30 && rawGoal <= 2500
        ? rawGoal
        : undefined;

    return { entries: cleaned, weeklyGoal };
  } catch {
    return { error: 'Could not read JSON file. Please check the file format.' };
  }
}
