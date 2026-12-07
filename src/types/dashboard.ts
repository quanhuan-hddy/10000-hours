export type Language = 'vi' | 'en' | 'de';
export type DisplayUnit = 'minutes' | 'hours';
export type AggMode = 'weekday' | 'weekly' | 'monthly';
export type RangeFilter = 'all' | '7' | '14' | '30' | 'month';
export type TableStatusFilter = 'all' | 'met' | 'near' | 'low';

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

export interface TimerState {
  isRunning: boolean;
  projectId: string | null;
  startTimeMs: number;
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
