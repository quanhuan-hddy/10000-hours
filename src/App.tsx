import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Pencil, RotateCcw, Upload } from 'lucide-react';
import { ActivityHeatmap } from './components/ActivityHeatmap';
import { ChartsSection } from './components/ChartsSection';
import { EditProjectsModal } from './components/EditProjectsModal';
import { LiveTimerBar } from './components/LiveTimerBar';
import { MasterProgressBanner } from './components/MasterProgressBanner';
import { RecordsTable } from './components/RecordsTable';
import {
  cloneSampleData,
  loadInitialData,
  loadInitialLanguage,
  loadTimerState,
  persistAppData,
  persistLanguage,
  persistTimerState,
  STORAGE_KEY,
} from './data/sampleData';
import { I18N } from './i18n/translations';
import type {
  AggMode,
  BackupData,
  DisplayUnit,
  Language,
  Project,
  RangeFilter,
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
  generateId,
  getPendingMinutes,
  getSortedProjects,
} from './utils/analytics';

export default function App() {
  const [appData, setAppData] = useState<BackupData>(() => loadInitialData());
  const [lang, setLang] = useState<Language>(() => loadInitialLanguage());
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [displayUnit, setDisplayUnit] = useState<DisplayUnit>('minutes');
  const [rangeVal, setRangeVal] = useState<RangeFilter>('all');
  const [aggMode, setAggMode] = useState<AggMode>('weekday');
  const [fillMissingDays, setFillMissingDays] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const [timerState, setTimerState] = useState<TimerState>(() => loadTimerState());
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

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

  // Keep html lang attribute synced
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Live timer ticking interval
  useEffect(() => {
    if (!timerState.isRunning) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerState.isRunning]);

  // Sync browser tab title with running timer or localized page title
  useEffect(() => {
    if (timerState.isRunning && runningProject) {
      document.title = `[${formatClock(elapsedSeconds)}] ${runningProject.name} — 10,000h`;
    } else {
      document.title = dict.pageTitle;
    }
  }, [timerState.isRunning, runningProject, elapsedSeconds, dict.pageTitle]);

  // Language handler
  const handleLangChange = (nextLang: Language) => {
    setLang(nextLang);
    persistLanguage(nextLang);
  };

  // Timer handlers
  const handleDiscardTimer = useCallback(
    (silent = false) => {
      const reset: TimerState = { isRunning: false, projectId: null, startTimeMs: 0 };
      setTimerState(reset);
      persistTimerState(reset);
      if (!silent) {
        showToast(dict.timerDiscardedToast);
      }
    },
    [dict.timerDiscardedToast, showToast]
  );

  const handleToggleTimer = () => {
    if (!timerState.isRunning) {
      if (!activeProject) return;
      const next: TimerState = {
        isRunning: true,
        projectId: activeProject.id,
        startTimeMs: Date.now(),
      };
      setNowMs(next.startTimeMs);
      setTimerState(next);
      persistTimerState(next);
    } else {
      const elapsed = Math.max(0, Math.floor((Date.now() - timerState.startTimeMs) / 1000));
      const targetProj = appData.projects.find((p) => p.id === timerState.projectId);
      const addedMins = getPendingMinutes(elapsed);

      const stopped: TimerState = { isRunning: false, projectId: null, startTimeMs: 0 };
      setTimerState(stopped);
      persistTimerState(stopped);

      if (targetProj && addedMins > 0) {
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
        showToast(dict.timerSavedToast(addedMins, targetProj.name, formatDisplayDate(todayStr, lang)));
      } else {
        showToast(dict.timerTooShortToast, true);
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

  const handleResetSample = () => {
    if (timerState.isRunning) {
      handleDiscardTimer(true);
    }
    localStorage.removeItem(STORAGE_KEY);
    setAppData(cloneSampleData());
    setSelectedProjectId(null);
    showToast(dict.toastReset);
  };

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
      trendDiffPct,
      pctActive,
      minDay,
    };
  }, [filteredAllDays, fullTimelineAllDays, dailyGoal]);

  const exportDateStr = appData.exportedAt
    ? new Date(appData.exportedAt).toLocaleString(dict.locale)
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-slate-900 text-white flex items-center justify-center font-mono font-bold text-sm tracking-tight shrink-0">
              10K
            </div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight whitespace-nowrap shrink-0">
              {dict.appTitle}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Language Switcher: VIE / ENG / DEU */}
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
                    className={`px-2.5 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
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

            {/* Unit Toggle */}
            <div
              className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs font-medium"
              role="group"
              aria-label="Display Unit"
            >
              <button
                type="button"
                onClick={() => setDisplayUnit('minutes')}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  displayUnit === 'minutes'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {dict.unitMin}
              </button>
              <button
                type="button"
                onClick={() => setDisplayUnit('hours')}
                className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  displayUnit === 'hours'
                    ? 'bg-white text-slate-900 font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {dict.unitHour}
              </button>
            </div>

            {/* Import JSON */}
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{dict.importBtn}</span>
            </button>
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

            {/* Export JSON */}
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{dict.exportBtn}</span>
            </button>

            {/* Sample Data */}
            <button
              type="button"
              onClick={handleResetSample}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{dict.resetBtn}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Metadata & Drag-Drop Strip */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div
          className={`rounded-xl border border-dashed px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs transition-colors ${
            isDraggingFile
              ? 'border-blue-600 bg-blue-50 text-blue-800'
              : 'border-slate-200 bg-white text-slate-500'
          }`}
        >
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {isDraggingFile ? (
              <span className="font-semibold text-blue-700">{dict.dropActiveText}</span>
            ) : (
              <>
                <span className="text-slate-600 font-medium">
                  {dict.updatedAt(exportDateStr, appData.projects.length)}
                </span>
                <span aria-hidden="true" className="text-slate-300">
                  ·
                </span>
                <span>
                  {dict.dropHintPrefix}{' '}
                  <strong className="font-semibold text-slate-700">{dict.dropHintStrong}</strong>{' '}
                  <code className="font-mono text-[11px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-700">
                    10000hours-backup-*.json
                  </code>{' '}
                  {dict.dropHintSuffix}
                </span>
              </>
            )}
          </div>

          {toast && (
            <span
              role="status"
              className={`font-semibold text-xs ${
                toast.isError ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {toast.text}
            </span>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 space-y-6">
        {/* Project Tabs, Edit Button, Timeframe Filter & Live Timer Bar */}
        <section className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {sortedProjects.map((p) => {
                const totalMins = Object.values(p.dailyRecords || {}).reduce(
                  (s, v) => s + (Number(v) || 0),
                  0
                );
                const isActive = activeProject?.id === p.id;
                const isTimingThis = timerState.isRunning && timerState.projectId === p.id;

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedProjectId(p.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center gap-2 border whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {isTimingThis && (
                      <span
                        aria-hidden="true"
                        className="w-2 h-2 rounded-full bg-red-500 animate-pulse"
                      />
                    )}
                    <span>{p.name}</span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isActive ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {(totalMins / 60).toFixed(1)}
                      {dict.unitHourShort}
                    </span>
                    {p.isArchived && (
                      <span className="text-[11px] opacity-75">{dict.archivedTag}</span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setIsEditModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0"
              >
                <Pencil className="w-3.5 h-3.5 text-slate-500" />
                <span>{dict.editProjectsBtn}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="range-select" className="text-xs font-medium text-slate-500 whitespace-nowrap">
                {dict.rangeLabel}
              </label>
              <select
                id="range-select"
                value={rangeVal}
                onChange={(e) => setRangeVal(e.target.value as RangeFilter)}
                className="text-xs sm:text-sm border border-slate-200 rounded-lg px-3 py-1.5 bg-slate-50 font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {(['all', '7', '14', '30', 'month'] as RangeFilter[]).map((key) => (
                  <option key={key} value={key}>
                    {dict.rangeOptions[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <LiveTimerBar
            timerState={timerState}
            elapsedSeconds={elapsedSeconds}
            runningProject={runningProject}
            dict={dict}
            onToggle={handleToggleTimer}
            onDiscard={() => handleDiscardTimer(false)}
          />
        </section>

        {/* 10,000 Hours Master Progress Banner */}
        <MasterProgressBanner
          project={activeProject}
          fullTimeline={fullTimelineAllDays}
          dailyGoal={dailyGoal}
          targetTotalMinutes={targetTotalMinutes}
          dict={dict}
        />

        {/* KPI Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">{dict.kpi1Title}</div>
            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {activeProject ? formatMinutesReadable(kpiStats.totalMins, dict) : '--'}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {activeProject
                ? dict.kpi1Sub(
                    kpiStats.totalMins.toLocaleString(dict.locale),
                    kpiStats.activeCount,
                    kpiStats.spanDays
                  )
                : '--'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">{dict.kpi2Title}</div>
            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {activeProject ? dict.kpi2Val(Math.round(kpiStats.avgAll)) : '--'}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {activeProject
                ? dict.kpi2Sub(
                    Math.round(kpiStats.avgActive),
                    (kpiStats.avgActive / 60).toFixed(1)
                  )
                : '--'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">{dict.kpi3Title}</div>
            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {activeProject
                ? dict.kpi3Val(kpiStats.metDays, kpiStats.spanDays, kpiStats.metRate.toFixed(0))
                : '--'}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {activeProject ? dict.kpi3Sub(kpiStats.nearDays) : '--'}
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-slate-200">
            <div className="text-xs font-semibold text-slate-500">{dict.kpi4Title}</div>
            <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
              {activeProject
                ? dict.kpi4Val(kpiStats.streaks.current, kpiStats.streaks.longest)
                : '--'}
            </div>
            <div className="mt-1.5 text-xs text-slate-500 tabular-nums">
              {activeProject
                ? kpiStats.bestDay
                  ? dict.kpi4Best(
                      formatMinutesReadable(kpiStats.bestDay.minutes, dict),
                      formatDisplayDate(kpiStats.bestDay.dateStr, lang)
                    )
                  : dict.noData
                : '--'}
            </div>
          </div>
        </section>

        {/* Trend Comparison Strip */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white px-5 py-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">{dict.trend1Label}</p>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {activeProject
                  ? dict.trend1Val(
                      formatMinutesReadable(kpiStats.sumLast7, dict),
                      Math.round(kpiStats.sumLast7 / kpiStats.last7Count)
                    )
                  : '--'}
              </p>
            </div>
            <span
              className={`font-mono text-xs font-semibold whitespace-nowrap tabular-nums ${
                kpiStats.trendDiffPct === null
                  ? 'text-slate-400'
                  : kpiStats.trendDiffPct >= 0
                    ? 'text-emerald-700'
                    : 'text-red-700'
              }`}
            >
              {activeProject
                ? kpiStats.trendDiffPct !== null
                  ? `${kpiStats.trendDiffPct >= 0 ? '+' : ''}${kpiStats.trendDiffPct.toFixed(1)}%`
                  : dict.trendNoCompare
                : '--'}
            </span>
          </div>

          <div className="bg-white px-5 py-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">{dict.trend2Label}</p>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {activeProject ? dict.trend2Val(kpiStats.pctActive.toFixed(1)) : '--'}
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
              {activeProject ? dict.trend2Sub(kpiStats.activeCount, kpiStats.spanDays) : '--'}
            </span>
          </div>

          <div className="bg-white px-5 py-4 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500">{dict.trend3Label}</p>
              <p className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 tabular-nums">
                {activeProject && kpiStats.minDay
                  ? formatMinutesReadable(kpiStats.minDay.minutes, dict)
                  : '--'}
              </p>
            </div>
            <span className="font-mono text-xs text-slate-500 whitespace-nowrap tabular-nums">
              {activeProject && kpiStats.minDay
                ? formatDisplayDate(kpiStats.minDay.dateStr, lang)
                : '--'}
            </span>
          </div>
        </section>

        {/* Charts */}
        <ChartsSection
          filteredChart={filteredChart}
          filteredAllDays={filteredAllDays}
          dailyGoal={dailyGoal}
          displayUnit={displayUnit}
          aggMode={aggMode}
          onAggModeChange={setAggMode}
          fillMissingDays={fillMissingDays}
          onFillMissingChange={setFillMissingDays}
          lang={lang}
          dict={dict}
        />

        {/* Calendar Heatmap */}
        <ActivityHeatmap
          fullTimeline={fullTimelineAllDays}
          dailyGoal={dailyGoal}
          lang={lang}
          dict={dict}
        />

        {/* Daily Activity Log Table */}
        <RecordsTable
          filtered={filteredAllDays}
          dailyGoal={dailyGoal}
          lang={lang}
          dict={dict}
        />
      </main>

      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-center text-xs text-slate-400">
        {dict.footer}
      </footer>

      {/* Edit Projects Modal */}
      <EditProjectsModal
        isOpen={isEditModalOpen}
        projects={sortedProjects}
        dict={dict}
        onClose={() => setIsEditModalOpen(false)}
        onAddProject={handleAddProject}
        onUpdateProject={handleUpdateProject}
        onDeleteProject={handleDeleteProject}
      />
    </div>
  );
}
