import { Flame, Share2 } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Project, TimelineDay } from '../types/dashboard';
import { computeStreaks } from '../utils/analytics';
import { resolveProjectMilestones } from './MilestonesSection';

interface MasterProgressBannerProps {
  project: Project | null;
  fullTimeline: TimelineDay[];
  targetTotalMinutes: number;
  dict: TranslationDict;
  onShare: () => void;
}

export function MasterProgressBanner({
  project,
  fullTimeline,
  targetTotalMinutes,
  dict,
  onShare,
}: MasterProgressBannerProps) {
  if (!project) {
    return (
      <section className="bg-slate-900 rounded-xl p-6 text-white border border-slate-800">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-white">{dict.noProjectTitle}</h2>
          <p className="text-sm text-slate-300">{dict.noProjectHint}</p>
        </div>
      </section>
    );
  }

  const totalMins = fullTimeline.reduce((s, d) => s + d.minutes, 0);
  const totalHours = totalMins / 60;
  const targetHours = targetTotalMinutes / 60;
  const pct = targetTotalMinutes > 0 ? Math.min(100, (totalMins / targetTotalMinutes) * 100) : 0;
  const streaks = computeStreaks(fullTimeline);

  const startDateStr =
    fullTimeline.length > 0
      ? fullTimeline[0].date.toLocaleDateString(dict.locale)
      : project.createdAt
        ? new Date(project.createdAt).toLocaleDateString(dict.locale)
        : '--';
  const remHours = Math.max(0, targetHours - totalHours);
  const milestones = resolveProjectMilestones(project, dict);
  const nextMilestone = milestones.find((m) => totalHours < m.targetHours) ?? null;

  const recentSlice = fullTimeline.slice(-30);
  const recentAvgMins = recentSlice.length
    ? recentSlice.reduce((s, d) => s + d.minutes, 0) / recentSlice.length
    : 0;

  let forecastLine = dict.forecastNoData;
  if (remHours === 0) {
    forecastLine = dict.forecastDone;
  } else if (recentAvgMins > 0 && fullTimeline.length > 0) {
    const daysNeeded = Math.ceil((targetTotalMinutes - totalMins) / recentAvgMins);
    const lastDate = fullTimeline[fullTimeline.length - 1].date;
    const estDate = new Date(lastDate);
    estDate.setDate(estDate.getDate() + daysNeeded);
    const targetShortLabel =
      targetHours === 10000 ? '10k' : targetHours.toLocaleString(dict.locale);
    forecastLine = dict.bannerForecastShort(
      targetShortLabel,
      estDate.toLocaleDateString(dict.locale)
    );
  }

  // SVG progress ring geometry
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const visualPct = totalMins > 0 ? Math.max(pct, 1.5) : 0;
  const dashOffset = circumference - (visualPct / 100) * circumference;

  return (
    <section className="bg-slate-900 rounded-xl p-5 sm:p-6 text-white border border-slate-800">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 lg:gap-6">
        {/* Left: Progress Ring + Status */}
        <div className="flex items-center gap-4 sm:gap-5 min-w-0">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.12)"
                strokeWidth="7"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="#10b981"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span className="font-mono text-base font-bold text-white tabular-nums leading-tight">
                {pct.toFixed(1)}%
              </span>
              <span className="text-[10px] text-slate-300 leading-tight mt-0.5 truncate max-w-[68px]">
                {dict.bannerCompleted}
              </span>
            </div>
          </div>

          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                {remHours === 0 ? dict.forecastDone : dict.bannerOnTrack}
              </h2>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                {project.name}
              </span>
              <button
                type="button"
                onClick={onShare}
                className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <Share2 className="w-3 h-3" />
                <span>{dict.shareBtn}</span>
              </button>
            </div>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">{forecastLine}</p>
          </div>
        </div>

        {/* Right: 2x2 Key Milestones */}
        <div className="grid grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-3 shrink-0 border-t border-slate-800 pt-4 lg:border-t-0 lg:pt-0 lg:border-l lg:pl-8">
          <div>
            <div className="text-[11px] text-slate-400">{dict.bannerNextMilestoneLabel}</div>
            <div
              className="text-sm sm:text-base font-bold text-emerald-300 mt-0.5 truncate max-w-[200px]"
              title={nextMilestone ? nextMilestone.title : dict.forecastDone}
            >
              {nextMilestone ? nextMilestone.title : dict.forecastDone}
            </div>
            {nextMilestone && (
              <div className="text-[11px] font-mono text-slate-300 tabular-nums">
                {dict.bannerNextMilestoneSub(
                  nextMilestone.targetHours.toLocaleString(dict.locale),
                  Math.max(0, nextMilestone.targetHours - totalHours).toLocaleString(dict.locale, {
                    minimumFractionDigits: 1,
                    maximumFractionDigits: 1,
                  })
                )}
              </div>
            )}
          </div>

          <div>
            <div className="text-[11px] text-slate-400">{dict.bannerTotalGoalLabel}</div>
            <div className="font-mono text-base sm:text-lg font-bold text-white tabular-nums mt-0.5">
              {targetHours.toLocaleString(dict.locale)}{' '}
              <span className="font-sans text-xs font-medium text-slate-300">
                {dict.unitHourWord}
              </span>
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400">{dict.bannerStartDateLabel}</div>
            <div className="font-mono text-sm font-semibold text-slate-200 tabular-nums mt-0.5">
              {startDateStr}
            </div>
          </div>

          <div>
            <div className="text-[11px] text-slate-400">{dict.bannerCurrentStreakLabel}</div>
            <div className="inline-flex items-center gap-1 font-mono text-sm font-semibold text-amber-300 tabular-nums mt-0.5">
              <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>
                {streaks.current} {dict.bannerDaysUnit}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
