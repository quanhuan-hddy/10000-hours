import type { BackupData, Language, PomodoroConfig, TimerState } from '../types/dashboard';

export const STORAGE_KEY = 'tenthousandhours_dashboard_data_v1';
export const LANG_KEY = 'tenthousandhours_dashboard_lang_v1';
export const TIMER_KEY = 'tenthousandhours_dashboard_timer_v1';
export const POMODORO_KEY = 'tenthousandhours_dashboard_pomodoro_v1';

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
      milestones: [
        { id: 'de-m0', title: 'Khởi động', targetHours: 50 },
        { id: 'de-m1', title: 'Tăng tốc', targetHours: 100 },
        { id: 'de-m2', title: 'Chứng chỉ A1', targetHours: 200 },
        { id: 'de-m3', title: 'Chứng chỉ A2', targetHours: 350 },
        { id: 'de-m4', title: 'Chứng chỉ B1', targetHours: 600 },
        { id: 'de-m5', title: 'Chứng chỉ B2', targetHours: 800 },
        { id: 'de-m6', title: 'Chứng chỉ C1', targetHours: 1200 },
        { id: 'de-m7', title: 'Quá ghê', targetHours: 5000 },
        { id: 'de-m8', title: 'Sifuuu', targetHours: 10000 },
      ],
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
      dailyRecords: {
        '2026-10-19': 30, '2026-10-20': 25, '2026-10-21': 30, '2026-10-22': 35,
        '2026-10-23': 30, '2026-10-24': 45, '2026-10-25': 20, '2026-10-26': 30,
        '2026-10-27': 30, '2026-10-28': 40, '2026-10-29': 30, '2026-10-30': 25,
        '2026-10-31': 45, '2026-11-01': 30, '2026-11-02': 35, '2026-11-03': 30,
        '2026-11-04': 30, '2026-11-05': 20, '2026-11-06': 30, '2026-11-07': 40,
        '2026-11-08': 45, '2026-11-09': 30, '2026-11-10': 30, '2026-11-11': 25,
        '2026-11-12': 35, '2026-11-13': 30, '2026-11-14': 45, '2026-11-15': 20,
        '2026-11-16': 30, '2026-11-17': 35, '2026-11-18': 30, '2026-11-19': 40,
        '2026-11-20': 30, '2026-11-21': 45, '2026-11-22': 30, '2026-11-23': 25,
        '2026-11-24': 30, '2026-11-25': 35, '2026-11-26': 30, '2026-11-27': 40,
        '2026-11-28': 45, '2026-11-29': 30, '2026-11-30': 30, '2026-12-01': 35,
        '2026-12-02': 30, '2026-12-03': 45, '2026-12-04': 30, '2026-12-05': 40,
        '2026-12-06': 35, '2026-12-07': 30,
      },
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
    {
      archivedAt: 0,
      completedAt: 0,
      createdAt: 1792340182744,
      dailyRecords: {
        '2026-10-19': 150, '2026-10-20': 75,  '2026-10-21': 225, '2026-10-22': 150,
        '2026-10-23': 300, '2026-10-24': 375, '2026-10-25': 75,  '2026-10-26': 150,
        '2026-10-27': 225, '2026-10-28': 150, '2026-10-29': 300, '2026-10-30': 225,
        '2026-10-31': 375, '2026-11-01': 75,  '2026-11-02': 150, '2026-11-03': 225,
        '2026-11-04': 300, '2026-11-05': 150, '2026-11-06': 75,  '2026-11-07': 225,
        '2026-11-08': 300, '2026-11-09': 150, '2026-11-10': 225, '2026-11-11': 150,
        '2026-11-12': 300, '2026-11-13': 225, '2026-11-14': 375, '2026-11-15': 75,
        '2026-11-16': 150, '2026-11-17': 225, '2026-11-18': 300, '2026-11-19': 150,
        '2026-11-20': 225, '2026-11-21': 375, '2026-11-22': 150, '2026-11-23': 75,
        '2026-11-24': 225, '2026-11-25': 150, '2026-11-26': 300, '2026-11-27': 225,
        '2026-11-28': 375, '2026-11-29': 150, '2026-11-30': 225, '2026-12-01': 150,
        '2026-12-02': 300, '2026-12-03': 225, '2026-12-04': 150, '2026-12-05': 375,
        '2026-12-06': 225, '2026-12-07': 150,
      },
      dailyTime: 150,
      goalMode: 'daily',
      goalTargetMinutes: 150,
      id: 'C4D8E2A1-7F3B-4B9E-8C12-9A4E5F6B7C8D',
      isArchived: false,
      name: 'Dạy yoga',
      reminderTime: 0,
      schemaVersion: 2,
      sortOrder: 2,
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
      const parsed = JSON.parse(raw) as Partial<TimerState>;
      if (parsed && parsed.isRunning && parsed.startTimeMs) {
        return {
          isRunning: true,
          mode: parsed.mode || 'countup',
          projectId: parsed.projectId ?? null,
          startTimeMs: parsed.startTimeMs,
          targetSeconds: parsed.targetSeconds || 0,
          pomodoroPhase: parsed.pomodoroPhase,
          pomodoroBreakSeconds: parsed.pomodoroBreakSeconds,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    isRunning: false,
    mode: 'countdown',
    projectId: null,
    startTimeMs: 0,
    targetSeconds: 0,
  };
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

export function loadPomodoroConfig(): PomodoroConfig {
  try {
    const raw = localStorage.getItem(POMODORO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PomodoroConfig>;
      const work = Number(parsed?.workMinutes);
      const brk = Number(parsed?.breakMinutes);
      if (Number.isFinite(work) && work >= 1 && Number.isFinite(brk) && brk >= 0) {
        return { workMinutes: Math.round(work), breakMinutes: Math.round(brk) };
      }
    }
  } catch {
    // ignore storage errors
  }
  return { workMinutes: 75, breakMinutes: 0 };
}

export function persistPomodoroConfig(config: PomodoroConfig): void {
  try {
    localStorage.setItem(POMODORO_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}
