import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Coffee,
  Heart,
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
  todayPct: number;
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
  todayPct,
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
  const [showInlineTimer, setShowInlineTimer] = useState(false);
  const [isHeroSettingsOpen, setIsHeroSettingsOpen] = useState(false);

  const isRunning = timerState.isRunning;
  const activeMode = isRunning ? timerState.mode : selectedMode;
  const isBreak = isRunning && activeMode === 'pomodoro' && timerState.pomodoroPhase === 'break';

  useEffect(() => {
    if (!isFocusMode || isRunning) {
      setIsFocusSettingsOpen(false);
    }
  }, [isFocusMode, isRunning]);

  useEffect(() => {
    if (isFocusMode || isRunning || activeMode === 'countup') {
      setIsHeroSettingsOpen(false);
    }
  }, [isFocusMode, isRunning, activeMode]);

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
  const heroClockStr =
    displaySeconds >= 3600
      ? clockStr
      : `${String(Math.floor(displaySeconds / 60)).padStart(2, '0')}:${String(
          displaySeconds % 60
        ).padStart(2, '0')}`;
  const heroRemainingText =
    todayRemainingMins > 0
      ? dict.timerFocusHeroRemaining(formatMinutesReadable(todayRemainingMins, dict))
      : dict.timerFocusGoalDoneLine;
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
      : 'flex flex-wrap items-center justify-between gap-2.5 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs';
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
    const focusBottomText = !isRunning
      ? focusRemainingText
      : isBreak
        ? dict.timerFocusBreakSavedNote(workMins)
        : pendingMins > 0
          ? dict.timerFocusSaveOnStop(pendingMins)
          : dict.timerFocusMinSaveHint;

    const dialRadius = 112;
    const dialCircumference = 2 * Math.PI * dialRadius;
    const dialPct = !isRunning
      ? 0
      : activeMode === 'countup'
        ? ((elapsedSeconds % 60) / 60) * 100
        : progressPct;
    const dialOffset = dialCircumference - (dialPct / 100) * dialCircumference;
    const dialAngle = (dialPct / 100) * 2 * Math.PI - Math.PI / 2;
    const tipX = 130 + dialRadius * Math.cos(dialAngle);
    const tipY = 130 + dialRadius * Math.sin(dialAngle);

    return (
      <section className="fixed inset-0 z-50 bg-[#0b1120] text-white flex flex-col justify-between px-6 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10 sm:py-8 overflow-y-auto">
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

        {/* Center Hero with Circular Dial Ring */}
        <div className="flex-1 flex flex-col items-center justify-center text-center py-6 gap-4">
          <div className="relative w-64 h-64 sm:w-80 sm:h-80 flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 260 260" aria-hidden="true">
              {/* Outer dotted dial track */}
              <circle
                cx="130"
                cy="130"
                r={dialRadius}
                fill="none"
                stroke="rgba(148,163,184,0.22)"
                strokeWidth="3"
                strokeDasharray="2 7"
              />
              {/* Active progress arc */}
              {isRunning && (
                <circle
                  cx="130"
                  cy="130"
                  r={dialRadius}
                  fill="none"
                  stroke={isBreak ? '#fbbf24' : '#10b981'}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={dialCircumference}
                  strokeDashoffset={dialOffset}
                  transform="rotate(-90 130 130)"
                  className="transition-all duration-500"
                />
              )}
              {/* Indicator dot at arc tip */}
              {isRunning && (
                <circle
                  cx={tipX}
                  cy={tipY}
                  r="5.5"
                  fill="#ffffff"
                  stroke={isBreak ? '#fbbf24' : '#10b981'}
                  strokeWidth="2.5"
                />
              )}
            </svg>

            {/* Centered Clock & Prompt inside Dial */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
              <div className="flex flex-wrap items-center justify-center gap-1.5 text-[11px] sm:text-xs font-medium text-slate-400">
                {!isRunning ? (
                  <span className="leading-snug max-w-[190px] sm:max-w-[230px]">
                    {dict.timerFocusReadyPrompt}
                  </span>
                ) : activeMode === 'pomodoro' ? (
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isBreak
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-red-500/20 text-red-300 border border-red-500/30'
                    }`}
                  >
                    {isBreak
                      ? dict.timerPomodoroBreakBadge(breakMins)
                      : dict.timerPomodoroWorkBadge(workMins)}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-emerald-400 motion-safe:animate-pulse shrink-0"
                      aria-hidden="true"
                    />
                    <span>{dict.timerFocusRunningStatus}</span>
                  </span>
                )}
              </div>

              <div
                className={`font-mono font-bold tabular-nums tracking-tight leading-none text-4xl sm:text-5xl mt-2 ${
                  isBreak ? 'text-amber-300' : 'text-white'
                }`}
              >
                {clockStr}
              </div>

              <div className="text-[11px] sm:text-xs text-slate-400 mt-2.5 max-w-[200px] sm:max-w-[240px] leading-snug">
                {focusBottomText}
              </div>
            </div>
          </div>

          {!isRunning && (isCustomCountdown || activeMode !== 'countdown') && (
            <div className="text-xs text-slate-400 max-w-xs">{hintText}</div>
          )}

          {timerNotice && (
            <div
              role="status"
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold border ${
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
              className={`min-w-[200px] sm:min-w-[230px] px-8 py-3.5 rounded-full font-bold text-sm sm:text-base text-white inline-flex items-center justify-center gap-2.5 transition-colors shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b1120] ${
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
                className="px-4 py-3.5 rounded-full border border-slate-700 bg-slate-900/80 hover:bg-slate-800 text-slate-300 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>{dict.timerDiscard}</span>
              </button>
            )}
          </div>

          <p className="hidden md:block text-[11px] text-slate-500">
            {dict.timerFocusSpaceHint}
          </p>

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

  if (!showInlineTimer && !isRunning) {
    const heroRingRadius = 103;
    const heroRingCircumference = 2 * Math.PI * heroRingRadius;
    const heroVisualPct = todayPct > 0 ? Math.max(Math.min(100, todayPct), 3) : 0;
    const heroRingOffset =
      heroRingCircumference - (heroVisualPct / 100) * heroRingCircumference;

    return (
      <section className="bg-white px-4 py-6 sm:px-6 sm:py-8 rounded-2xl border border-slate-200 flex flex-col items-center text-center gap-5">
        {/* Top Compact Mode Selector + Optional Customizer Toggle */}
        <div className="flex items-center justify-center gap-2 w-full">
          <div
            className="flex-1 min-w-0 sm:flex-initial grid grid-cols-3 sm:inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80 text-[11px] sm:text-xs font-semibold"
            role="group"
            aria-label={dict.timerLabel}
          >
            {modeButtons.map(({ id, label, icon: Icon }) => {
              const active = activeMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectMode(id)}
                  className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-lg transition-colors min-w-0 ${
                    active
                      ? 'bg-slate-900 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 hidden sm:inline-block" />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </div>

          {activeMode !== 'countup' && (
            <button
              type="button"
              onClick={() => setIsHeroSettingsOpen((prev) => !prev)}
              aria-expanded={isHeroSettingsOpen}
              aria-label={dict.timerFocusSettingsBtn}
              title={dict.timerFocusSettingsBtn}
              className={`inline-flex items-center justify-center p-2 rounded-xl border text-xs font-semibold transition-colors shrink-0 ${
                isHeroSettingsOpen || isCustomCountdown
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {isHeroSettingsOpen && activeMode !== 'countup' && (
          <div className="w-full max-w-md text-left">{renderDurationCustomizer(false)}</div>
        )}

        {/* Centerpiece Circular Focus Hero Button */}
        <button
          type="button"
          onClick={onToggleFocus}
          disabled={!runningProject}
          aria-label={dict.timerFocusBtn}
          className="group relative w-52 h-52 sm:w-60 sm:h-60 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_18px_40px_-14px_rgba(11,17,32,0.45)]"
        >
          <svg className="w-full h-full" viewBox="0 0 220 220" aria-hidden="true">
            <circle cx="110" cy="110" r="102" fill="#0b1120" />
            <circle
              cx="110"
              cy="110"
              r={heroRingRadius}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="7"
            />
            {heroVisualPct > 0 && (
              <circle
                cx="110"
                cy="110"
                r={heroRingRadius}
                fill="none"
                stroke="#10b981"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={heroRingCircumference}
                strokeDashoffset={heroRingOffset}
                transform="rotate(-90 110 110)"
                className="transition-all duration-500"
              />
            )}
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center px-6">
            <span className="text-3xl sm:text-4xl font-bold tracking-tight text-white group-hover:text-emerald-50 transition-colors">
              {dict.timerFocusBtn}
            </span>
            <span className="font-mono text-base sm:text-lg font-semibold text-emerald-400 tabular-nums mt-1.5">
              {heroClockStr}
            </span>
          </div>
        </button>

        {/* Below Circle Status, Shortcut Hint, Notice & Inline Link */}
        <p className="text-xs sm:text-sm font-semibold text-slate-800">{heroRemainingText}</p>

        <p className="hidden md:block text-[11px] text-slate-400 -mt-3">
          {dict.timerFocusShortcutHint}
        </p>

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

        <button
          type="button"
          onClick={() => setShowInlineTimer(true)}
          className="text-xs font-medium text-slate-500 hover:text-slate-900 underline underline-offset-4 decoration-slate-300 hover:decoration-slate-600 transition-colors"
        >
          {dict.timerInlineModeLink}
        </button>
      </section>
    );
  }

  return (
    <section className="bg-white px-4 py-5 sm:px-6 sm:py-6 rounded-2xl border border-slate-200 space-y-4">
      {/* Row 1: Label · Project Name + Focus Button */}
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 text-[11px] uppercase tracking-wider text-slate-500 font-semibold min-w-0">
          <span className="whitespace-nowrap shrink-0">{dict.timerLabel}</span>
          <span aria-hidden="true" className="shrink-0">
            ·
          </span>
          <span
            className={`truncate font-bold ${
              isBreak
                ? 'text-amber-700'
                : runningProjectColorClass || (isRunning ? 'text-red-700' : 'text-slate-700')
            }`}
          >
            {runningProject ? runningProject.name : '--'}
          </span>
          {activeMode === 'pomodoro' && isRunning && (
            <span
              className={`ml-1 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold tracking-normal normal-case shrink-0 ${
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

        <button
          type="button"
          onClick={onToggleFocus}
          aria-pressed={isFocusMode}
          title={dict.timerFocusBtn}
          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg border text-[11px] sm:text-xs font-semibold transition-colors whitespace-nowrap shrink-0 bg-slate-900 text-white border-slate-900 hover:bg-slate-800"
        >
          <Heart className="w-3.5 h-3.5 shrink-0" />
          <span>{dict.timerFocusBtn}</span>
        </button>
      </div>

      {/* Row 2: Full-width 3-Mode Switcher (prevents overflow on mobile & desktop split column) */}
      <div
        className="grid grid-cols-3 w-full rounded-xl bg-slate-100 p-1 border border-slate-200/80 text-[11px] sm:text-xs font-semibold"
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
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 px-1.5 sm:px-3 py-1.5 rounded-lg transition-colors min-w-0 ${
                active
                  ? 'bg-slate-900 text-white shadow-xs'
                  : isRunning
                    ? 'text-slate-400 cursor-not-allowed'
                    : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 hidden sm:inline-block" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {/* Count Down / Pomodoro Custom Duration Bar */}
      {renderDurationCustomizer(false)}

      {/* Hero Clock + Controls (Bộ 2 clean centered-on-mobile layout) */}
      <div className="flex flex-col items-center text-center py-2 sm:py-3 space-y-3">
        <div
          className={`font-mono text-4xl sm:text-5xl font-bold tabular-nums tracking-tight ${
            isBreak ? 'text-amber-700' : 'text-slate-900'
          }`}
        >
          {clockStr}
        </div>
        <p className="text-xs text-slate-500 leading-snug max-w-md">{hintText}</p>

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

        <div className="flex items-center justify-center gap-2.5 w-full sm:w-auto pt-1">
          <button
            type="button"
            onClick={onToggle}
            disabled={!runningProject}
            className={`flex-1 sm:flex-initial sm:min-w-[210px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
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
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
            >
              <X className="w-3.5 h-3.5" />
              <span>{dict.timerDiscard}</span>
            </button>
          )}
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

      {!isRunning && (
        <div className="flex justify-center pt-1">
          <button
            type="button"
            onClick={() => setShowInlineTimer(false)}
            className="text-xs font-medium text-slate-400 hover:text-slate-700 underline underline-offset-4 transition-colors"
          >
            {dict.timerBackToFocusCardLink}
          </button>
        </div>
      )}
    </section>
  );
}
