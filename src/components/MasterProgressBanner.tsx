import { Flame, Share2 } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Project, TimelineDay } from '../types/dashboard';
import { computeStreaks } from '../utils/analytics';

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
      <section className="bg-slate-900 rounded-2xl p-6 text-white border border-slate-800">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight text-white">{dict.noProjectTitle}</h2>
          <p className="text-sm text-slate-300">{dict.noProjectHint}</p>
        </div>
      </section>
    );
  }

  const totalMins = fullTimeline.reduce((s, d) => s + d.minutes, 0);
  const totalHours = totalMins / 60;
  const targetHours = targetTotalMinutes > 0 ? targetTotalMinutes / 60 : 10000;
  const pct = targetTotalMinutes > 0 ? Math.min(100, (totalMins / targetTotalMinutes) * 100) : 0;
  const streaks = computeStreaks(fullTimeline);

  const startDateStr =
    fullTimeline.length > 0
      ? fullTimeline[0].date.toLocaleDateString(dict.locale)
      : project.createdAt
        ? new Date(project.createdAt).toLocaleDateString(dict.locale)
        : '--';
  const remHours = Math.max(0, targetHours - totalHours);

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

  const unitPerCell = targetHours / 100;
  const unitPerCellStr = Number.isInteger(unitPerCell)
    ? unitPerCell.toLocaleString(dict.locale)
    : unitPerCell.toLocaleString(dict.locale, { maximumFractionDigits: 1 });

  const filledCells = Math.floor(pct);

  return (
    <section className="bg-slate-900 rounded-2xl p-5 sm:p-6 text-white border border-slate-800 space-y-4">
      {/* Top Row: Giant Hours + Share Button */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-white tabular-nums">
            {totalHours.toLocaleString(dict.locale, {
              minimumFractionDigits: 1,
              maximumFractionDigits: 1,
            })}
            <span className="text-2xl sm:text-3xl text-slate-300 font-semibold ml-1">
              {dict.unitHourShort}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 mt-1.5 leading-relaxed">
            <span className="font-semibold text-emerald-300">
              {dict.journeyPctSummary(pct.toFixed(1), targetHours.toLocaleString(dict.locale))}
            </span>
            <span aria-hidden="true" className="mx-1.5 text-slate-500">
              ·
            </span>
            <span>{forecastLine}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors shrink-0"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>{dict.shareBtn}</span>
        </button>
      </div>

      {/* 100-Cell Journey Grid (20 columns x 5 rows) */}
      <div
        className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1 sm:gap-1.5 pt-1"
        aria-label={dict.journeyPctSummary(pct.toFixed(1), targetHours.toLocaleString(dict.locale))}
      >
        {Array.from({ length: 100 }, (_, i) => {
          const isFilled = i < filledCells;
          const isCurrent = i === filledCells && totalMins > 0 && pct < 100;
          return (
            <div
              key={i}
              className={`aspect-square rounded-[3px] sm:rounded-xs transition-colors ${
                isFilled
                  ? 'bg-emerald-500'
                  : isCurrent
                    ? 'bg-emerald-400/50 ring-1 ring-emerald-400'
                    : 'bg-slate-800'
              }`}
            />
          );
        })}
      </div>

      {/* Footer Caption */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 pt-1">
        <span>{dict.journeyGridCaption(unitPerCellStr, startDateStr)}</span>
        <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-300 tabular-nums">
          <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>
            {streaks.current} {dict.bannerDaysUnit}
          </span>
        </span>
      </div>
    </section>
  );
}
