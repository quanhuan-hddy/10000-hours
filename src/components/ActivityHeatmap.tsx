import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Language, RangeFilter, TimelineDay } from '../types/dashboard';
import { formatDateStr, formatDisplayDate, formatMinutesReadable } from '../utils/analytics';

interface ActivityHeatmapProps {
  fullTimeline: TimelineDay[];
  filtered: TimelineDay[];
  rangeVal: RangeFilter;
  dailyGoal: number;
  lang: Language;
  dict: TranslationDict;
}

interface CalendarSlot {
  ds: string;
  dayNum: number;
  monthNum: number;
  mins: number | null;
  isOutsideRange: boolean;
  isToday: boolean;
  isFirstInRange: boolean;
}

function formatShortDayMonth(date: Date, lang: Language): string {
  const d = date.getDate();
  const m = date.getMonth() + 1;
  return lang === 'en' ? `${m}/${d}` : `${d}/${m}`;
}

export function ActivityHeatmap({
  fullTimeline,
  filtered,
  rangeVal,
  dailyGoal,
  lang,
  dict,
}: ActivityHeatmapProps) {
  const [hoveredInfo, setHoveredInfo] = useState<string | null>(null);
  const [selectedDs, setSelectedDs] = useState<string | null>(null);
  const [selectedInfo, setSelectedInfo] = useState<string | null>(null);

  const recordMap = useMemo(
    () => new Map(fullTimeline.map((d) => [d.dateStr, d.minutes])),
    [fullTimeline]
  );

  const todayStr = formatDateStr(new Date());

  const availableYears = useMemo(() => {
    const set = new Set<number>();
    fullTimeline.forEach((d) => set.add(d.date.getFullYear()));
    if (set.size === 0) set.add(new Date().getFullYear());
    return Array.from(set).sort((a, b) => a - b);
  }, [fullTimeline]);

  const [selectedYear, setSelectedYear] = useState<number>(
    () => availableYears[availableYears.length - 1]
  );

  useEffect(() => {
    setSelectedYear(availableYears[availableYears.length - 1]);
  }, [availableYears]);

  useEffect(() => {
    setHoveredInfo(null);
    setSelectedDs(null);
    setSelectedInfo(null);
  }, [rangeVal, fullTimeline]);

  // Calendar grid slots for 7 / 30 (and month if ever used)
  const calendarData = useMemo(() => {
    if (rangeVal === 'all') return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let startDate: Date;
    let endDate: Date;

    if (filtered.length > 0) {
      startDate = new Date(filtered[0].date);
      const lastFiltered = new Date(filtered[filtered.length - 1].date);
      lastFiltered.setHours(0, 0, 0, 0);
      // Include Today on the grid so unlogged Today shows as a dashed reminder
      endDate = today > lastFiltered ? new Date(today) : lastFiltered;
    } else {
      const daysBack = rangeVal === '7' ? 6 : 29;
      endDate = new Date(today);
      startDate = new Date(today);
      startDate.setDate(startDate.getDate() - daysBack);
    }

    startDate.setHours(0, 0, 0, 0);
    endDate.setHours(0, 0, 0, 0);

    const startStr = formatDateStr(startDate);
    const rangeLabelStr = `${formatShortDayMonth(startDate, lang)} – ${formatShortDayMonth(endDate, lang)}`;

    const gridStart = new Date(startDate);
    const startDow = (gridStart.getDay() + 6) % 7; // Monday = 0
    gridStart.setDate(gridStart.getDate() - startDow);

    const gridEnd = new Date(endDate);
    const endDow = (gridEnd.getDay() + 6) % 7;
    gridEnd.setDate(gridEnd.getDate() + (6 - endDow));

    const slots: CalendarSlot[] = [];
    let metCount = 0;
    let totalDaysCount = 0;
    let latestRecordedInfo: string | null = null;

    const cur = new Date(gridStart);
    while (cur <= gridEnd) {
      const ds = formatDateStr(cur);
      const isOutsideRange = cur < startDate || cur > endDate;
      const isFuture = cur > today;
      const isToday = ds === todayStr;
      const hasRecorded = recordMap.has(ds);
      const mins = isOutsideRange || isFuture ? null : (recordMap.get(ds) ?? 0);

      if (!isOutsideRange && !isFuture && mins !== null) {
        if (!isToday || hasRecorded) {
          totalDaysCount += 1;
          if (dailyGoal > 0 && mins >= dailyGoal) metCount += 1;
        }
        if (hasRecorded || !isToday) {
          const ratio = dailyGoal > 0 ? mins / dailyGoal : 0;
          latestRecordedInfo = dict.heatmapTooltip(
            formatDisplayDate(ds, lang),
            formatMinutesReadable(mins, dict),
            Math.round(ratio * 100)
          );
        }
      }

      slots.push({
        ds,
        dayNum: cur.getDate(),
        monthNum: cur.getMonth() + 1,
        mins,
        isOutsideRange,
        isToday,
        isFirstInRange: ds === startStr,
      });
      cur.setDate(cur.getDate() + 1);
    }

    return {
      slots,
      metCount,
      totalDaysCount,
      rangeLabelStr,
      defaultInfo: latestRecordedInfo,
    };
  }, [rangeVal, filtered, recordMap, todayStr, dailyGoal, lang, dict]);

  // 12-month x 31-day Year Matrix for 'all'
  const yearData = useMemo(() => {
    if (rangeVal !== 'all') return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let totalMins = 0;
    let metCount = 0;
    let totalDaysCount = 0;

    const months = Array.from({ length: 12 }, (_, mIdx) => {
      const month = mIdx + 1;
      const daysInMonth = new Date(selectedYear, month, 0).getDate();
      const days = Array.from({ length: 31 }, (_, dIdx) => {
        const day = dIdx + 1;
        if (day > daysInMonth) {
          return { valid: false as const, ds: `${selectedYear}-${month}-${day}` };
        }
        const dt = new Date(selectedYear, mIdx, day);
        const ds = formatDateStr(dt);
        const isFuture = dt > today;
        const isToday = ds === todayStr;
        const mins = isFuture ? null : (recordMap.get(ds) ?? 0);
        if (mins !== null) {
          totalMins += mins;
          if (!isToday || recordMap.has(ds)) {
            totalDaysCount += 1;
            if (dailyGoal > 0 && mins >= dailyGoal) metCount += 1;
          }
        }
        return {
          valid: true as const,
          ds,
          mins,
          isFuture,
          isToday,
        };
      });
      return { month, days };
    });

    return { months, totalMins, metCount, totalDaysCount };
  }, [rangeVal, selectedYear, recordMap, todayStr, dailyGoal]);

  const yearIdx = availableYears.indexOf(selectedYear);

  const handleSelectCell = (ds: string, tooltip: string) => {
    if (selectedDs === ds) {
      setSelectedDs(null);
      setSelectedInfo(null);
    } else {
      setSelectedDs(ds);
      setSelectedInfo(tooltip);
    }
  };

  const goalStr = formatMinutesReadable(dailyGoal, dict);
  const metDays = rangeVal === 'all' ? (yearData?.metCount ?? 0) : (calendarData?.metCount ?? 0);
  const spanDays =
    rangeVal === 'all' ? (yearData?.totalDaysCount ?? 0) : (calendarData?.totalDaysCount ?? 0);

  return (
    <section
      className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4"
      onMouseLeave={() => setHoveredInfo(null)}
    >
      {/* Header + 4-Level Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">{dict.heatmapTitle}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {dict.heatmapGoalSummary(goalStr, metDays, spanDays)}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 shrink-0">
          <span>{dict.heatmapLess}</span>
          <span className="w-3.5 h-3.5 rounded-xs bg-slate-100 border border-slate-200" />
          <span className="w-3.5 h-3.5 rounded-xs bg-emerald-100 border border-emerald-200" />
          <span className="w-3.5 h-3.5 rounded-xs bg-emerald-300 border border-emerald-400" />
          <span className="w-3.5 h-3.5 rounded-xs bg-emerald-700" />
          <span>{dict.heatmapMore}</span>
        </div>
      </div>

      {!fullTimeline.length ? (
        <p className="text-xs text-slate-400 py-4">{dict.noData}</p>
      ) : (
        <>
          {/* Selected Day / Period Bar (replaces duplicate total KPI) */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 px-3.5 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-2">
            {rangeVal === 'all' ? (
              <>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm font-bold text-slate-900">
                    {dict.heatmapYearLabel(selectedYear)}
                  </span>
                  {availableYears.length > 1 && (
                    <div className="inline-flex items-center gap-1 ml-1">
                      <button
                        type="button"
                        disabled={yearIdx <= 0}
                        onClick={() => yearIdx > 0 && setSelectedYear(availableYears[yearIdx - 1])}
                        aria-label="Previous year"
                        className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={yearIdx >= availableYears.length - 1}
                        onClick={() =>
                          yearIdx < availableYears.length - 1 &&
                          setSelectedYear(availableYears[yearIdx + 1])
                        }
                        aria-label="Next year"
                        className="w-7 h-7 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="text-xs font-medium text-slate-600 tabular-nums">
                  {hoveredInfo ||
                    selectedInfo ||
                    formatMinutesReadable(yearData?.totalMins ?? 0, dict)}
                </div>
              </>
            ) : (
              <>
                <span className="text-xs sm:text-sm font-semibold text-slate-800 tabular-nums">
                  {hoveredInfo || selectedInfo || calendarData?.defaultInfo || dict.heatmapTapHint}
                </span>
                <span className="font-mono text-[11px] font-semibold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-md tabular-nums shrink-0">
                  {calendarData?.rangeLabelStr}
                </span>
              </>
            )}
          </div>

          {/* VIEW 1: 7-Column Calendar Grid (7, 30) */}
          {calendarData && (
            <div className="space-y-2">
              <div className="grid grid-cols-7 gap-1.5 sm:gap-2 text-center text-[11px] font-semibold text-slate-400">
                {dict.heatmapDays.map((label) => (
                  <div key={label} className="py-1">
                    {label}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                {calendarData.slots.map((slot) => {
                  if (slot.isOutsideRange) {
                    return <div key={slot.ds} className="min-h-[52px] sm:min-h-[60px]" />;
                  }

                  const mins = slot.mins;
                  const ratio = mins !== null && dailyGoal > 0 ? mins / dailyGoal : 0;
                  const isUnloggedToday = slot.isToday && (mins === null || mins === 0);

                  // 4 high-contrast levels (dark text on light/medium green; white text only on deep emerald >=100%)
                  let tileClass = 'bg-slate-100/80 text-slate-400 border border-slate-200/70';
                  if (isUnloggedToday) {
                    tileClass =
                      'bg-emerald-50/40 text-emerald-700 border-2 border-dashed border-emerald-500';
                  } else if (mins === null) {
                    tileClass = 'bg-slate-50 text-slate-300 border border-slate-100';
                  } else if (mins > 0 && ratio < 0.5) {
                    tileClass = 'bg-emerald-100 text-emerald-900 border border-emerald-200';
                  } else if (ratio >= 0.5 && ratio < 1.0) {
                    tileClass = 'bg-emerald-300 text-emerald-950 border border-emerald-400';
                  } else if (ratio >= 1.0) {
                    tileClass = 'bg-emerald-700 text-white border border-emerald-800';
                  }

                  const tooltip = isUnloggedToday
                    ? `${formatDisplayDate(slot.ds, lang)}: ${dict.heatmapTodayRemind}`
                    : mins !== null
                      ? dict.heatmapTooltip(
                          formatDisplayDate(slot.ds, lang),
                          formatMinutesReadable(mins, dict),
                          Math.round(ratio * 100)
                        )
                      : formatDisplayDate(slot.ds, lang);

                  const isSelected = selectedDs === slot.ds;
                  const showMonthPrefix = slot.dayNum === 1 || slot.isFirstInRange;
                  const dayLabel = showMonthPrefix
                    ? lang === 'en'
                      ? `${slot.monthNum}/${slot.dayNum}`
                      : `${slot.dayNum}/${slot.monthNum}`
                    : String(slot.dayNum);
                  const durLabel =
                    mins === null || mins === 0 ? '--' : formatMinutesReadable(mins, dict);

                  return (
                    <button
                      key={slot.ds}
                      type="button"
                      disabled={mins === null}
                      title={tooltip}
                      aria-label={tooltip}
                      onMouseEnter={() => mins !== null && setHoveredInfo(tooltip)}
                      onClick={() => mins !== null && handleSelectCell(slot.ds, tooltip)}
                      className={`min-h-[52px] sm:min-h-[60px] rounded-xl px-1 py-1.5 flex flex-col items-center justify-center gap-0.5 transition-all ${tileClass} ${
                        mins === null ? 'cursor-default' : 'cursor-pointer hover:brightness-95'
                      } ${
                        isSelected
                          ? 'ring-2 ring-slate-900 ring-offset-1'
                          : slot.isToday && !isUnloggedToday
                            ? 'ring-2 ring-emerald-500 ring-offset-1'
                            : ''
                      }`}
                    >
                      <span className="text-xs sm:text-sm font-bold leading-tight tabular-nums">
                        {dayLabel}
                      </span>
                      <span
                        className={`font-mono text-[9px] sm:text-[11px] leading-tight tabular-nums truncate max-w-full ${
                          ratio >= 1.0 ? 'text-white/90' : 'opacity-85'
                        }`}
                      >
                        {durLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 2: 12-Month x 31-Day Year Matrix ('all') */}
          {yearData && (
            <div className="space-y-1 sm:space-y-1.5 pt-1">
              {yearData.months.map(({ month, days }) => (
                <div
                  key={month}
                  className="grid grid-cols-[20px_repeat(31,minmax(0,1fr))] sm:grid-cols-[26px_repeat(31,minmax(0,1fr))] gap-[2px] sm:gap-1 items-center"
                >
                  <span className="text-[10px] sm:text-xs font-mono font-medium text-slate-400 text-right pr-1 tabular-nums">
                    {month}
                  </span>
                  {days.map((d) => {
                    if (!d.valid) {
                      return (
                        <div key={d.ds} className="aspect-square opacity-0 pointer-events-none" />
                      );
                    }

                    const ratio = d.mins !== null && dailyGoal > 0 ? d.mins / dailyGoal : 0;
                    const isUnloggedToday = d.isToday && (d.mins === null || d.mins === 0);

                    let colorClass = 'bg-slate-100';
                    if (isUnloggedToday) {
                      colorClass = 'bg-emerald-50 border border-dashed border-emerald-500';
                    } else if (d.isFuture || d.mins === null) {
                      colorClass = 'bg-slate-100/60';
                    } else if (d.mins > 0 && ratio < 0.5) {
                      colorClass = 'bg-emerald-100';
                    } else if (ratio >= 0.5 && ratio < 1.0) {
                      colorClass = 'bg-emerald-300';
                    } else if (ratio >= 1.0) {
                      colorClass = 'bg-emerald-700';
                    }

                    const tooltip = isUnloggedToday
                      ? `${formatDisplayDate(d.ds, lang)}: ${dict.heatmapTodayRemind}`
                      : d.mins !== null
                        ? dict.heatmapTooltip(
                            formatDisplayDate(d.ds, lang),
                            formatMinutesReadable(d.mins, dict),
                            Math.round(ratio * 100)
                          )
                        : formatDisplayDate(d.ds, lang);
                    const isSelected = selectedDs === d.ds;

                    return (
                      <button
                        key={d.ds}
                        type="button"
                        disabled={d.mins === null}
                        title={tooltip}
                        aria-label={tooltip}
                        onMouseEnter={() => d.mins !== null && setHoveredInfo(tooltip)}
                        onClick={() => d.mins !== null && handleSelectCell(d.ds, tooltip)}
                        className={`aspect-square rounded-[2px] sm:rounded-xs transition-colors ${colorClass} ${
                          d.mins === null ? 'cursor-default' : 'cursor-pointer'
                        } ${
                          isSelected
                            ? 'ring-2 ring-slate-900'
                            : d.isToday && !isUnloggedToday
                              ? 'ring-1 ring-slate-900/60'
                              : ''
                        }`}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </section>
  );
}
