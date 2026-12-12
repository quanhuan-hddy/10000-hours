import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Coffee,
  Focus,
  Hourglass,
  Minimize2,
  Play,
  SlidersHorizontal,
  Square,
  Timer,
  X,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { PomodoroConfig, Project, TimerMode, TimerState, ToastMessage } from '../types/dashboard';
import { formatClock, formatMinutesReadable, getPendingMinutes } from '../utils/analytics';

const POMODORO_PRESETS: PomodoroConfig[] = [
  { workMinutes: 25, breakMinutes: 2 },
  { workMinutes: 45, breakMinutes: 5 },
  { workMinutes: 75, breakMinutes: 5 },
  { workMinutes: 75, breakMinutes: 0 },
];

interface LiveTimerBarProps {
  timerState: TimerState;
  selectedMode: TimerMode;
  pomodoroConfig: PomodoroConfig;
  elapsedSeconds: number;
  countdownTargetMinutes: number;
  todayRemainingMins: number;
  isCustomCountdown: boolean;
  runningProject: Project | null;
  runningProjectColorClass?: string;
  timerNotice: ToastMessage | null;
  isFocusMode: boolean;
  dict: TranslationDict;
  onSelectMode: (mode: TimerMode) => void;
  onChangePomodoroConfig: (config: PomodoroConfig) => void;
  onChangeCountdownMinutes: (mins: number | null) => void;
  onToggleFocus: () => void;
  onToggle: () => void;
  onDiscard: () => void;
}

