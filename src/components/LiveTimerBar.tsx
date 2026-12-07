import { Play, Square, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Project, TimerState } from '../types/dashboard';
import { formatClock, getPendingMinutes } from '../utils/analytics';

interface LiveTimerBarProps {
  timerState: TimerState;
  elapsedSeconds: number;
  runningProject: Project | null;
  dict: TranslationDict;
  onToggle: () => void;
  onDiscard: () => void;
}

export function LiveTimerBar({
  timerState,
  elapsedSeconds,
  runningProject,
  dict,
  onToggle,
  onDiscard,
}: LiveTimerBarProps) {
  const isRunning = timerState.isRunning;
  const clockStr = isRunning ? formatClock(elapsedSeconds) : '00:00:00';
  const pendingMins = isRunning ? getPendingMinutes(elapsedSeconds) : 0;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-100">
      <div className="flex items-center gap-3.5 min-w-0">
        {isRunning && (
          <span
            aria-hidden="true"
            className="w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse shrink-0"
          />
        )}
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-600">{dict.timerLabel}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-semibold truncate max-w-[220px] ${
                isRunning ? 'text-red-700' : 'text-slate-900'
              }`}
            >
              {runningProject ? runningProject.name : '--'}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-3 mt-0.5">
            <span className="font-mono text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
              {clockStr}
            </span>
            <span className="text-xs text-slate-500">
              {!runningProject
                ? dict.noProjectHint
                : isRunning
                  ? dict.timerRunningHint(pendingMins)
                  : dict.timerReadyHint}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggle}
          disabled={!runningProject}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-lg font-semibold text-sm text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
            !runningProject
              ? 'bg-slate-300 cursor-not-allowed'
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
          <span>{isRunning ? dict.timerStop : dict.timerStart}</span>
        </button>

        {isRunning && (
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
  );
}
