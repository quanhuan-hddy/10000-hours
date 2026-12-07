export type Language = 'vi' | 'en' | 'de';
export type DisplayUnit = 'minutes' | 'hours';
export type AggMode = 'weekday' | 'weekly' | 'monthly';
export type RangeFilter = 'all' | '7' | '14' | '30' | 'month';
export type TableStatusFilter = 'all' | 'met' | 'near' | 'low';

export interface Milestone {
  id: string;
  title: string;
  targetHours: number;
}

export interface Project {
  archivedAt: number;
  completedAt: number;
  createdAt: number;
  dailyRecords: Record<string, number>;
  dailyTime: number;
  goalMode: string;
  goalTargetMinutes: number;
  id: string;
  isArchived: boolean;
  milestones?: Milestone[];
  name: string;
  reminderTime: number;
  schemaVersion: number;
  sortOrder: number;
  targetTotalMinutes: number;
}

export interface BackupData {
  exportedAt: number;
  format: string;
  moodNotes: unknown[];
  projects: Project[];
  version: number;
}

export type TimerMode = 'countdown' | 'countup' | 'pomodoro';
export type PomodoroPhase = 'work' | 'break';

export interface PomodoroConfig {
  workMinutes: number;
  breakMinutes: number;
}

export interface TimerState {
  isRunning: boolean;
  mode: TimerMode;
  projectId: string | null;
  startTimeMs: number;
  targetSeconds: number;
  pomodoroPhase?: PomodoroPhase;
  pomodoroBreakSeconds?: number;
}

export interface TimelineDay {
  dateStr: string;
  date: Date;
  minutes: number;
  hasRecord: boolean;
}

export interface ToastMessage {
  id: number;
  text: string;
  isError: boolean;
}
