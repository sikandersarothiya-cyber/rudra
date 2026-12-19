export const PRESET_ACTIVITIES = [
  'Walking',
  'Cycling',
  'Sports',
  'Running',
  'Yoga & Stretching',
  'Home Workout',
  'Dancing',
  'Swimming',
] as const;

export type PresetActivity = (typeof PRESET_ACTIVITIES)[number];

export interface ActivityEntry {
  id: string;
  date: string; // YYYY-MM-DD local calendar date
  activity: string;
  isCustom: boolean;
  minutes: number;
  energy: number; // 1 to 5
  note?: string;
  createdAt: number;
}

export interface ActivityFormInput {
  date: string;
  activity: string;
  isCustom: boolean;
  minutes: number;
  energy: number;
  note?: string;
}

export type ActiveTab = 'dashboard' | 'history' | 'timer' | 'milestones';

export type DateRangePreset = 'all' | '7d' | '30d' | 'custom';

export interface SmartAlert {
  id: string;
  tone: 'warning' | 'success' | 'info';
  title: string;
  message: string;
  detail?: string;
}

export interface ActivityTypeBreakdown {
  activity: string;
  minutes: number;
  sessions: number;
  share: number;
}

export interface DailyActivityPoint {
  date: string;
  label: string;
  shortDate: string;
  minutes: number;
  isToday: boolean;
}

export interface BadgeInfo {
  id: string;
  title: string;
  description: string;
  requirement: string;
  earned: boolean;
  progressText: string;
  icon: 'flame' | 'target' | 'calendar' | 'zap' | 'compass' | 'footprints';
}

export interface MilestoneInfo {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unit: string;
  completed: boolean;
}

export interface WeeklyComparison {
  currentMinutes: number;
  previousMinutes: number;
  deltaMinutes: number;
  deltaPercent: number | null;
  currentActiveDays: number;
  previousActiveDays: number;
}

export interface ChallengeInfo {
  id: string;
  title: string;
  description: string;
  current: number;
  target: number;
  unit: string;
  completed: boolean;
}

export interface DashboardAnalytics {
  weeklyTotalMinutes: number;
  weeklyActiveDays: number;
  weeklySessionCount: number;
  weeklyGoalPercent: number;
  weeklyGoalRemaining: number;
  weeklyAvgEnergy: number | null;
  lifetimeMinutes: number;
  lifetimeSessions: number;
  lifetimeAvgEnergy: number | null;
  uniqueActivitiesCount: number;
  daysSinceLastActivity: number | null;
  lastActivityDate: string | null;
  currentStreak: number;
  longestStreak: number;
  byActivityType: ActivityTypeBreakdown[];
  dailyLast7: DailyActivityPoint[];
  smartAlerts: SmartAlert[];
  badges: BadgeInfo[];
  milestones: MilestoneInfo[];
  weeklyComparison: WeeklyComparison;
  challenges: ChallengeInfo[];
}
