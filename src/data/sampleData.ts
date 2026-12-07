import type { BackupData, Language, TimerState } from '../types/dashboard';

export const STORAGE_KEY = 'tenthousandhours_dashboard_data_v1';
export const LANG_KEY = 'tenthousandhours_dashboard_lang_v1';
export const TIMER_KEY = 'tenthousandhours_dashboard_timer_v1';

export const SAMPLE_DATA: BackupData = {
  exportedAt: 1796612549153,
  format: 'tenthousandhours-backup',
  moodNotes: [],
  projects: [
    {
      archivedAt: 0,
      completedAt: 0,
      createdAt: 1792340182744,
      dailyRecords: {
        '2026-10-19': 90, '2026-10-20': 90, '2026-10-21': 218, '2026-10-22': 107,
        '2026-10-23': 268, '2026-10-24': 149, '2026-10-25': 84, '2026-10-26': 200,
        '2026-10-27': 180, '2026-10-28': 180, '2026-10-29': 223, '2026-10-30': 231,
        '2026-10-31': 94, '2026-11-01': 210, '2026-11-02': 198, '2026-11-03': 261,
        '2026-11-04': 216, '2026-11-05': 68, '2026-11-06': 60, '2026-11-07': 82,
        '2026-11-08': 334, '2026-11-09': 303, '2026-11-10': 210, '2026-11-11': 181,
        '2026-11-12': 240, '2026-11-13': 300, '2026-11-14': 90, '2026-11-15': 20,
        '2026-11-16': 256, '2026-11-17': 261, '2026-11-18': 211, '2026-11-19': 278,
        '2026-11-20': 321, '2026-11-21': 154, '2026-11-22': 303, '2026-11-23': 140,
        '2026-11-24': 240, '2026-11-25': 241, '2026-11-26': 322, '2026-11-27': 211,
        '2026-11-28': 247, '2026-11-29': 211, '2026-11-30': 245, '2026-12-01': 245,
        '2026-12-02': 236, '2026-12-03': 363, '2026-12-04': 260, '2026-12-05': 211,
        '2026-12-06': 212, '2026-12-07': 87,
      },
      dailyTime: 300,
      goalMode: 'daily',
      goalTargetMinutes: 300,
      id: 'EF91A2B1-EB54-436E-9330-358AC3846C59',
      isArchived: false,
      name: 'Deutsch',
      reminderTime: 1792274400000,
      schemaVersion: 2,
      sortOrder: 0,
      targetTotalMinutes: 600000,
    },
    {
      archivedAt: 0,
      completedAt: 0,
      createdAt: 1786153561528,
      dailyRecords: { '2026-10-21': 30 },
      dailyTime: 30,
      goalMode: 'daily',
      goalTargetMinutes: 30,
      id: '9E5F9C18-30E3-43E6-B6B0-853B1B86A4DC',
      isArchived: false,
      name: 'Yoga everyday',
      reminderTime: 0,
      schemaVersion: 2,
      sortOrder: 1,
      targetTotalMinutes: 600000,
    },
  ],
  version: 2,
};

export function cloneSampleData(): BackupData {
  return structuredClone(SAMPLE_DATA);
}

export function loadInitialData(): BackupData {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as BackupData;
      if (parsed && Array.isArray(parsed.projects)) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('LocalStorage read error:', e);
  }
  return cloneSampleData();
}

export function persistAppData(data: BackupData): BackupData {
  const updated: BackupData = {
    ...data,
    exportedAt: Date.now(),
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn('LocalStorage write error:', e);
  }
  return updated;
}

export function loadInitialLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'vi' || saved === 'en' || saved === 'de') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'vi';
}

export function persistLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export function loadTimerState(): TimerState {
  try {
    const raw = localStorage.getItem(TIMER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as TimerState;
      if (parsed && parsed.isRunning && parsed.startTimeMs) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return { isRunning: false, projectId: null, startTimeMs: 0 };
}

export function persistTimerState(timer: TimerState): void {
  try {
    if (timer.isRunning) {
      localStorage.setItem(TIMER_KEY, JSON.stringify(timer));
    } else {
      localStorage.removeItem(TIMER_KEY);
    }
  } catch {
    // ignore storage errors
  }
}