export function LiveTimerBar({
  timerState,
  selectedMode,
  pomodoroConfig,
  elapsedSeconds,
  countdownTargetMinutes,
  todayRemainingMins,
  isCustomCountdown,
  runningProject,
  runningProjectColorClass,
  timerNotice,
  isFocusMode,
  dict,
  onSelectMode,
  onChangePomodoroConfig,
  onChangeCountdownMinutes,
  onToggleFocus,
  onToggle,
  onDiscard,
}: LiveTimerBarProps) {
  const [isFocusSettingsOpen, setIsFocusSettingsOpen] = useState(false);

  const isRunning = timerState.isRunning;
  const activeMode = isRunning ? timerState.mode : selectedMode;
  const isBreak = isRunning && activeMode === 'pomodoro' && timerState.pomodoroPhase === 'break';

  useEffect(() => {
    if (!isFocusMode || isRunning) {
      setIsFocusSettingsOpen(false);
    }
  }, [isFocusMode, isRunning]);

  const workMins =
    isRunning && activeMode === 'pomodoro' && !isBreak
      ? Math.max(1, Math.round(timerState.targetSeconds / 60))
      : pomodoroConfig.workMinutes;
  const breakMins =
    isRunning && activeMode === 'pomodoro' && timerState.pomodoroBreakSeconds !== undefined
      ? Math.round(timerState.pomodoroBreakSeconds / 60)
      : pomodoroConfig.breakMinutes;

  let displaySeconds = 0;
  let progressPct = 0;

  if (activeMode === 'countup') {
    displaySeconds = isRunning ? elapsedSeconds : 0;
  } else if (activeMode === 'countdown') {
    const totalTarget = isRunning ? timerState.targetSeconds : countdownTargetMinutes * 60;
    displaySeconds = isRunning ? Math.max(0, totalTarget - elapsedSeconds) : totalTarget;
    progressPct =
      isRunning && totalTarget > 0 ? Math.min(100, (elapsedSeconds / totalTarget) * 100) : 0;
  } else {
    const totalTarget = isRunning
      ? timerState.targetSeconds
      : pomodoroConfig.workMinutes * 60;
    displaySeconds = isRunning ? Math.max(0, totalTarget - elapsedSeconds) : totalTarget;
    progressPct =
      isRunning && totalTarget > 0 ? Math.min(100, (elapsedSeconds / totalTarget) * 100) : 0;
  }

  const clockStr = formatClock(displaySeconds);
  const pendingMins = isRunning && !isBreak ? getPendingMinutes(elapsedSeconds) : 0;

  let hintText = dict.timerReadyHint;
  if (!runningProject) {
    hintText = dict.noProjectHint;
  } else if (isRunning) {
    hintText = isBreak
      ? dict.timerPomodoroBreakHint(workMins, breakMins)
      : dict.timerRunningHint(pendingMins);
  } else if (activeMode === 'countdown') {
    hintText = isCustomCountdown
      ? dict.timerCountdownCustomReady(formatMinutesReadable(countdownTargetMinutes, dict))
      : dict.timerCountdownReady(countdownTargetMinutes);
  } else if (activeMode === 'pomodoro') {
    hintText = dict.timerPomodoroReady(pomodoroConfig.workMinutes, pomodoroConfig.breakMinutes);
  }

  const modeButtons: { id: TimerMode; label: string; icon: typeof Timer }[] = [
    { id: 'countdown', label: dict.timerModes.countdown, icon: Hourglass },
    { id: 'countup', label: dict.timerModes.countup, icon: Timer },
    {
      id: 'pomodoro',
      label: dict.timerModes.pomodoro(pomodoroConfig.workMinutes, pomodoroConfig.breakMinutes),
      icon: Coffee,
    },
  ];

  const renderDurationCustomizer = (dark: boolean) => {
    if (isRunning || activeMode === 'countup') return null;

    const containerClass = dark
      ? 'flex flex-wrap items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl bg-slate-950/80 border border-slate-800 text-xs'
      : 'flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs';
    const activePillClass = dark
      ? 'bg-emerald-600 text-white'
      : 'bg-slate-900 text-white';
    const idlePillClass = dark
      ? 'bg-slate-900 border border-slate-700 text-slate-300 hover:bg-slate-800'
      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100';
    const labelTextClass = dark ? 'text-slate-300' : 'text-slate-600';
    const inputClass = dark
      ? 'w-14 font-mono text-xs text-center border border-slate-700 rounded-md px-1.5 py-1 bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500'
      : 'w-14 font-mono text-xs text-center border border-slate-200 rounded-md px-1.5 py-1 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600';

    if (activeMode === 'countdown') {
      const cdHours = Math.floor(countdownTargetMinutes / 60);
      const cdMins = countdownTargetMinutes % 60;
      return (
        <div className={containerClass}>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onChangeCountdownMinutes(null)}
              className={`px-2.5 py-1 rounded-md font-semibold transition-colors whitespace-nowrap ${
                !isCustomCountdown ? activePillClass : idlePillClass
              }`}
            >
              {dict.timerCountdownGoalBtn}
            </button>
            {[15, 30, 60].map((delta) => (
              <button
                key={delta}
                type="button"
                onClick={() =>
                  onChangeCountdownMinutes(Math.min(1440, countdownTargetMinutes + delta))
                }
                className={`px-2.5 py-1 rounded-md font-mono font-semibold transition-colors whitespace-nowrap ${idlePillClass}`}
              >
                +{delta}
                {dict.unitMinShort}
              </button>
            ))}
          </div>

          <div className={`flex items-center gap-2 ${labelTextClass}`}>
            <label className="inline-flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={24}
                value={cdHours}
                onChange={(e) => {
                  const nextH = Math.max(0, Math.min(24, Math.round(Number(e.target.value) || 0)));
                  const nextTotal = Math.max(1, Math.min(1440, nextH * 60 + cdMins));
                  onChangeCountdownMinutes(nextTotal);
                }}
                className={inputClass}
              />
              <span className="text-[11px] text-slate-400">{dict.unitHourShort}</span>
            </label>

            <label className="inline-flex items-center gap-1">
              <input
                type="number"
                min={0}
                max={59}
                value={cdMins}
                onChange={(e) => {
                  const nextM = Math.max(0, Math.min(59, Math.round(Number(e.target.value) || 0)));
                  const nextTotal = Math.max(1, Math.min(1440, cdHours * 60 + nextM));
                  onChangeCountdownMinutes(nextTotal);
                }}
                className={inputClass}
              />
              <span className="text-[11px] text-slate-400">{dict.unitMinShort}</span>
            </label>
          </div>
        </div>
      );
    }

    return (
      <div className={containerClass}>
        <div className="flex flex-wrap items-center gap-1.5">
          {POMODORO_PRESETS.map((preset) => {
            const selected =
              pomodoroConfig.workMinutes === preset.workMinutes &&
              pomodoroConfig.breakMinutes === preset.breakMinutes;
            return (
              <button
                key={`${preset.workMinutes}-${preset.breakMinutes}`}
                type="button"
                onClick={() => onChangePomodoroConfig(preset)}
                className={`px-2.5 py-1 rounded-md font-mono font-semibold transition-colors whitespace-nowrap ${
                  selected ? activePillClass : idlePillClass
                }`}
              >
                {preset.workMinutes}+{preset.breakMinutes}
              </button>
            );
          })}
        </div>

        <div className={`flex flex-wrap items-center gap-2 ${labelTextClass}`}>
          <label className="inline-flex items-center gap-1.5">
            <span className="text-[11px] font-medium">{dict.timerPomodoroWorkLabel}:</span>
            <input
              type="number"
              min={1}
              max={240}
              value={pomodoroConfig.workMinutes}
              onChange={(e) => {
                const val = Math.max(1, Math.min(240, Math.round(Number(e.target.value) || 1)));
                onChangePomodoroConfig({ ...pomodoroConfig, workMinutes: val });
              }}
              className={inputClass}
            />
            <span className="text-[11px] text-slate-400">{dict.unitMinShort}</span>
          </label>

          <label className="inline-flex items-center gap-1.5">
            <span className="text-[11px] font-medium">{dict.timerPomodoroBreakLabel}:</span>
            <input
              type="number"
              min={0}
              max={60}
              value={pomodoroConfig.breakMinutes}
              onChange={(e) => {
                const val = Math.max(0, Math.min(60, Math.round(Number(e.target.value) || 0)));
                onChangePomodoroConfig({ ...pomodoroConfig, breakMinutes: val });
              }}
              className={inputClass}
            />
            <span className="text-[11px] text-slate-400">{dict.unitMinShort}</span>
          </label>
        </div>
      </div>
    );
  };

  if (isFocusMode) {
    const focusRemainingText =
      todayRemainingMins > 0
        ? dict.timerFocusRemainingLine(formatMinutesReadable(todayRemainingMins, dict))
        : dict.timerFocusGoalDoneLine;

    return (
      <section className="fixed inset-0 z-50 bg-[#0b1120] text-white flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8 overflow-y-auto">
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="text-[11px] uppercase tracking-[0.14em] text-slate-400 font-semibold">
              {dict.timerLabel}
            </div>
            <div className="text-base sm:text-lg font-bold text-white mt-0.5 truncate max-w-[200px] sm:max-w-xs">
              {runningProject ? runningProject.name : '--'}
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleFocus}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-400 hover:text-white transition-colors py-1.5 px-2.5 rounded-lg hover:bg-white/5 shrink-0"
          >
            <Minimize2 className="w-3.5 h-3.5" />
            <span>{dict.timerFocusExitFull}</span>
          </button>
        </div>

        {/* Center Hero */}
        <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-3 sm:gap-4">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-medium text-slate-400">
            {isRunning && activeMode === 'pomodoro' && (
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  isBreak
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-red-500/20 text-red-300 border border-red-500/30'
                }`}
              >
                {isBreak
                  ? dict.timerPomodoroBreakBadge(breakMins)
                  : dict.timerPomodoroWorkBadge(workMins)}
              </span>
            )}
            <span>{isRunning ? hintText : dict.timerFocusReadyPrompt}</span>
          </div>

          <div
            className={`font-mono font-bold tabular-nums tracking-tight leading-none text-6xl sm:text-8xl md:text-[108px] ${
              isBreak ? 'text-amber-300' : 'text-white'
            }`}
          >
            {clockStr}
          </div>

          {isRunning && activeMode !== 'countup' && (
            <div className="w-52 sm:w-72 h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isBreak ? 'bg-amber-400' : 'bg-emerald-500'
                }`}
                style={{ width: `${progressPct}%` }}
              />
            </div>
          )}

          <div className="text-xs sm:text-sm text-slate-500 space-y-1">
            <div>{focusRemainingText}</div>
            {!isRunning && (isCustomCountdown || activeMode !== 'countdown') && (
              <div className="text-slate-400">{hintText}</div>
            )}
          </div>

          {timerNotice && (
            <div
              role="status"
              className={`mt-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
                timerNotice.isError
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
                  : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{timerNotice.text}</span>
            </div>
          )}
        </div>

        {/* Bottom Controls + Collapsible Settings */}
        <div className="flex flex-col items-center gap-4 pb-2 sm:pb-4">
          {isFocusSettingsOpen && (
            <div className="w-full max-w-md rounded-2xl bg-slate-900/95 border border-slate-800 p-4 space-y-3.5 text-left shadow-2xl">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-300">
                  {dict.timerFocusSettingsBtn}
                </span>
                <button
                  type="button"
                  onClick={() => setIsFocusSettingsOpen(false)}
                  aria-label={dict.doneModalBtn}
                  className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div
                className="grid grid-cols-3 rounded-lg bg-slate-950 p-0.5 border border-slate-800 text-[11px] sm:text-xs font-semibold"
                role="group"
                aria-label={dict.timerLabel}
              >
                {modeButtons.map(({ id, label, icon: Icon }) => {
                  const active = activeMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={isRunning && !active}
                      onClick={() => onSelectMode(id)}
                      className={`inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md transition-colors min-w-0 ${
                        active
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : isRunning
                            ? 'text-slate-600 cursor-not-allowed'
                            : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3 h-3 shrink-0 hidden sm:inline-block" />
                      <span className="truncate">{label}</span>
                    </button>
                  );
                })}
              </div>

              {renderDurationCustomizer(true)}
            </div>
          )}

          <div className="flex items-center justify-center gap-3 w-full">
            <button
              type="button"
              onClick={onToggle}
              disabled={!runningProject}
              className={`min-w-[200px] sm:min-w-[230px] px-8 py-3.5 rounded-2xl font-bold text-sm sm:text-base text-white inline-flex items-center justify-center gap-2.5 transition-colors shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1120] ${
                !runningProject
                  ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                  : isBreak
                    ? 'bg-amber-600 hover:bg-amber-500 focus-visible:ring-amber-500'
                    : isRunning
                      ? 'bg-red-600 hover:bg-red-500 focus-visible:ring-red-500'
                      : 'bg-emerald-600 hover:bg-emerald-500 focus-visible:ring-emerald-500'
              }`}
            >
              {isRunning ? (
                <Square className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current" />
              )}
              <span>
                {isBreak
                  ? dict.timerStopBreak
                  : isRunning
                    ? dict.timerStop
                    : dict.timerFocusStartBtn}
              </span>
            </button>

            {isRunning && !isBreak && (
              <button
                type="button"
                onClick={onDiscard}
                className="px-4 py-3.5 rounded-2xl border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>{dict.timerDiscard}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFocusSettingsOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-slate-400 hover:text-slate-200 transition-colors py-1.5 px-3 rounded-lg hover:bg-white/5"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>{dict.timerFocusSettingsBtn}</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white px-4 py-4 sm:px-5 rounded-xl border border-slate-200 space-y-3.5">
      {/* Top Row: Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3">
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold min-w-0">
          <span>{dict.timerLabel}</span>
          <span aria-hidden="true">·</span>
          <span
            className={`truncate max-w-[160px] sm:max-w-[200px] font-bold ${
              isBreak
                ? 'text-amber-700'
                : runningProjectColorClass || (isRunning ? 'text-red-700' : 'text-slate-700')
            }`}
          >
            {runningProject ? runningProject.name : '--'}
          </span>
          {activeMode === 'pomodoro' && isRunning && (
            <span
              className={`ml-1 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-normal normal-case ${
                isBreak
                  ? 'bg-amber-100 text-amber-800 border border-amber-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}
            >
              {isBreak
                ? dict.timerPomodoroBreakBadge(breakMins)
                : dict.timerPomodoroWorkBadge(workMins)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <button
            type="button"
            onClick={onToggleFocus}
            aria-pressed={isFocusMode}
            title={dict.timerFocusBtn}
            className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
          >
            <Focus className="w-3.5 h-3.5 shrink-0" />
            <span>{dict.timerFocusBtn}</span>
          </button>

          <div
            className="flex-1 min-w-0 sm:flex-initial grid grid-cols-3 sm:inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-[11px] sm:text-xs font-semibold"
            role="group"
            aria-label={dict.timerLabel}
          >
            {modeButtons.map(({ id, label, icon: Icon }) => {
              const active = activeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  disabled={isRunning && !active}
                  onClick={() => onSelectMode(id)}
                  className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-md transition-colors min-w-0 ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : isRunning
                        ? 'text-slate-400 cursor-not-allowed'
                        : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 hidden xs:inline-block sm:inline-block" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Count Down / Pomodoro Custom Duration Bar */}
      {renderDurationCustomizer(false)}

      {/* Main Row: Clock + Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3.5 sm:gap-4">
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              isBreak
                ? 'bg-amber-50 border-amber-200 text-amber-600'
                : isRunning
                  ? 'bg-red-50 border-red-200 text-red-600'
                  : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            {isRunning ? (
              <span
                aria-hidden="true"
                className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                  isBreak ? 'bg-amber-500' : 'bg-red-600'
                }`}
              />
            ) : (
              <Clock className="w-4 h-4" />
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline sm:gap-3.5 min-w-0">
            <span
              className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums tracking-tight ${
                isBreak ? 'text-amber-700' : 'text-slate-900'
              }`}
            >
              {clockStr}
            </span>
            <span className="text-xs text-slate-500 leading-snug">{hintText}</span>
          </div>
        </div>

        <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto shrink-0">
          {timerNotice && (
            <div
              role="status"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                timerNotice.isError
                  ? 'bg-amber-50 border-amber-200 text-amber-800'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <CheckCircle2
                className={`w-3.5 h-3.5 shrink-0 ${
                  timerNotice.isError ? 'text-amber-600' : 'text-emerald-600'
                }`}
              />
              <span>{timerNotice.text}</span>
            </div>
          )}

          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onToggle}
              disabled={!runningProject}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                !runningProject
                  ? 'bg-slate-300 cursor-not-allowed'
                  : isBreak
                    ? 'bg-amber-600 hover:bg-amber-700 focus-visible:ring-amber-600'
                    : isRunning
                      ? 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-600'
                      : 'bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-600'
              }`}
            >
              {isRunning ? (
                <Square className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-current" />
              )}
              <span>
                {isBreak ? dict.timerStopBreak : isRunning ? dict.timerStop : dict.timerStart}
              </span>
            </button>

            {isRunning && !isBreak && (
              <button
                type="button"
                onClick={onDiscard}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <X className="w-3.5 h-3.5" />
                <span>{dict.timerDiscard}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Subtle progress bar for Countdown & Pomodoro while running */}
      {isRunning && activeMode !== 'countup' && (
        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isBreak ? 'bg-amber-500' : 'bg-emerald-500'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}
    </section>
  );
}
