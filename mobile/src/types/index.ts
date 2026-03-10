// ── Enums ──

export type HabitCategory =
  | 'HEALTH'
  | 'FITNESS'
  | 'NUTRITION'
  | 'MINDFULNESS'
  | 'PRODUCTIVITY'
  | 'LEARNING'
  | 'SOCIAL'
  | 'CREATIVITY'
  | 'FINANCE'
  | 'CUSTOM';

export type HabitFrequency =
  | 'DAILY'
  | 'WEEKDAYS'
  | 'WEEKENDS'
  | 'CUSTOM_DAYS'
  | 'TIMES_PER_WEEK';

export type SubscriptionTier = 'FREE' | 'PRO' | 'PREMIUM';

export type NudgeType =
  | 'SMART_TIMING'
  | 'STREAK_REMINDER'
  | 'CORRELATION'
  | 'SEASONAL'
  | 'MOOD_AWARE'
  | 'IDLE_WINDOW';

// ── Models ──

export interface Habit {
  habitId: string;
  userId: string;
  name: string;
  description?: string;
  icon: string;
  color: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  customDays?: string[];
  timesPerWeek?: number;
  preferredTime?: string;
  smartNudgeEnabled: boolean;
  isActive: boolean;
  currentStreak: number;
  longestStreak: number;
  totalCompletions: number;
  createdAt: string;
  updatedAt: string;
}

export interface HabitCompletion {
  habitId: string;
  userId: string;
  date: string;
  completedAt: string;
  note?: string;
  moodBefore?: number;
  moodAfter?: number;
  triggerType: string;
}

export interface MoodEntry {
  userId: string;
  date: string;
  score: number;
  note?: string;
  energyLevel: number;
  stressLevel: number;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  email: string;
  displayName: string;
  locale: string;
  timezone: string;
  tier: SubscriptionTier;
  onboardingCompleted: boolean;
}

// ── API ──

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

// ── Requests ──

export interface CreateHabitRequest {
  name: string;
  description?: string;
  icon: string;
  color: string;
  category: HabitCategory;
  frequency: HabitFrequency;
  customDays?: string[];
  timesPerWeek?: number;
  preferredTime?: string;
  smartNudgeEnabled: boolean;
}

export interface CompleteHabitRequest {
  note?: string;
  moodBefore?: number;
  moodAfter?: number;
  triggerType: string;
  latitude?: number;
  longitude?: number;
}

export interface LogMoodRequest {
  score: number;
  note?: string;
  energyLevel: number;
  stressLevel: number;
}
