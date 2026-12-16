import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  Database,
  Download,
  HelpCircle,
  Pencil,
  RefreshCw,
  RotateCcw,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Upload,
} from 'lucide-react';
import { ActivityHeatmap } from './components/ActivityHeatmap';
import { ChartsSection } from './components/ChartsSection';
import { EditDailyLogModal } from './components/EditDailyLogModal';
import { EditProjectsModal } from './components/EditProjectsModal';
import { LiveTimerBar } from './components/LiveTimerBar';
import { MasterProgressBanner } from './components/MasterProgressBanner';
import { MilestonesSection, resolveProjectMilestones } from './components/MilestonesSection';
import { RecordsTable } from './components/RecordsTable';
import { ShareCardModal } from './components/ShareCardModal';
import { SyncCodeModal } from './components/SyncCodeModal';
import { UserGuideModal } from './components/UserGuideModal';
import { APP_VERSION } from './version';
import {
  loadInitialData,
  loadInitialLanguage,
  loadPomodoroConfig,
  loadTimerState,
  persistAppData,
  persistLanguage,
  persistPomodoroConfig,
  persistTimerState,
  STORAGE_KEY,
} from './data/sampleData';
import { I18N } from './i18n/translations';
import type {
  AggMode,
  BackupData,
  Language,
  PomodoroConfig,
  Project,
  RangeFilter,
  TimerMode,
  TimerState,
  ToastMessage,
} from './types/dashboard';
import {
  buildTimeline,
  computeStreaks,
  filterByRange,
  formatClock,
  formatDateStr,
  formatDisplayDate,
  formatMinutesReadable,
  formatShortReadableDate,
  generateId,
  getPendingMinutes,
  getSortedProjects,
} from './utils/analytics';
import { getProjectAccent } from './utils/projectAccents';

const isEditableTarget = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
};

