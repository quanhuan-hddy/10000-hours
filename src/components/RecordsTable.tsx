import { useMemo, useState } from 'react';
import { Pencil, Plus, Search } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Language, TableStatusFilter, TimelineDay } from '../types/dashboard';
import { formatDateStr, formatDisplayDate, formatMinutesReadable } from '../utils/analytics';

interface RecordsTableProps {
  filtered: TimelineDay[];
  dailyGoal: number;
  lang: Language;
  dict: TranslationDict;
  onEditDate?: (dateStr: string) => void;
}

export function RecordsTable({
  filtered,
  dailyGoal,
  lang,
  dict,
  onEditDate,
}: RecordsTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TableStatusFilter>('all');

  const avgMinutes = useMemo(() => {
    if (!filtered.length) return 0;
    const total = filtered.reduce((s, d) => s + d.minutes, 0);
    return total / filtered.length;
  }, [filtered]);

  const avgFormattedStr = formatMinutesReadable(avgMinutes, dict);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...filtered].reverse().filter((item) => {
      if (
        q &&
        !item.dateStr.includes(q) &&
        !formatDisplayDate(item.dateStr, lang).toLowerCase().includes(q)
      ) {
        return false;
      }
      const ratio = avgMinutes ? item.minutes / avgMinutes : 0;
      if (statusFilter === 'met' && ratio < 1) return false;
      if (statusFilter === 'near' && (ratio < 0.7 || ratio >= 1)) return false;
      if (statusFilter === 'low' && ratio >= 0.7) return false;
      return true;
    });
  }, [filtered, avgMinutes, search, statusFilter, lang]);

  return (
    <section className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">{dict.tableTitle}</h2>
          <p className="text-xs text-slate-500 mt-0.5">{dict.tableSub}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={dict.searchPlaceholder}
              className="text-xs border border-slate-200 rounded-lg pl-8 pr-3 py-2 bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 w-48 sm:w-56"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TableStatusFilter)}
            className="text-xs border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600"
          >
            {(['all', 'met', 'near', 'low'] as TableStatusFilter[]).map((key) => (
              <option key={key} value={key}>
                {dict.tableFilters[key]}
              </option>
            ))}
          </select>

          {onEditDate && (
            <button
              type="button"
              onClick={() => onEditDate(formatDateStr(new Date()))}
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{dict.addLogBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Card-Row List */}
      <div className="sm:hidden divide-y divide-slate-100 max-h-96 overflow-y-auto">
        {!rows.length ? (
          <div className="px-4 py-8 text-center text-slate-400 text-xs">{dict.tableEmpty}</div>
        ) : (
          rows.map((item) => {
            const avgPct = avgMinutes > 0 ? Math.round((item.minutes / avgMinutes) * 100) : 0;
            const barPct = Math.min(100, avgPct);

            let statusLabel = dict.statusBadge.low;
            let statusColor = 'text-amber-700';
            let avgBarColor = 'bg-amber-500';

            if (item.minutes === 0) {
              statusLabel = dict.statusBadge.rest;
              statusColor = 'text-slate-400';
              avgBarColor = 'bg-slate-300';
            } else if (avgPct >= 100) {
              statusLabel = dict.statusBadge.met;
              statusColor = 'text-emerald-700';
              avgBarColor = 'bg-emerald-600';
            } else if (avgPct >= 70) {
              statusLabel = dict.statusBadge.near;
              statusColor = 'text-blue-700';
              avgBarColor = 'bg-blue-600';
            }

            return (
              <div key={item.dateStr} className="px-4 py-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                      {formatDisplayDate(item.dateStr, lang)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {dict.weekdaysShort[item.date.getDay()]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`text-[11px] font-semibold ${statusColor}`}>
                      {statusLabel}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                      {formatMinutesReadable(item.minutes, dict)}
                    </span>
                    {onEditDate && (
                      <button
                        type="button"
                        onClick={() => onEditDate(item.dateStr)}
                        aria-label={dict.editLogBtn}
                        title={dict.editLogBtn}
                        className="p-1.5 -mr-1 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${avgBarColor} rounded-full`}
                      style={{ width: `${barPct}%` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] font-semibold text-slate-500 w-9 text-right tabular-nums">
                    {avgPct}%
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table */}
      <div className="hidden sm:block overflow-x-auto max-h-96">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 sticky top-0 border-b border-slate-200">
            <tr>
              <th className="px-5 py-3 font-semibold whitespace-nowrap">{dict.thDate}</th>
              <th className="px-5 py-3 font-semibold whitespace-nowrap">{dict.thDay}</th>
              <th className="px-5 py-3 font-semibold whitespace-nowrap">{dict.thDuration}</th>
              <th className="px-5 py-3 font-semibold w-1/3 whitespace-nowrap">
                {avgMinutes > 0 ? dict.thProgressWithAvg(avgFormattedStr) : dict.thProgress}
              </th>
              <th className="px-5 py-3 font-semibold text-right whitespace-nowrap">
                {dict.thStatus}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {!rows.length ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-slate-400 text-sm">
                  {dict.tableEmpty}
                </td>
              </tr>
            ) : (
              rows.map((item) => {
                const avgPct = avgMinutes > 0 ? Math.round((item.minutes / avgMinutes) * 100) : 0;
                const barPct = Math.min(100, avgPct);

                let statusLabel = dict.statusBadge.low;
                let statusColor = 'text-amber-700';
                let avgBarColor = 'bg-amber-500';

                if (item.minutes === 0) {
                  statusLabel = dict.statusBadge.rest;
                  statusColor = 'text-slate-400';
                  avgBarColor = 'bg-slate-300';
                } else if (avgPct >= 100) {
                  statusLabel = dict.statusBadge.met;
                  statusColor = 'text-emerald-700';
                  avgBarColor = 'bg-emerald-600';
                } else if (avgPct >= 70) {
                  statusLabel = dict.statusBadge.near;
                  statusColor = 'text-blue-700';
                  avgBarColor = 'bg-blue-600';
                }

                return (
                  <tr key={item.dateStr} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-5 py-3 font-mono text-xs sm:text-sm font-medium text-slate-900 tabular-nums whitespace-nowrap">
                      {formatDisplayDate(item.dateStr, lang)}
                    </td>
                    <td className="px-5 py-3 text-slate-500 text-xs sm:text-sm whitespace-nowrap">
                      {dict.weekdaysShort[item.date.getDay()]}
                    </td>
                    <td className="px-5 py-3 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatMinutesReadable(item.minutes, dict)}{' '}
                      <span className="font-mono text-xs font-normal text-slate-400">
                        ({item.minutes}
                        {dict.unitMinShort})
                      </span>
                    </td>
                    <td className="px-5 py-3 min-w-[160px]">
                      <div className="flex items-center gap-2.5">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${avgBarColor} rounded-full`}
                            style={{ width: `${barPct}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-semibold text-slate-600 w-10 text-right tabular-nums">
                          {avgPct}%
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center justify-end gap-2">
                        <span className={`text-xs font-semibold ${statusColor}`}>
                          {statusLabel}
                        </span>
                        {onEditDate && (
                          <button
                            type="button"
                            onClick={() => onEditDate(item.dateStr)}
                            aria-label={dict.editLogBtn}
                            title={dict.editLogBtn}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
