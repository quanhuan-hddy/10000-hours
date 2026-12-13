import { useMemo, useState } from 'react';
import type { TranslationDict } from '../i18n/translations';
import type { Language, TimelineDay } from '../types/dashboard';
import { formatDateStr, formatDisplayDate, formatMinutesReadable } from '../utils/analytics';

interface ActivityHeatmapProps {
  fullTimeline: TimelineDay[];
  dailyGoal: number;
  lang: Language;
  dict: TranslationDict;
}

interface HeatmapCell {
  ds: string;
  mins: number | null;
  date: Date;
}

export function ActivityHeatmap({ fullTimeline, dailyGoal, lang, dict }: ActivityHeatmapProps) {
  const [hoveredInfo, setHoveredInfo] = useState<string | null>(null);
  const [selectedDs, setSelectedDs] = useState<string | null>(null);
  const [selectedInfo, setSelectedInfo] = useState<string | null>(null);

  const weeks = useMemo(() => {
    if (!fullTimeline.length) return [];
    const recordMap = new Map(fullTimeline.map((d) => [d.dateStr, d.minutes]));

    const first = new Date(fullTimeline[0].date);
    const firstDow = (first.getDay() + 6) % 7;
    first.setDate(first.getDate() - firstDow);

    const last = new Date(fullTimeline[fullTimeline.length - 1].date);
    const lastDow = (last.getDay() + 6) % 7;
    last.setDate(last.getDate() + (6 - lastDow));

    const result: HeatmapCell[][] = [];
    const cur = new Date(first);
    while (cur <= last) {
      const weekDays: HeatmapCell[] = [];
      for (let i = 0; i < 7; i++) {
        const ds = formatDateStr(cur);
        const mins = recordMap.has(ds) ? (recordMap.get(ds) ?? 0) : null;
        weekDays.push({ ds, mins, date: new Date(cur) });
        cur.setDate(cur.getDate() + 1);
      }
      result.push(weekDays);
    }
    return result;
  }, [fullTimeline]);

  return (
    <section className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">{dict.heatmapTitle}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {hoveredInfo || selectedInfo || dict.heatmapTapHint}
          </p>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
          <span>{dict.heatmapLess}</span>
          <span className="w-3.5 h-3.5 rounded-xs bg-slate-100 border border-slate-200" />
          <span className="w-3.5 h-3.5 rounded-xs bg-emerald-200" />
          <span className="w-3.5 h-3.5 rounded-xs bg-emerald-400" />
          <span className="w-3.5 h-3.5 rounded-xs bg-emerald-500" />
          <span className="w-3.5 h-3.5 rounded-xs bg-emerald-700" />
          <span>{dict.heatmapMore}</span>
        </div>
      </div>

      {!weeks.length ? (
        <p className="text-xs text-slate-400 py-4">{dict.noData}</p>
      ) : (
        <div
          className="overflow-x-auto pb-2"
          onMouseLeave={() => setHoveredInfo(null)}
        >
          <div className="inline-flex gap-1.5 items-start">
            <div className="grid grid-rows-7 gap-1.5 pr-1.5 text-[10px] text-slate-400 font-medium pt-5">
              {dict.heatmapDays.map((label) => (
                <div key={label} className="h-4 flex items-center">
                  {label}
                </div>
              ))}
            </div>

            {weeks.map((wk, wIdx) => {
              const showMonth = wIdx === 0 || wk[0].date.getDate() <= 7;
              const monthText = showMonth ? dict.monthShort(wk[0].date.getMonth() + 1) : '';
              return (
                <div key={wk[0].ds} className="flex flex-col gap-1.5">
                  <div className="h-4 text-[10px] text-slate-400 font-medium leading-4">
                    {monthText}
                  </div>
                  <div className="grid grid-rows-7 gap-1.5">
                    {wk.map((cell) => {
                      if (cell.mins === null) {
                        return <div key={cell.ds} className="w-4 h-4 rounded-xs bg-slate-50" />;
                      }

                      const ratio = dailyGoal ? cell.mins / dailyGoal : 0;
                      let colorClass = 'bg-slate-100 border border-slate-200';
                      if (cell.mins > 0 && ratio < 0.4) colorClass = 'bg-emerald-200';
                      else if (ratio >= 0.4 && ratio < 0.75) colorClass = 'bg-emerald-400';
                      else if (ratio >= 0.75 && ratio < 1.0) colorClass = 'bg-emerald-500';
                      else if (ratio >= 1.0) colorClass = 'bg-emerald-700';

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
                          className={`heatmap-cell w-4 h-4 sm:w-4 sm:h-4 rounded-xs ${colorClass} cursor-pointer block ${
                            isSelected ? 'ring-2 ring-slate-900 ring-offset-1' : ''
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
