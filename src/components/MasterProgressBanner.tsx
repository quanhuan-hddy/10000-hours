import { useEffect, useMemo, useState } from 'react';
import { Flame, Share2 } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Language, Project, TimelineDay } from '../types/dashboard';
import {
  computeStreaks,
  formatDateStr,
  formatDisplayDate,
  formatMinutesReadable,
} from '../utils/analytics';

interface MasterProgressBannerProps {
  project: Project | null;
  fullTimeline: TimelineDay[];
  targetTotalMinutes: number;
  dailyGoal: number;
  lang: Language;
  dict: TranslationDict;
  onShare: () => void;
}

interface DayCell {
  ds: string;
  mins: number | null;
  isFuture: boolean;
  isToday: boolean;
}

export function MasterProgressBanner({
  project,
  fullTimeline,
  targetTotalMinutes,
  dailyGoal,
  lang,
  dict,
  onShare,
}: MasterProgressBannerProps) {
  const [hoveredInfo, setHoveredInfo] = useState<string | null>(null);
  const [selectedDs, setSelectedDs] = useState<string | null>(null);
  const [selectedInfo, setSelectedInfo] = useState<string | null>(null);

  useEffect(() => {
    setHoveredInfo(null);
    setSelectedDs(null);
    setSelectedInfo(null);
  }, [project?.id]);

  const { cells, isRolling100 } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = formatDateStr(today);
    const recordMap = new Map(fullTimeline.map((d) => [d.dateStr, d.minutes]));

    let endDate = new Date(today);
    if (fullTimeline.length > 0) {
      const lastTimelineDate = new Date(fullTimeline[fullTimeline.length - 1].date);
      lastTimelineDate.setHours(0, 0, 0, 0);
      if (lastTimelineDate.getTime() > endDate.getTime()) {
        endDate = lastTimelineDate;
      }
    }

    let anchorStart = new Date(today);
    let rolling = false;
    if (fullTimeline.length > 0) {
      const firstDate = new Date(fullTimeline[0].date);
      firstDate.setHours(0, 0, 0, 0);
      const spanDays = Math.round((endDate.getTime() - firstDate.getTime()) / 86400000) + 1;
      if (spanDays <= 100) {
        anchorStart = firstDate;
        rolling = false;
      } else {
        anchorStart = new Date(endDate);
        anchorStart.setDate(anchorStart.getDate() - 99);
        rolling = true;
      }
    }

    const result: DayCell[] = [];
    const cur = new Date(anchorStart);
    for (let i = 0; i < 100; i++) {
      const ds = formatDateStr(cur);
      const isFuture = cur.getTime() > endDate.getTime();
      const isToday = ds === todayStr;
      const mins = isFuture ? null : (recordMap.get(ds) ?? 0);
      result.push({ ds, mins, isFuture, isToday });
      cur.setDate(cur.getDate() + 1);
    }

    return { cells: result, isRolling100: rolling };
  }, [fullTimeline]);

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
  const roundedTotalMins = Math.round(totalMins);
  const wholeHours = Math.floor(roundedTotalMins / 60);
  const remMins = roundedTotalMins % 60;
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

  const activeInfo = hoveredInfo || selectedInfo;

  return (
    <section className="bg-slate-900 rounded-2xl p-5 sm:p-6 text-white border border-slate-800 space-y-4">
      {/* Top Row: Giant Hours + Share Button */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-4xl sm:text-5xl font-bold tracking-tight text-white tabular-nums">
            {wholeHours.toLocaleString(dict.locale)}
            <span className="text-2xl sm:text-3xl text-slate-300 font-semibold ml-0.5">
              {dict.unitHourShort}
            </span>
            {remMins > 0 && (
              <>
                {' '}
                {remMins}
                <span className="text-2xl sm:text-3xl text-slate-300 font-semibold ml-0.5">
                  {dict.unitMinShort}
                </span>
              </>
            )}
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

      {/* 100-Day Focus & Streak Heatmap Grid (20 columns x 5 rows) */}
      <div
        className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1 sm:gap-1.5 pt-1"
        onMouseLeave={() => setHoveredInfo(null)}
        aria-label={dict.journeyGridCaption(startDateStr, isRolling100)}
      >
        {cells.map((cell) => {
          if (cell.isFuture || cell.mins === null) {
            return (
              <div
                key={cell.ds}
                className="aspect-square rounded-[3px] sm:rounded-xs bg-slate-800/40"
              />
            );
          }

          const ratio = dailyGoal > 0 ? cell.mins / dailyGoal : 0;
          let colorClass = 'bg-slate-800';
          if (cell.mins > 0 && ratio < 0.4) colorClass = 'bg-emerald-900';
          else if (ratio >= 0.4 && ratio < 0.75) colorClass = 'bg-emerald-700';
          else if (ratio >= 0.75 && ratio < 1.0) colorClass = 'bg-emerald-500';
          else if (ratio >= 1.0) colorClass = 'bg-emerald-300';

          const tooltip = dict.heatmapTooltip(
            formatDisplayDate(cell.ds, lang),
            formatMinutesReadable(cell.mins, dict),
            Math.round(ratio * 100)
          );
          const isSelected = selectedDs === cell.ds;

          return (
            <button
              key={cell.ds}
              type="button"
              title={tooltip}
              aria-label={tooltip}
              onMouseEnter={() => setHoveredInfo(tooltip)}
              onClick={() => {
                if (isSelected) {
                  setSelectedDs(null);
                  setSelectedInfo(null);
                } else {
                  setSelectedDs(cell.ds);
                  setSelectedInfo(tooltip);
                }
              }}
              className={`aspect-square rounded-[3px] sm:rounded-xs transition-colors cursor-pointer ${colorClass} ${
                isSelected
                  ? 'ring-2 ring-white'
                  : cell.isToday
                    ? 'ring-1 ring-white/70'
                    : ''
              }`}
            />
          );
        })}
      </div>

      {/* Footer Caption + Compact Intensity Legend + Streak */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-1">
        <span className={activeInfo ? 'text-emerald-300 font-medium' : 'text-slate-400'}>
          {activeInfo || dict.journeyGridCaption(startDateStr, isRolling100)}
        </span>

        <div className="flex items-center gap-3 ml-auto">
          <div className="inline-flex items-center gap-1 text-[10px] text-slate-400">
            <span>{dict.heatmapLess}</span>
            <span className="w-2.5 h-2.5 rounded-[2px] bg-slate-800" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-900" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-700" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500" />
            <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-300" />
            <span>{dict.heatmapMore}</span>
          </div>

          <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-300 tabular-nums">
            <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>
              {streaks.current} {dict.bannerDaysUnit}
            </span>
          </span>
        </div>
      </div>
    </section>
  );
}