export default function App() {
  const [appData, setAppData] = useState<BackupData>(() => loadInitialData());
  const [lang, setLang] = useState<Language>(() => loadInitialLanguage());
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [rangeVal, setRangeVal] = useState<RangeFilter>('all');
  const [aggMode, setAggMode] = useState<AggMode>('weekday');
  const [fillMissingDays, setFillMissingDays] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editModalInitialName, setEditModalInitialName] = useState('');
  const [editLogTargetDate, setEditLogTargetDate] = useState<string | null>(null);
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isGuideModalOpen, setIsGuideModalOpen] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isDataMenuOpen, setIsDataMenuOpen] = useState(false);
  const [activeNavTab, setActiveNavTab] = useState<'today' | 'journey' | 'analytics'>('today');
  const [activeViewTab, setActiveViewTab] = useState<'heatmap' | 'charts' | 'records'>('heatmap');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [timerNotice, setTimerNotice] = useState<ToastMessage | null>(null);

  const [timerState, setTimerState] = useState<TimerState>(() => loadTimerState());
  const [selectedTimerMode, setSelectedTimerMode] = useState<TimerMode>(() =>
    timerState.isRunning ? timerState.mode : 'countdown'
  );
  const [pomodoroConfig, setPomodoroConfig] = useState<PomodoroConfig>(() => loadPomodoroConfig());
  const [customCountdownMinutes, setCustomCountdownMinutes] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const timerNoticeRef = useRef<number | null>(null);
  const toggleTimerRef = useRef<() => void>(() => {});

  const openEditModal = (presetName = '') => {
    setEditModalInitialName(presetName);
    setIsEditModalOpen(true);
  };

  const dict = I18N[lang];
  const sortedProjects = useMemo(() => getSortedProjects(appData.projects || []), [appData.projects]);

  const activeProject = useMemo<Project | null>(() => {
    if (!sortedProjects.length) return null;
    const found = sortedProjects.find((p) => p.id === selectedProjectId);
    return found || sortedProjects[0];
  }, [sortedProjects, selectedProjectId]);

  const runningProject = useMemo<Project | null>(() => {
    if (timerState.isRunning && timerState.projectId) {
      return appData.projects.find((p) => p.id === timerState.projectId) || activeProject;
    }
    return activeProject;
  }, [timerState, appData.projects, activeProject]);

  const runningProjectColorClass = useMemo(() => {
    if (!runningProject) return undefined;
    const idx = sortedProjects.findIndex((p) => p.id === runningProject.id);
    if (idx < 0) return undefined;
    return getProjectAccent(idx).hoursText;
  }, [runningProject, sortedProjects]);

  const elapsedSeconds = useMemo(() => {
    if (!timerState.isRunning || !timerState.startTimeMs) return 0;
    return Math.max(0, Math.floor((nowMs - timerState.startTimeMs) / 1000));
  }, [timerState.isRunning, timerState.startTimeMs, nowMs]);

  const showToast = useCallback((text: string, isError = false) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, isError });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 5000);
  }, []);

  const showTimerNotice = useCallback((text: string, isError = false) => {
    if (timerNoticeRef.current) window.clearTimeout(timerNoticeRef.current);
    setTimerNotice({ id: Date.now(), text, isError });
    timerNoticeRef.current = window.setTimeout(() => {
      setTimerNotice(null);
    }, 5000);
  }, []);

  // Keep html lang attribute synced
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Reset custom Count Down duration when switching projects
  useEffect(() => {
    setCustomCountdownMinutes(null);
  }, [activeProject?.id]);

  // Focus Mode: Escape key to exit, Space key to start/stop, lock body scroll while focused
  useEffect(() => {
    if (!isFocusMode) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFocusMode(false);
        return;
      }
      if (
        (e.code === 'Space' || e.key === ' ') &&
        !e.repeat &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isEditableTarget(e.target) &&
        !isEditModalOpen &&
        !isSyncModalOpen &&
        !isShareModalOpen &&
        !isGuideModalOpen &&
        editLogTargetDate === null
      ) {
        e.preventDefault();
        if (document.activeElement instanceof HTMLButtonElement) {
          document.activeElement.blur();
        }
        toggleTimerRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [
    isFocusMode,
    isEditModalOpen,
    isSyncModalOpen,
    isShareModalOpen,
    isGuideModalOpen,
    editLogTargetDate,
  ]);

  // Desktop shortcut: press F on Today tab to enter Focus Mode
  useEffect(() => {
    if (
      isFocusMode ||
      activeNavTab !== 'today' ||
      sortedProjects.length === 0 ||
      isEditModalOpen ||
      isSyncModalOpen ||
      isShareModalOpen ||
      isGuideModalOpen ||
      editLogTargetDate !== null ||
      isDataMenuOpen
    ) {
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'f' || e.key === 'F') &&
        !e.repeat &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !isEditableTarget(e.target)
      ) {
        e.preventDefault();
        setIsFocusMode(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    isFocusMode,
    activeNavTab,
    sortedProjects.length,
    isEditModalOpen,
    isSyncModalOpen,
    isShareModalOpen,
    isGuideModalOpen,
    editLogTargetDate,
    isDataMenuOpen,
  ]);

  // Live timer ticking interval
  useEffect(() => {
    if (!timerState.isRunning) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerState.isRunning]);

  const playTimerChime = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.001, now + i * 0.14);
        gain.gain.exponentialRampToValueAtTime(0.12, now + i * 0.14 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.14);
        osc.stop(now + i * 0.14 + 0.36);
      });
    } catch {
      // ignore audio errors
    }
  }, []);

  const recordMinutesToProject = useCallback(
    (projectId: string, addedMins: number): Project | null => {
      const targetProj = appData.projects.find((p) => p.id === projectId);
      if (!targetProj || addedMins <= 0) return null;

      const todayStr = formatDateStr(new Date());
      const nextData: BackupData = {
        ...appData,
        projects: appData.projects.map((p) => {
          if (p.id !== targetProj.id) return p;
          const prevMins = Number(p.dailyRecords?.[todayStr]) || 0;
          return {
            ...p,
            dailyRecords: {
              ...(p.dailyRecords || {}),
              [todayStr]: prevMins + addedMins,
            },
          };
        }),
      };
      const persisted = persistAppData(nextData);
      setAppData(persisted);
      setSelectedProjectId(targetProj.id);
      return targetProj;
    },
    [appData]
  );

  const handleSaveDailyLog = useCallback(
    (projectId: string, dateStr: string, totalMinutes: number) => {
      const targetProj = appData.projects.find((p) => p.id === projectId);
      if (!targetProj) return;
      const clampedMins = Math.max(0, Math.min(1440, Math.round(totalMinutes)));
      const nextData: BackupData = {
        ...appData,
        projects: appData.projects.map((p) => {
          if (p.id !== projectId) return p;
          const nextRecords = { ...(p.dailyRecords || {}) };
          if (clampedMins > 0) {
            nextRecords[dateStr] = clampedMins;
          } else {
            delete nextRecords[dateStr];
          }
          return {
            ...p,
            dailyRecords: nextRecords,
          };
        }),
      };
      const persisted = persistAppData(nextData);
      setAppData(persisted);
      const displayDate = formatDisplayDate(dateStr, lang);
      if (clampedMins > 0) {
        showToast(
          dict.editLogSavedToast(
            formatMinutesReadable(clampedMins, dict),
            targetProj.name,
            displayDate
          )
        );
      } else {
        showToast(dict.editLogClearedToast(targetProj.name, displayDate));
      }
    },
    [appData, dict, lang, showToast]
  );

  // Sync browser tab title with running timer or localized page title
  useEffect(() => {
    if (timerState.isRunning && runningProject) {
      const titleSeconds =
        timerState.mode === 'countup'
          ? elapsedSeconds
          : Math.max(0, timerState.targetSeconds - elapsedSeconds);
      document.title = `[${formatClock(titleSeconds)}] ${runningProject.name} — 10,000h`;
    } else {
      document.title = dict.pageTitle;
    }
  }, [
    timerState.isRunning,
    timerState.mode,
    timerState.targetSeconds,
    runningProject,
    elapsedSeconds,
    dict.pageTitle,
  ]);

  // Auto-complete Countdown and Pomodoro phases when reaching 0
  useEffect(() => {
    if (!timerState.isRunning || timerState.mode === 'countup') return;
    if (elapsedSeconds < timerState.targetSeconds) return;

    if (timerState.mode === 'countdown') {
      playTimerChime();
      const addedMins = Math.max(1, Math.round(timerState.targetSeconds / 60));
      const proj = timerState.projectId
        ? recordMinutesToProject(timerState.projectId, addedMins)
        : null;
      const stopped: TimerState = {
        isRunning: false,
        mode: 'countdown',
        projectId: null,
        startTimeMs: 0,
        targetSeconds: 0,
      };
      setTimerState(stopped);
      persistTimerState(stopped);
      if (proj) {
        showTimerNotice(dict.timerCountdownDoneToast(addedMins, proj.name));
      }
    } else if (timerState.mode === 'pomodoro') {
      playTimerChime();
      if (timerState.pomodoroPhase !== 'break') {
        const workMins = Math.max(1, Math.round(timerState.targetSeconds / 60));
        const breakSecs =
          timerState.pomodoroBreakSeconds !== undefined
            ? timerState.pomodoroBreakSeconds
            : pomodoroConfig.breakMinutes * 60;
        const proj = timerState.projectId
          ? recordMinutesToProject(timerState.projectId, workMins)
          : null;

        if (breakSecs > 0) {
          const nextBreak: TimerState = {
            isRunning: true,
            mode: 'pomodoro',
            projectId: timerState.projectId,
            startTimeMs: Date.now(),
            targetSeconds: breakSecs,
            pomodoroPhase: 'break',
            pomodoroBreakSeconds: breakSecs,
          };
          setNowMs(nextBreak.startTimeMs);
          setTimerState(nextBreak);
          persistTimerState(nextBreak);
          if (proj) {
            showTimerNotice(
              dict.timerPomodoroWorkDoneToast(workMins, proj.name, Math.round(breakSecs / 60))
            );
          }
        } else {
          const stopped: TimerState = {
            isRunning: false,
            mode: 'pomodoro',
            projectId: null,
            startTimeMs: 0,
            targetSeconds: 0,
          };
          setTimerState(stopped);
          persistTimerState(stopped);
          if (proj) {
            showTimerNotice(dict.timerPomodoroWorkOnlyDoneToast(workMins, proj.name));
          }
        }
      } else {
        const stopped: TimerState = {
          isRunning: false,
          mode: 'pomodoro',
          projectId: null,
          startTimeMs: 0,
          targetSeconds: 0,
        };
        setTimerState(stopped);
        persistTimerState(stopped);
        showTimerNotice(dict.timerPomodoroBreakDoneToast);
      }
    }
  }, [
    timerState,
    elapsedSeconds,
    pomodoroConfig.breakMinutes,
    playTimerChime,
    recordMinutesToProject,
    showTimerNotice,
    dict,
  ]);

  // Close Data dropdown on outside click or Escape
  useEffect(() => {
    if (!isDataMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!(e.target as Element)?.closest?.('[data-menu-root="true"]')) {
        setIsDataMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsDataMenuOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isDataMenuOpen]);

  // Language handler
  const handleLangChange = (nextLang: Language) => {
    setLang(nextLang);
    persistLanguage(nextLang);
  };

  const handlePomodoroConfigChange = (nextConfig: PomodoroConfig) => {
    setPomodoroConfig(nextConfig);
    persistPomodoroConfig(nextConfig);
  };

  // Timer handlers
  const handleDiscardTimer = useCallback(
    (silent = false) => {
      const reset: TimerState = {
        isRunning: false,
        mode: selectedTimerMode,
        projectId: null,
        startTimeMs: 0,
        targetSeconds: 0,
      };
      setTimerState(reset);
      persistTimerState(reset);
      if (!silent) {
        showTimerNotice(dict.timerDiscardedToast, true);
      }
    },
    [dict.timerDiscardedToast, selectedTimerMode, showTimerNotice]
  );

  const handleToggleTimer = (countdownTargetMins: number) => {
    if (!timerState.isRunning) {
      if (!activeProject) return;
      if (timerNoticeRef.current) window.clearTimeout(timerNoticeRef.current);
      setTimerNotice(null);
      const targetSeconds =
        selectedTimerMode === 'countdown'
          ? Math.max(1, countdownTargetMins) * 60
          : selectedTimerMode === 'pomodoro'
            ? pomodoroConfig.workMinutes * 60
            : 0;

      const next: TimerState = {
        isRunning: true,
        mode: selectedTimerMode,
        projectId: activeProject.id,
        startTimeMs: Date.now(),
        targetSeconds,
        pomodoroPhase: selectedTimerMode === 'pomodoro' ? 'work' : undefined,
        pomodoroBreakSeconds:
          selectedTimerMode === 'pomodoro' ? pomodoroConfig.breakMinutes * 60 : undefined,
      };
      setNowMs(next.startTimeMs);
      setTimerState(next);
      persistTimerState(next);
    } else {
      const wasBreak =
        timerState.mode === 'pomodoro' && timerState.pomodoroPhase === 'break';
      const elapsed = Math.max(0, Math.floor((Date.now() - timerState.startTimeMs) / 1000));
      const targetProjId = timerState.projectId;
      const addedMins = wasBreak ? 0 : getPendingMinutes(elapsed);

      const stopped: TimerState = {
        isRunning: false,
        mode: timerState.mode,
        projectId: null,
        startTimeMs: 0,
        targetSeconds: 0,
      };
      setTimerState(stopped);
      persistTimerState(stopped);

      if (wasBreak) {
        showTimerNotice(dict.timerPomodoroBreakDoneToast);
      } else if (targetProjId && addedMins > 0) {
        const proj = recordMinutesToProject(targetProjId, addedMins);
        if (proj) {
          const todayStr = formatDateStr(new Date());
          showTimerNotice(
            dict.timerSavedToast(addedMins, proj.name, formatDisplayDate(todayStr, lang))
          );
        }
      } else {
        showTimerNotice(dict.timerTooShortToast, true);
      }
    }
  };

  // Project CRUD handlers
  const handleAddProject = (name: string, dailyMins: number, totalHours: number) => {
    const maxSort = appData.projects.reduce((m, p) => Math.max(m, p.sortOrder ?? 0), -1);
    const newProject: Project = {
      archivedAt: 0,
      completedAt: 0,
      createdAt: Date.now(),
      dailyRecords: {},
      dailyTime: dailyMins,
      goalMode: 'daily',
      goalTargetMinutes: dailyMins,
      id: generateId(),
      isArchived: false,
      name,
      reminderTime: 0,
      schemaVersion: 2,
      sortOrder: maxSort + 1,
      targetTotalMinutes: totalHours * 60,
    };

    const nextData: BackupData = {
      ...appData,
      projects: [...appData.projects, newProject],
    };
    const persisted = persistAppData(nextData);
    setAppData(persisted);
    setSelectedProjectId(newProject.id);
    showToast(dict.projAddedToast(name));
  };

  const handleUpdateProject = (
    id: string,
    name: string,
    dailyMins: number,
    totalHours: number
  ) => {
    const nextData: BackupData = {
      ...appData,
      projects: appData.projects.map((p) =>
        p.id === id
          ? {
              ...p,
              name,
              dailyTime: dailyMins,
              goalTargetMinutes: dailyMins,
              targetTotalMinutes: totalHours * 60,
            }
          : p
      ),
    };
    const persisted = persistAppData(nextData);
    setAppData(persisted);
    showToast(dict.projSavedToast(name));
  };

  const handleDeleteProject = (id: string) => {
    const target = appData.projects.find((p) => p.id === id);
    if (!target) return;

    if (timerState.isRunning && timerState.projectId === id) {
      handleDiscardTimer(true);
    }

    const nextData: BackupData = {
      ...appData,
      projects: appData.projects.filter((p) => p.id !== id),
    };
    const persisted = persistAppData(nextData);
    setAppData(persisted);
    if (selectedProjectId === id) {
      setSelectedProjectId(null);
    }
    showToast(dict.projDeletedToast(target.name));
  };

  const handleAddMilestone = (title: string, targetHours: number) => {
    if (!activeProject) return;
    const current = resolveProjectMilestones(activeProject, dict);
    const nextMilestones = [
      ...current,
      { id: generateId(), title, targetHours },
    ].sort((a, b) => a.targetHours - b.targetHours);

    const nextData: BackupData = {
      ...appData,
      projects: appData.projects.map((p) =>
        p.id === activeProject.id ? { ...p, milestones: nextMilestones } : p
      ),
    };
    const persisted = persistAppData(nextData);
    setAppData(persisted);
    showToast(dict.milestoneAddedToast(title));
  };

  const handleDeleteMilestone = (milestoneId: string) => {
    if (!activeProject) return;
    const current = resolveProjectMilestones(activeProject, dict);
    const target = current.find((m) => m.id === milestoneId);
    const nextMilestones = current.filter((m) => m.id !== milestoneId);

    const nextData: BackupData = {
      ...appData,
      projects: appData.projects.map((p) =>
        p.id === activeProject.id ? { ...p, milestones: nextMilestones } : p
      ),
    };
    const persisted = persistAppData(nextData);
    setAppData(persisted);
    if (target) {
      showToast(dict.milestoneDeletedToast(target.title));
    }
  };

  // JSON Import / Export / Reset handlers
  const handleJsonFile = useCallback(
    (file: File | undefined) => {
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const parsed = JSON.parse(String(e.target?.result ?? '')) as BackupData;
          if (!parsed || !Array.isArray(parsed.projects)) {
            showToast(dict.toastBadFormat, true);
            return;
          }
          localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
          setAppData(parsed);
          setSelectedProjectId(null);
          showToast(dict.toastImportOk(file.name));
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          showToast(dict.toastParseErr(msg), true);
        }
      };
      reader.readAsText(file);
    },
    [dict, showToast]
  );

  const handleExportJson = () => {
    const persisted = persistAppData(appData);
    setAppData(persisted);
    const todayStamp = formatDateStr(new Date()).replace(/-/g, '');
    const filename = `10000hours-backup-${todayStamp}.json`;
    const jsonStr = JSON.stringify(persisted, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(dict.exportSuccessToast(filename));
  };

  const handleResetData = () => {
    if (!window.confirm(dict.confirmResetAll)) return;
    if (timerState.isRunning) {
      handleDiscardTimer(true);
    }
    const emptyData: BackupData = {
      exportedAt: Date.now(),
      format: 'tenthousandhours-backup',
      moodNotes: [],
      projects: [],
      version: 2,
    };
    const persisted = persistAppData(emptyData);
    setAppData(persisted);
    setSelectedProjectId(null);
    showToast(dict.toastReset);
  };

  const handleSyncImport = useCallback(
    (parsed: BackupData) => {
      if (timerState.isRunning) {
        handleDiscardTimer(true);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
      setAppData(parsed);
      setSelectedProjectId(null);
      showToast(dict.syncSuccessToast);
    },
    [dict.syncSuccessToast, handleDiscardTimer, showToast, timerState.isRunning]
  );

  // Global drag & drop JSON import
  useEffect(() => {
    const onDragOver = (e: DragEvent) => {
      e.preventDefault();
      setIsDraggingFile(true);
    };
    const onDragLeave = (e: DragEvent) => {
      if (e.relatedTarget === null) {
        setIsDraggingFile(false);
      }
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      setIsDraggingFile(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) {
        handleJsonFile(file);
      }
    };
    window.addEventListener('dragover', onDragOver);
    window.addEventListener('dragleave', onDragLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onDragOver);
      window.removeEventListener('dragleave', onDragLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [handleJsonFile]);

  // Derived analytics for active project
  const dailyGoal = activeProject?.goalTargetMinutes || activeProject?.dailyTime || 60;
  const targetTotalMinutes = activeProject?.targetTotalMinutes || 600000;

  const fullTimelineAllDays = useMemo(
    () => (activeProject ? buildTimeline(activeProject, true) : []),
    [activeProject]
  );

  const fullTimelineChart = useMemo(
    () => (activeProject ? buildTimeline(activeProject, fillMissingDays) : []),
    [activeProject, fillMissingDays]
  );

  const filteredAllDays = useMemo(
    () => filterByRange(fullTimelineAllDays, rangeVal),
    [fullTimelineAllDays, rangeVal]
  );

  const filteredChart = useMemo(
    () => filterByRange(fullTimelineChart, rangeVal),
    [fullTimelineChart, rangeVal]
  );

  // KPI calculations
  const kpiStats = useMemo(() => {
    const totalMins = filteredAllDays.reduce((s, d) => s + d.minutes, 0);
    const activeDays = filteredAllDays.filter((d) => d.minutes > 0);
    const spanDays = filteredAllDays.length;
    const avgAll = spanDays ? totalMins / spanDays : 0;
    const avgActive = activeDays.length ? totalMins / activeDays.length : 0;
    const metDays = filteredAllDays.filter((d) => d.minutes >= dailyGoal).length;
    const metRate = spanDays ? (metDays / spanDays) * 100 : 0;
    const nearDays = filteredAllDays.filter(
      (d) => d.minutes >= dailyGoal * 0.7 && d.minutes < dailyGoal
    ).length;
    const streaks = computeStreaks(fullTimelineAllDays);
    const bestDay = activeDays.reduce<(typeof activeDays)[0] | null>(
      (best, cur) => (!best || cur.minutes > best.minutes ? cur : best),
      null
    );

    const last7 = fullTimelineAllDays.slice(-7);
    const prev7 = fullTimelineAllDays.slice(-14, -7);
    const sumLast7 = last7.reduce((s, d) => s + d.minutes, 0);
    const sumPrev7 = prev7.reduce((s, d) => s + d.minutes, 0);
    const trendDiffPct =
      prev7.length > 0 && sumPrev7 > 0 ? ((sumLast7 - sumPrev7) / sumPrev7) * 100 : null;

    const pctActive = spanDays ? (activeDays.length / spanDays) * 100 : 0;
    const minDay = activeDays.reduce<(typeof activeDays)[0] | null>(
      (min, cur) => (!min || cur.minutes < min.minutes ? cur : min),
      null
    );

    let prevRangeDiffPct: number | null = null;
    const rangeDaysNum = rangeVal === '7' ? 7 : rangeVal === '30' ? 30 : 0;
    if (rangeDaysNum > 0 && fullTimelineAllDays.length > rangeDaysNum) {
      const prevSlice = fullTimelineAllDays.slice(-rangeDaysNum * 2, -rangeDaysNum);
      const prevSum = prevSlice.reduce((s, d) => s + d.minutes, 0);
      if (prevSlice.length > 0 && prevSum > 0) {
        prevRangeDiffPct = ((totalMins - prevSum) / prevSum) * 100;
      }
    }

    return {
      totalMins,
      activeCount: activeDays.length,
      spanDays,
      avgAll,
      avgActive,
      metDays,
      metRate,
      nearDays,
      streaks,
      bestDay,
      last7Count: last7.length || 1,
      sumLast7,
      sumPrev7,
      hasPrev7: prev7.length > 0 && sumPrev7 > 0,
      trendDiffPct,
      prevRangeDiffPct,
      rangeDaysNum,
      pctActive,
      minDay,
    };
  }, [filteredAllDays, fullTimelineAllDays, dailyGoal, rangeVal]);

  const todayStr = formatDateStr(new Date());
  const todayMins = activeProject ? Number(activeProject.dailyRecords?.[todayStr]) || 0 : 0;
  const todayRemainingMins = Math.max(0, dailyGoal - todayMins);
  const defaultCountdownMinutes = todayRemainingMins > 0 ? todayRemainingMins : dailyGoal;
  const effectiveCountdownMinutes = customCountdownMinutes ?? defaultCountdownMinutes;
  toggleTimerRef.current = () => handleToggleTimer(effectiveCountdownMinutes);
  const todayDoneHours = Math.floor(todayMins / 60);
  const todayDoneMins = Math.round(todayMins % 60);
  const todayPct = dailyGoal > 0 ? Math.min(100, (todayMins / dailyGoal) * 100) : 0;
  const dailyGoalStr = formatMinutesReadable(dailyGoal, dict);
  const todayRingRadius = 30;
  const todayRingCircumference = 2 * Math.PI * todayRingRadius;
  const todayVisualPct = todayMins > 0 ? Math.max(todayPct, 2) : 0;
  const todayRingOffset =
    todayRingCircumference - (todayVisualPct / 100) * todayRingCircumference;

  const navItems = [
    { id: 'today' as const, label: dict.navTabs.today, icon: Clock },
    { id: 'journey' as const, label: dict.navTabs.journey, icon: Compass },
    { id: 'analytics' as const, label: dict.navTabs.analytics, icon: BarChart3 },
  ];

  const renderLanguageSwitcher = () => (
    <div
      className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs font-semibold"
      role="group"
      aria-label="Language"
    >
      {(
        [
          { code: 'vi', label: 'VIE' },
          { code: 'en', label: 'ENG' },
          { code: 'de', label: 'DEU' },
        ] as { code: Language; label: string }[]
      ).map(({ code, label }) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => handleLangChange(code)}
            className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap shrink-0 ${
              active
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );

  const renderDataMenu = (placement: 'up' | 'down') => (
    <div className="relative" data-menu-root="true">
      <button
        type="button"
        onClick={() => setIsDataMenuOpen((prev) => !prev)}
        aria-expanded={isDataMenuOpen}
        aria-haspopup="menu"
        className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0 ${
          placement === 'up' ? 'w-full' : ''
        }`}
      >
        <Database className="w-3.5 h-3.5 text-slate-500" />
        <span>{dict.dataMenuBtn}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
            isDataMenuOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isDataMenuOpen && (
        <div
          role="menu"
          className={`absolute w-56 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 z-40 ${
            placement === 'up' ? 'bottom-full mb-2 left-0' : 'right-0 mt-1.5'
          }`}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsDataMenuOpen(false);
              setIsSyncModalOpen(true);
            }}
            className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
          >
            <RefreshCw className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>{dict.syncCodeBtn}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsDataMenuOpen(false);
              fileInputRef.current?.click();
            }}
            className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <span>{dict.importBtn}</span>
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsDataMenuOpen(false);
              handleExportJson();
            }}
            className="w-full px-3.5 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>{dict.exportBtn}</span>
          </button>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setIsDataMenuOpen(false);
              handleResetData();
            }}
            className="w-full px-3.5 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50 flex items-center gap-2.5"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            <span>{dict.resetBtn}</span>
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 overflow-x-hidden">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={(e) => {
          handleJsonFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {/* Drag & Drop Overlay */}
      {isDraggingFile && (
        <div className="fixed inset-0 z-50 bg-blue-600/10 backdrop-blur-[2px] border-4 border-dashed border-blue-600 flex items-center justify-center p-6 pointer-events-none">
          <div className="bg-white px-6 py-4 rounded-xl shadow-lg border border-blue-200 text-sm font-semibold text-blue-700">
            {dict.dropActiveText}
          </div>
        </div>
      )}

      {/* Floating Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-20 md:bottom-5 right-4 md:right-5 z-50 px-4 py-2.5 rounded-xl shadow-lg border text-xs font-semibold ${
            toast.isError
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-slate-900 border-slate-800 text-white'
          }`}
        >
          {toast.text}
        </div>
      )}

      {sortedProjects.length === 0 ? (
        /* Onboarding Empty State (168 Screen) */
        <div className="min-h-screen flex flex-col">
          <header className="bg-white/95 backdrop-blur-xs border-b border-slate-200 pt-[env(safe-area-inset-top)]">
            <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-xs tracking-tight shrink-0">
                  10K
                </div>
                <span className="text-sm sm:text-base font-bold text-slate-900 tracking-tight">
                  10k Uhr
                </span>
              </div>
              <div className="flex items-center gap-2">
                {renderLanguageSwitcher()}
                <button
                  type="button"
                  onClick={() => setIsGuideModalOpen(true)}
                  aria-label={dict.guideBtn}
                  title={dict.guideBtn}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
                >
                  <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
                  <span className="hidden sm:inline">{dict.guideBtn}</span>
                </button>
                {renderDataMenu('down')}
              </div>
            </div>
          </header>

          <main className="flex-1 flex items-center justify-center px-5 py-10">
            <div className="w-full max-w-md space-y-6">
              <div className="space-y-3">
                <div className="font-mono text-7xl sm:text-8xl font-bold tracking-tight text-slate-900 leading-none">
                  168
                </div>
                <p className="text-xl sm:text-2xl font-bold text-slate-800 leading-snug">
                  {dict.onboardingHoursSub}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {dict.onboardingPresets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => openEditModal(preset)}
                    className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-slate-400 hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>

              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={() => openEditModal('')}
                  className="w-full py-3.5 px-5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors shadow-sm"
                >
                  {dict.onboardingCreateBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSyncModalOpen(true)}
                  className="w-full py-2 text-xs sm:text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
                >
                  {dict.onboardingHaveCodeBtn}
                </button>
              </div>
            </div>
          </main>
        </div>
      ) : (
        /* Main 3-Tab Shell (Desktop Sidebar + Mobile Header + Bottom Nav) */
        <>
          {/* Desktop Left Sidebar */}
          <aside className="hidden md:flex md:flex-col md:w-56 lg:w-60 md:fixed md:inset-y-0 md:left-0 bg-white border-r border-slate-200 z-30 p-4 justify-between">
            <div className="space-y-6">
              <div className="space-y-2.5 px-1">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-sm tracking-tight shrink-0">
                    10K
                  </div>
                  <div className="text-base font-bold text-slate-900 tracking-tight truncate">
                    10k Uhr
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  {dict.appSubtitle}
                </p>
              </div>

              <nav className="space-y-1" aria-label="Main Navigation">
                {navItems.map(({ id, label, icon: Icon }) => {
                  const active = activeNavTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setActiveNavTab(id)}
                      className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                        active
                          ? 'bg-slate-900 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-2">
                {renderLanguageSwitcher()}
                <button
                  type="button"
                  onClick={() => setIsGuideModalOpen(true)}
                  aria-label={dict.guideBtn}
                  title={dict.guideBtn}
                  className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shrink-0"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              {renderDataMenu('up')}
              <div className="pt-1 text-center font-mono text-[10px] text-slate-400 select-all">
                version {APP_VERSION}
              </div>
            </div>
          </aside>

          {/* Mobile Top Header */}
          <header className="md:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 pt-[env(safe-area-inset-top)]">
            <div className="px-3.5 py-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-xs tracking-tight shrink-0">
                  10K
                </div>
                <span className="text-sm font-bold text-slate-900 tracking-tight truncate">
                  10k Uhr
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {renderLanguageSwitcher()}
                <button
                  type="button"
                  onClick={() => setIsGuideModalOpen(true)}
                  aria-label={dict.guideBtn}
                  title={dict.guideBtn}
                  className="inline-flex items-center justify-center p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-colors shrink-0"
                >
                  <HelpCircle className="w-3.5 h-3.5" />
                </button>
                {renderDataMenu('down')}
              </div>
            </div>
          </header>

          {/* Main Content Wrapper */}
          <div className="md:pl-56 lg:pl-60 min-h-screen flex flex-col">
            <main className="max-w-5xl w-full mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-8 space-y-5 flex-1">
              {/* 1-Tap Colored Project Quick-Selector Strip */}
              <div className="flex flex-wrap items-center gap-2">
                {sortedProjects.map((p, idx) => {
                  const totalMins = Object.values(p.dailyRecords || {}).reduce(
                    (s, v) => s + (Number(v) || 0),
                    0
                  );
                  const isActive = activeProject?.id === p.id;
                  const isTimingThis = timerState.isRunning && timerState.projectId === p.id;
                  const accent = getProjectAccent(idx);

                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedProjectId(p.id)}
                      className={`relative overflow-hidden pl-3.5 pr-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 border whitespace-nowrap shrink-0 ${
                        isActive ? accent.activeCard : accent.idleCard
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-0 bottom-0 w-1 transition-opacity ${accent.stripe} ${
                          isActive ? 'opacity-100' : 'opacity-45'
                        }`}
                      />
                      {isTimingThis && (
                        <span
                          aria-hidden="true"
                          className="w-2 h-2 rounded-full bg-red-500 animate-pulse"
                        />
                      )}
                      <span>{p.name}</span>
                      <span
                        className={`font-mono text-xs font-bold tabular-nums ${
                          isActive ? accent.hoursText : 'text-slate-400'
                        }`}
                      >
                        {formatMinutesReadable(totalMins, dict)}
                      </span>
                      {p.isArchived && (
                        <span className="text-[11px] opacity-75">{dict.archivedTag}</span>
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => openEditModal('')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-600 transition-colors whitespace-nowrap shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5 text-slate-400" />
                  <span>{dict.editProjectsBtn}</span>
                </button>
              </div>

              {/* TAB 1: TODAY */}
              {activeNavTab === 'today' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
                  <div className="lg:col-span-7 space-y-3">
                    <LiveTimerBar
                      timerState={timerState}
                      selectedMode={selectedTimerMode}
                      pomodoroConfig={pomodoroConfig}
                      elapsedSeconds={elapsedSeconds}
                      countdownTargetMinutes={effectiveCountdownMinutes}
                      todayRemainingMins={todayRemainingMins}
                      todayPct={todayPct}
                      isCustomCountdown={customCountdownMinutes !== null}
                      runningProject={runningProject}
                      runningProjectColorClass={runningProjectColorClass}
                      timerNotice={timerNotice}
                      isFocusMode={isFocusMode}
                      dict={dict}
                      onSelectMode={setSelectedTimerMode}
                      onChangePomodoroConfig={handlePomodoroConfigChange}
                      onChangeCountdownMinutes={setCustomCountdownMinutes}
                      onToggleFocus={() => setIsFocusMode((prev) => !prev)}
                      onToggle={() => handleToggleTimer(effectiveCountdownMinutes)}
                      onDiscard={() => handleDiscardTimer(false)}
                    />

                    {/* Compact Daily Summary Line on Mobile */}
                    {activeProject && (
                      <p className="lg:hidden text-center text-xs text-slate-500 tabular-nums pt-0.5">
                        {dict.todaySummaryLine(
                          kpiStats.streaks.current,
                          formatMinutesReadable(kpiStats.avgAll, dict)
                        )}
                      </p>
                    )}
                  </div>

                  {/* Right Column: Merged Today Goal + Tip + Desktop Weekly Signal */}
                  <div className="lg:col-span-5 space-y-4">
                    {activeProject && (
                      <section className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 space-y-4">
                        <div className="flex items-center gap-3.5">
                          <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                            <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
                              <circle
                                cx="36"
                                cy="36"
                                r={todayRingRadius}
                                fill="none"
                                stroke="#e2e8f0"
                                strokeWidth="6"
                              />
                              <circle
                                cx="36"
                                cy="36"
                                r={todayRingRadius}
                                fill="none"
                                stroke="#10b981"
                                strokeWidth="6"
                                strokeLinecap="round"
                                strokeDasharray={todayRingCircumference}
                                strokeDashoffset={todayRingOffset}
                                className="transition-all duration-500"
                              />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-1">
                              <span className="font-mono text-xs font-bold text-slate-900 tabular-nums leading-tight">
                                {Math.round(todayPct)}%
                              </span>
                            </div>
                          </div>

                          <div className="space-y-0.5 min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                                {dict.todayGoalHeading}
                              </div>
                              <button
                                type="button"
                                onClick={() => setEditLogTargetDate(todayStr)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 px-2 py-0.5 rounded-md hover:bg-slate-100 transition-colors shrink-0"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>{dict.editLogBtn}</span>
                              </button>
                            </div>
                            <div className="text-base sm:text-lg font-bold text-slate-900">
                              {todayRemainingMins > 0
                                ? dict.todayGoalRemaining(
                                    formatMinutesReadable(todayRemainingMins, dict),
                                    dailyGoalStr
                                  )
                                : dict.todayGoalMet(dailyGoalStr)}
                            </div>
                            <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                              <CheckCircle2
                                className={`w-3.5 h-3.5 shrink-0 ${
                                  todayRemainingMins === 0 ? 'text-emerald-600' : 'text-slate-400'
                                }`}
                              />
                              <span>{dict.todayLogged(todayDoneHours, todayDoneMins)}</span>
                            </div>
                          </div>
                        </div>

                        {/* Compact Daily Tip inside Today Goal Card */}
                        <div className="rounded-xl bg-amber-50/70 border border-amber-200/80 px-3.5 py-2.5 flex items-start gap-2">
                          <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <div className="text-xs text-slate-700 leading-relaxed">
                            <span className="font-bold text-slate-900">
                              {todayRemainingMins === 0
                                ? dict.todayTipDoneTitle
                                : todayRemainingMins > 45
                                  ? dict.todayTipTwoTitle
                                  : dict.todayTipOneTitle}
                              :{' '}
                            </span>
                            <span>
                              {todayRemainingMins === 0
                                ? dict.todayTipDoneBody
                                : todayRemainingMins > 45
                                  ? dict.todayTipTwoBody(
                                      Math.floor(todayRemainingMins / 2),
                                      Math.ceil(todayRemainingMins / 2)
                                    )
                                  : dict.todayTipOneBody(todayRemainingMins)}
                            </span>
                          </div>
                        </div>
                      </section>
                    )}

                    {/* Weekly Signal Card (Desktop Right Column) */}
                    <section className="hidden lg:flex bg-white p-5 rounded-2xl border border-slate-200 flex-col justify-between gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="text-xs font-medium text-slate-500">
                            {dict.weeklySignalHeading}
                          </div>
                          <div className="text-sm font-bold text-slate-900 mt-0.5">
                            {!activeProject || kpiStats.trendDiffPct === null
                              ? dict.weeklySteady
                              : kpiStats.trendDiffPct > 0
                                ? dict.weeklyBetter
                                : kpiStats.trendDiffPct === 0
                                  ? dict.weeklySteady
                                  : dict.weeklySlower}
                          </div>
                        </div>
                        {kpiStats.trendDiffPct !== null && (
                          <div
                            className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              kpiStats.trendDiffPct >= 0
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-red-50 text-red-600'
                            }`}
                          >
                            {kpiStats.trendDiffPct >= 0 ? (
                              <TrendingUp className="w-4 h-4" />
                            ) : (
                              <TrendingDown className="w-4 h-4" />
                            )}
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-3 pt-1">
                        <div>
                          <div className="text-[11px] text-slate-500">{dict.weeklyLast7}</div>
                          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                            {activeProject ? formatMinutesReadable(kpiStats.sumLast7, dict) : '--'}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-500">{dict.weeklyPrev7}</div>
                          <div className="font-mono text-sm font-bold text-slate-900 tabular-nums mt-0.5">
                            {activeProject && kpiStats.hasPrev7
                              ? formatMinutesReadable(kpiStats.sumPrev7, dict)
                              : '--'}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] text-slate-500">{dict.weeklyChange}</div>
                          <div
                            className={`font-mono text-sm font-bold tabular-nums mt-0.5 ${
                              kpiStats.trendDiffPct === null
                                ? 'text-slate-400'
                                : kpiStats.trendDiffPct >= 0
                                  ? 'text-emerald-700'
                                  : 'text-red-700'
                            }`}
                          >
                            {activeProject && kpiStats.trendDiffPct !== null
                              ? `${kpiStats.trendDiffPct >= 0 ? '+' : ''}${kpiStats.trendDiffPct.toFixed(1)}%`
                              : '--'}
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>
                </div>
              )}

              {/* TAB 2: JOURNEY */}
              {activeNavTab === 'journey' && (
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-slate-900">{dict.journeyTitle}</h2>
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-7">
                      <MasterProgressBanner
                        project={activeProject}
                        fullTimeline={fullTimelineAllDays}
                        targetTotalMinutes={targetTotalMinutes}
                        dailyGoal={dailyGoal}
                        lang={lang}
                        dict={dict}
                        onShare={() => setIsShareModalOpen(true)}
                      />
                    </div>
                    <div className="lg:col-span-5">
                      <MilestonesSection
                        project={activeProject}
                        fullTimeline={fullTimelineAllDays}
                        targetTotalMinutes={targetTotalMinutes}
                        dict={dict}
                        onAddMilestone={handleAddMilestone}
                        onDeleteMilestone={handleDeleteMilestone}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: ANALYTICS */}
              {activeNavTab === 'analytics' && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-slate-900">{dict.analyticsTitle}</h2>
                    <div
                      className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex rounded-xl bg-slate-200/70 p-1 border border-slate-200 text-xs font-semibold"
                      role="group"
                      aria-label={dict.rangeLabel}
                    >
                      {(['7', '30', 'all'] as RangeFilter[]).map((key) => {
                        const active = rangeVal === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setRangeVal(key)}
                            className={`px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap text-center ${
                              active
                                ? 'bg-slate-900 text-white shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {dict.rangeOptions[key]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4 KPI Cards */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200">
                      <div className="text-[11px] sm:text-xs font-semibold text-slate-500">
                        {dict.kpi1Title}
                      </div>
                      <div className="mt-1.5 sm:mt-2 font-mono text-lg sm:text-2xl font-bold text-slate-900 tabular-nums">
                        {activeProject ? formatMinutesReadable(kpiStats.totalMins, dict) : '--'}
                      </div>
                      <div className="mt-1 text-[11px] sm:text-xs tabular-nums">
                        {!activeProject ? (
                          <span className="text-slate-500">--</span>
                        ) : kpiStats.prevRangeDiffPct !== null ? (
                          <span
                            className={`font-semibold ${
                              kpiStats.prevRangeDiffPct >= 0 ? 'text-emerald-700' : 'text-red-600'
                            }`}
                          >
                            {dict.kpi1CompareSub(
                              kpiStats.prevRangeDiffPct >= 0 ? '↑' : '↓',
                              `${Math.abs(Math.round(kpiStats.prevRangeDiffPct))}%`,
                              kpiStats.rangeDaysNum
                            )}
                          </span>
                        ) : (
                          <span className="text-slate-500">
                            {dict.kpiActiveDaysSub(kpiStats.activeCount, kpiStats.spanDays)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200">
                      <div className="text-[11px] sm:text-xs font-semibold text-slate-500">
                        {dict.kpi2Title}
                      </div>
                      <div className="mt-1.5 sm:mt-2 font-mono text-lg sm:text-2xl font-bold text-slate-900 tabular-nums">
                        {activeProject
                          ? dict.kpi2Val(formatMinutesReadable(kpiStats.avgAll, dict))
                          : '--'}
                      </div>
                      <div className="mt-1 text-[11px] sm:text-xs text-slate-500 tabular-nums">
                        {!activeProject
                          ? '--'
                          : kpiStats.activeCount === kpiStats.spanDays
                            ? dict.kpiActiveDaysSub(kpiStats.activeCount, kpiStats.spanDays)
                            : dict.kpi2ActiveAvgSub(formatMinutesReadable(kpiStats.avgActive, dict))}
                      </div>
                    </div>

                    <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200">
                      <div className="text-[11px] sm:text-xs font-semibold text-slate-500">
                        {dict.kpiStreakTitle}
                      </div>
                      <div className="mt-1.5 sm:mt-2 font-mono text-lg sm:text-2xl font-bold text-slate-900 tabular-nums">
                        {activeProject ? dict.kpiStreakVal(kpiStats.streaks.current) : '--'}
                      </div>
                      <div className="mt-1 text-[11px] sm:text-xs text-slate-500 tabular-nums">
                        {activeProject
                          ? kpiStats.streaks.current > 0 &&
                            kpiStats.streaks.current >= kpiStats.streaks.longest
                            ? dict.kpiStreakRecordSub
                            : dict.kpiStreakSub(kpiStats.streaks.longest)
                          : '--'}
                      </div>
                    </div>

                    <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-slate-200">
                      <div className="text-[11px] sm:text-xs font-semibold text-slate-500">
                        {dict.kpiRecordTitle}
                      </div>
                      <div className="mt-1.5 sm:mt-2 font-mono text-lg sm:text-2xl font-bold text-slate-900 tabular-nums">
                        {activeProject && kpiStats.bestDay
                          ? formatMinutesReadable(kpiStats.bestDay.minutes, dict)
                          : '--'}
                      </div>
                      <div className="mt-1 text-[11px] sm:text-xs text-slate-500 tabular-nums">
                        {activeProject
                          ? kpiStats.bestDay
                            ? formatShortReadableDate(kpiStats.bestDay.dateStr, lang)
                            : dict.noData
                          : '--'}
                      </div>
                    </div>
                  </div>

                  {/* Sub-tabs: Heatmap / Charts / Activity Log */}
                  <section className="space-y-4">
                    <div className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex rounded-xl bg-slate-200/70 p-1 border border-slate-200 text-xs sm:text-sm font-semibold">
                      {(
                        [
                          { id: 'heatmap', label: dict.viewTabs.heatmap },
                          { id: 'charts', label: dict.viewTabs.charts },
                          { id: 'records', label: dict.viewTabs.records },
                        ] as const
                      ).map((tab) => {
                        const active = activeViewTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveViewTab(tab.id)}
                            className={`px-2 sm:px-4 py-1.5 rounded-lg transition-colors whitespace-nowrap text-center ${
                              active
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {activeViewTab === 'heatmap' && (
                      <ActivityHeatmap
                        fullTimeline={fullTimelineAllDays}
                        filtered={filteredAllDays}
                        rangeVal={rangeVal}
                        dailyGoal={dailyGoal}
                        lang={lang}
                        dict={dict}
                      />
                    )}

                    {activeViewTab === 'charts' && (
                      <ChartsSection
                        filteredChart={filteredChart}
                        filteredAllDays={filteredAllDays}
                        dailyGoal={dailyGoal}
                        displayUnit="hours"
                        aggMode={aggMode}
                        onAggModeChange={setAggMode}
                        fillMissingDays={fillMissingDays}
                        onFillMissingChange={setFillMissingDays}
                        lang={lang}
                        dict={dict}
                      />
                    )}

                    {activeViewTab === 'records' && (
                      <RecordsTable
                        filtered={filteredAllDays}
                        dailyGoal={dailyGoal}
                        lang={lang}
                        dict={dict}
                        onEditDate={(ds) => setEditLogTargetDate(ds)}
                      />
                    )}
                  </section>
                </div>
              )}
            </main>

            <footer className="hidden md:block max-w-5xl w-full mx-auto px-8 py-5 text-center text-xs text-slate-400">
              {dict.footer}
            </footer>
          </div>

          {/* Mobile Bottom Navigation Bar */}
          <nav
            aria-label="Mobile Navigation"
            className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
          >
            <div className="grid grid-cols-3 gap-1.5 max-w-md mx-auto">
              {navItems.map(({ id, label, icon: Icon }) => {
                const active = activeNavTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveNavTab(id)}
                    className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-full text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}

      {/* Edit Projects Modal */}
      <EditProjectsModal
        isOpen={isEditModalOpen}
        projects={sortedProjects}
        initialNewName={editModalInitialName}
        dict={dict}
        onClose={() => setIsEditModalOpen(false)}
        onAddProject={handleAddProject}
        onUpdateProject={handleUpdateProject}
        onDeleteProject={handleDeleteProject}
      />

      {/* Sync Code Modal */}
      <SyncCodeModal
        isOpen={isSyncModalOpen}
        appData={appData}
        dict={dict}
        onClose={() => setIsSyncModalOpen(false)}
        onImportData={handleSyncImport}
      />

      {/* Share Result Modal */}
      <ShareCardModal
        isOpen={isShareModalOpen}
        project={activeProject}
        fullTimeline={fullTimelineAllDays}
        targetTotalMinutes={targetTotalMinutes}
        lang={lang}
        dict={dict}
        onClose={() => setIsShareModalOpen(false)}
        onNotify={(msg) => showToast(msg)}
      />

      {/* Edit Daily Log Modal */}
      <EditDailyLogModal
        isOpen={editLogTargetDate !== null}
        project={activeProject}
        initialDateStr={editLogTargetDate || todayStr}
        lang={lang}
        dict={dict}
        onClose={() => setEditLogTargetDate(null)}
        onSave={handleSaveDailyLog}
      />

      {/* User Guide Modal */}
      <UserGuideModal
        isOpen={isGuideModalOpen}
        lang={lang}
        dict={dict}
        onClose={() => setIsGuideModalOpen(false)}
      />
    </div>
  );
}
