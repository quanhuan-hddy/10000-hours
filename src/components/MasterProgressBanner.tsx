import type { TranslationDict } from '../i18n/translations';
import type { Project, TimelineDay } from '../types/dashboard';
import { computeStreaks } from '../utils/analytics';

interface MasterProgressBannerProps {
  project: Project | null;
  fullTimeline: TimelineDay[];
  dailyGoal: number;
  targetTotalMinutes: number;
  dict: TranslationDict;
}

export function MasterProgressBanner({
  project,
  fullTimeline,
  dailyGoal,
  targetTotalMinutes,
  dict,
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

  const createdStr = project.createdAt
    ? new Date(project.createdAt).toLocaleDateString(dict.locale)
    : '--';
  const activeCount = fullTimeline.filter((d) => d.minutes > 0).length;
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
    const yearsNeeded = (daysNeeded / 365).toFixed(1);
    const lastDate = fullTimeline[fullTimeline.length - 1].date;
    const estDate = new Date(lastDate);
    estDate.setDate(estDate.getDate() + daysNeeded);
    forecastLine = dict.forecastText(
      Math.round(recentAvgMins),
      daysNeeded.toLocaleString(dict.locale),
      yearsNeeded,
      estDate.toLocaleDateString(dict.locale)
    );
  }

  return (
    <section className="bg-slate-900 rounded-xl p-6 text-white border border-slate-800">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-2xl font-bold tracking-tight text-white truncate max-w-md">
              {project.name}
            </h2>
            <span className="text-xs font-medium text-emerald-300 tracking-wide">
              {dict.dailyGoalBadge(dailyGoal, (dailyGoal / 60).toFixed(1))}
            </span>
          </div>
          <p className="text-slate-300 text-sm tracking-wide">
            {dict.projectMeta(createdStr, activeCount, streaks.current)}
          </p>
        </div>

        <div className="flex-1 max-w-2xl space-y-2.5">
          <div className="flex justify-between items-baseline text-sm gap-3">
            <span className="text-slate-300 font-medium">
              {dict.masterProgressLabel(targetHours.toLocaleString(dict.locale))}
            </span>
            <span className="font-mono font-bold text-lg whitespace-nowrap tabular-nums text-white">
              {totalHours.toFixed(1)}{' '}
              <span className="font-sans text-sm font-medium text-slate-300">
                {dict.unitHourWord}
              </span>{' '}
              <span className="text-emerald-300 text-sm font-medium">({pct.toFixed(2)}%)</span>
            </span>
          </div>

          <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${Math.max(pct, totalMins > 0 ? 0.6 : 0)}%` }}
            />
          </div>

          <div className="flex flex-wrap justify-between text-xs text-slate-300 pt-0.5 gap-2 tabular-nums">
            <span>
              {dict.remainingText(
                remHours.toLocaleString(dict.locale, { maximumFractionDigits: 1 }),
                Math.round(remHours * 60).toLocaleString(dict.locale)
              )}
            </span>
            <span className="text-slate-200">{forecastLine}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
