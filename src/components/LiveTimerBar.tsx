import { CheckCircle2, Clock, Coffee, Hourglass, Play, Square, Timer, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { PomodoroConfig, Project, TimerMode, TimerState, ToastMessage } from '../types/dashboard';
import { formatClock, getPendingMinutes } from '../utils/analytics';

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
  runningProject: Project | null;
  runningProjectColorClass?: string;
  timerNotice: ToastMessage | null;
  dict: TranslationDict;
  onSelectMode: (mode: TimerMode) => void;
  onChangePomodoroConfig: (config: PomodoroConfig) => void;
  onToggle: () => void;
  onDiscard: () => void;
}

export function LiveTimerBar({
  timerState,
  selectedMode,
  pomodoroConfig,
  elapsedSeconds,
  countdownTargetMinutes,
  runningProject,
  runningProjectColorClass,
  timerNotice,
  dict,
  onSelectMode,
  onChangePomodoroConfig,
  onToggle,
  onDiscard,
}: LiveTimerBarProps) {
  const isRunning = timerState.isRunning;
  const activeMode = isRunning ? timerState.mode : selectedMode;
  const isBreak = isRunning && activeMode === 'pomodoro' && timerState.pomodoroPhase === 'break';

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
    hintText = dict.timerCountdownReady(countdownTargetMinutes);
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

        <div
          className="grid grid-cols-3 w-full sm:w-auto sm:inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-[11px] sm:text-xs font-semibold"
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

      {/* Pomodoro Presets & Custom Duration Row (only when Pomodoro is selected and idle) */}
      {activeMode === 'pomodoro' && !isRunning && (
        <div className="flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200/80 text-xs">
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
                    selected
                      ? 'bg-slate-900 text-white'
                      : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {preset.workMinutes}+{preset.breakMinutes}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-slate-600">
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
                className="w-14 font-mono text-xs text-center border border-slate-200 rounded-md px-1.5 py-1 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                className="w-14 font-mono text-xs text-center border border-slate-200 rounded-md px-1.5 py-1 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <span className="text-[11px] text-slate-400">{dict.unitMinShort}</span>
            </label>
          </div>
        </div>
      )}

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
