import { useEffect, useRef } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js';
import type { TranslationDict } from '../i18n/translations';
import type { AggMode, DisplayUnit, Language, TimelineDay } from '../types/dashboard';
import {
  convertUnit,
  formatDisplayDate,
  formatMinutesReadable,
  getISOWeekKey,
  getUnitLabel,
} from '../utils/analytics';

Chart.register(
  BarController,
  LineController,
  BarElement,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler
);

interface ChartsSectionProps {
  filteredChart: TimelineDay[];
  filteredAllDays: TimelineDay[];
  dailyGoal: number;
  displayUnit: DisplayUnit;
  aggMode: AggMode;
  onAggModeChange: (mode: AggMode) => void;
  fillMissingDays: boolean;
  onFillMissingChange: (checked: boolean) => void;
  lang: Language;
  dict: TranslationDict;
}

export function ChartsSection({
  filteredChart,
  filteredAllDays,
  dailyGoal,
  displayUnit,
  aggMode,
  onAggModeChange,
  fillMissingDays,
  onFillMissingChange,
  lang,
  dict,
}: ChartsSectionProps) {
  const dailyCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cumulativeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const aggCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const unitWord = getUnitLabel(displayUnit, dict);

  // 1. Daily Work Time Chart
  useEffect(() => {
    const canvas = dailyCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const labels = filteredChart.map((d) => formatDisplayDate(d.dateStr, lang).slice(0, 5));
    const values = filteredChart.map((d) => convertUnit(d.minutes, displayUnit));
    const targetVal = convertUnit(dailyGoal, displayUnit);
    const goalLine = filteredChart.map(() => targetVal);

    const ma7 = filteredChart.map((_, idx) => {
      const slice = filteredChart.slice(Math.max(0, idx - 6), idx + 1);
      const avg = slice.reduce((s, x) => s + x.minutes, 0) / slice.length;
      return convertUnit(avg, displayUnit);
    });

    const barColors = filteredChart.map((d) => {
      if (d.minutes >= dailyGoal) return 'rgba(22, 163, 74, 0.85)';
      if (d.minutes >= dailyGoal * 0.7) return 'rgba(37, 99, 235, 0.82)';
      return 'rgba(217, 119, 6, 0.8)';
    });

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: dict.chartDurationLabel(unitWord),
            data: values,
            backgroundColor: barColors,
            borderRadius: 4,
            order: 3,
          },
          {
            label: dict.chartMa7Label(unitWord),
            data: ma7,
            type: 'line',
            borderColor: '#2563eb',
            backgroundColor: '#2563eb',
            borderWidth: 2.2,
            pointRadius: 0,
            tension: 0.35,
            order: 1,
          },
          {
            label: dict.chartGoalLabel(targetVal, unitWord),
            data: goalLine,
            type: 'line',
            borderColor: '#dc2626',
            borderDash: [6, 6],
            borderWidth: 1.8,
            pointRadius: 0,
            fill: false,
            order: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            labels: {
              font: { family: '"Plus Jakarta Sans", sans-serif', size: 12 },
              color: '#475569',
            },
          },
          tooltip: {
            callbacks: {
              title: (items) => {
                const idx = items[0]?.dataIndex ?? -1;
                const item = filteredChart[idx];
                if (!item) return '';
                return `${dict.weekdaysShort[item.date.getDay()]}, ${formatDisplayDate(item.dateStr, lang)}`;
              },
              afterBody: (items) => {
                const idx = items[0]?.dataIndex ?? -1;
                const item = filteredChart[idx];
                if (!item) return '';
                const pct = dailyGoal ? ((item.minutes / dailyGoal) * 100).toFixed(0) : '0';
                return dict.tooltipDetail(formatMinutesReadable(item.minutes, dict), pct);
              },
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: unitWord, color: '#64748b' },
            grid: { color: '#f1f5f9' },
            ticks: { color: '#64748b' },
          },
          x: {
            grid: { display: false },
            ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 16, color: '#64748b' },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [filteredChart, dailyGoal, displayUnit, lang, dict, unitWord]);

  // 2. Cumulative Hours Chart
  useEffect(() => {
    const canvas = cumulativeCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = 0;
    const labels: string[] = [];
    const data: number[] = [];
    filteredAllDays.forEach((d) => {
      running += d.minutes;
      labels.push(formatDisplayDate(d.dateStr, lang).slice(0, 5));
      data.push(+(running / 60).toFixed(2));
    });

    const chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: dict.cumChartLabel,
            data,
            borderColor: '#0f172a',
            backgroundColor: 'rgba(15, 23, 42, 0.08)',
            borderWidth: 2,
            fill: true,
            tension: 0.25,
            pointRadius: filteredAllDays.length > 40 ? 0 : 2.5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            labels: {
              font: { family: '"Plus Jakarta Sans", sans-serif', size: 12 },
              color: '#475569',
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: dict.unitHourWord, color: '#64748b' },
            grid: { color: '#f1f5f9' },
            ticks: { color: '#64748b' },
          },
          x: {
            grid: { display: false },
            ticks: { maxRotation: 0, autoSkip: true, maxTicksLimit: 10, color: '#64748b' },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [filteredAllDays, lang, dict]);

  // 3. Periodic Breakdown Chart (Weekday / Weekly / Monthly)
  useEffect(() => {
    const canvas = aggCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let labels: string[] = [];
    let values: number[] = [];
    let labelText = '';

    if (aggMode === 'weekday') {
      const order = [1, 2, 3, 4, 5, 6, 0];
      const buckets = Array.from({ length: 7 }, () => ({ sum: 0, count: 0 }));

      filteredAllDays.forEach((d) => {
        const dow = d.date.getDay();
        buckets[dow].sum += d.minutes;
        buckets[dow].count += 1;
      });

      labels = order.map((i) => dict.weekdaysFull[i]);
      values = order.map((i) =>
        buckets[i].count ? convertUnit(buckets[i].sum / buckets[i].count, displayUnit) : 0
      );
      labelText = dict.aggLabels.weekday(unitWord);
    } else if (aggMode === 'weekly') {
      const map = new Map<string, number>();
      filteredAllDays.forEach((d) => {
        const wk = getISOWeekKey(d.date);
        map.set(wk, (map.get(wk) || 0) + d.minutes);
      });
      labels = Array.from(map.keys());
      values = Array.from(map.values()).map((v) => convertUnit(v, displayUnit));
      labelText = dict.aggLabels.weekly(unitWord);
    } else {
      const map = new Map<string, number>();
      filteredAllDays.forEach((d) => {
        const mo = d.dateStr.slice(0, 7);
        map.set(mo, (map.get(mo) || 0) + d.minutes);
      });
      labels = Array.from(map.keys());
      values = Array.from(map.values()).map((v) => convertUnit(v, displayUnit));
      labelText = dict.aggLabels.monthly(unitWord);
    }

    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: labelText,
            data: values,
            backgroundColor: 'rgba(37, 99, 235, 0.85)',
            borderRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              font: { family: '"Plus Jakarta Sans", sans-serif', size: 12 },
              color: '#475569',
            },
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: unitWord, color: '#64748b' },
            grid: { color: '#f1f5f9' },
            ticks: { color: '#64748b' },
          },
          x: {
            grid: { display: false },
            ticks: { color: '#64748b' },
          },
        },
      },
    });

    return () => {
      chart.destroy();
    };
  }, [filteredAllDays, aggMode, displayUnit, dict, unitWord]);

  return (
    <div className="space-y-6">
      {/* Main Daily Chart */}
      <section className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">{dict.dailyChartTitle}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{dict.dailyChartSub}</p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={fillMissingDays}
              onChange={(e) => onFillMissingChange(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-600"
            />
            <span>{dict.fillMissingLabel}</span>
          </label>
        </div>
        <div className="relative h-72 sm:h-80">
          <canvas ref={dailyCanvasRef} />
        </div>
      </section>

      {/* Secondary Charts Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200">
          <div className="mb-4">
            <h2 className="text-base font-bold text-slate-900">{dict.cumChartTitle}</h2>
            <p className="text-xs text-slate-500 mt-0.5">{dict.cumChartSub}</p>
          </div>
          <div className="relative h-64">
            <canvas ref={cumulativeCanvasRef} />
          </div>
        </div>

        <div className="bg-white p-5 sm:p-6 rounded-xl border border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">{dict.aggChartTitle}</h2>
              <p className="text-xs text-slate-500 mt-0.5">{dict.aggChartSub}</p>
            </div>
            <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200 text-xs font-medium">
              {(['weekday', 'weekly', 'monthly'] as AggMode[]).map((mode) => {
                const active = aggMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onAggModeChange(mode)}
                    className={`px-3 py-1.5 rounded-md transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white shadow-xs text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {dict.aggTabs[mode]}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="relative h-64">
            <canvas ref={aggCanvasRef} />
          </div>
        </div>
      </section>
    </div>
  );
}
