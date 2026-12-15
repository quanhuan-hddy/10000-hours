import { useEffect, useState, type FormEvent } from 'react';
import { Clock, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Language, Project } from '../types/dashboard';
import { formatDateStr, formatMinutesReadable } from '../utils/analytics';

interface EditDailyLogModalProps {
  isOpen: boolean;
  project: Project | null;
  initialDateStr: string;
  lang: Language;
  dict: TranslationDict;
  onClose: () => void;
  onSave: (projectId: string, dateStr: string, totalMinutes: number) => void;
}

export function EditDailyLogModal({
  isOpen,
  project,
  initialDateStr,
  dict,
  onClose,
  onSave,
}: EditDailyLogModalProps) {
  const todayStr = formatDateStr(new Date());
  const [dateStr, setDateStr] = useState(initialDateStr || todayStr);
  const [hoursStr, setHoursStr] = useState('0');
  const [minutesStr, setMinutesStr] = useState('0');

  useEffect(() => {
    if (!isOpen) return;
    const targetDate = initialDateStr || formatDateStr(new Date());
    setDateStr(targetDate);
    const existing = Number(project?.dailyRecords?.[targetDate]) || 0;
    setHoursStr(String(Math.floor(existing / 60)));
    setMinutesStr(String(Math.round(existing % 60)));
  }, [isOpen, initialDateStr, project]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !project) return null;

  const handleDateChange = (nextDate: string) => {
    setDateStr(nextDate);
    const existing = Number(project.dailyRecords?.[nextDate]) || 0;
    setHoursStr(String(Math.floor(existing / 60)));
    setMinutesStr(String(Math.round(existing % 60)));
  };

  const getCurrentTotalMinutes = () => {
    const h = Math.max(0, Math.min(24, Math.floor(Number(hoursStr) || 0)));
    const m = Math.max(0, Math.floor(Number(minutesStr) || 0));
    return Math.min(1440, h * 60 + m);
  };

  const applyTotalMinutes = (totalMins: number) => {
    const clamped = Math.max(0, Math.min(1440, Math.round(totalMins)));
    setHoursStr(String(Math.floor(clamped / 60)));
    setMinutesStr(String(clamped % 60));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!dateStr) return;
    onSave(project.id, dateStr, getCurrentTotalMinutes());
    onClose();
  };

  const currentTotalMins = getCurrentTotalMinutes();

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end md:items-center justify-center md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-daily-log-title"
    >
      <div className="bg-white w-full md:max-w-md rounded-t-2xl md:rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Clock className="w-4 h-4 text-slate-700 shrink-0" />
            <h3 id="edit-daily-log-title" className="text-base font-bold text-slate-900 truncate">
              {dict.editLogModalTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.doneModalBtn}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-5 space-y-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pb-5"
        >
          <div className="text-xs font-semibold text-slate-500">
            Project: <span className="text-slate-900 font-bold">{project.name}</span>
          </div>

          {/* Date Picker */}
          <div className="space-y-1.5">
            <label htmlFor="edit-log-date" className="block text-xs font-medium text-slate-500">
              {dict.editLogDateLabel}
            </label>
            <input
              id="edit-log-date"
              type="date"
              max={todayStr}
              required
              value={dateStr}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full font-mono text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>

          {/* Hours + Minutes */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500">
                {dict.editLogDurationLabel}
              </span>
              <span className="font-mono text-xs font-bold text-slate-800 tabular-nums">
                {formatMinutesReadable(currentTotalMins, dict)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={24}
                  value={hoursStr}
                  onChange={(e) => setHoursStr(e.target.value)}
                  className="w-full font-mono text-base font-bold border border-slate-200 rounded-xl pl-3.5 pr-12 py-2.5 bg-slate-50 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                  {dict.unitHourWord}
                </span>
              </div>

              <div className="relative">
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={minutesStr}
                  onChange={(e) => setMinutesStr(e.target.value)}
                  className="w-full font-mono text-base font-bold border border-slate-200 rounded-xl pl-3.5 pr-12 py-2.5 bg-slate-50 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                />
                <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                  {dict.unitMinWord}
                </span>
              </div>
            </div>

            {/* Quick add chips + Reset 0 */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-[11px] text-slate-400 mr-1">{dict.editLogQuickAddLabel}:</span>
              {[15, 30, 60].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() => applyTotalMinutes(currentTotalMins + delta)}
                  className="px-2.5 py-1 rounded-full border border-slate-200 bg-white hover:bg-slate-50 text-xs font-mono font-semibold text-slate-700 transition-colors"
                >
                  +{delta === 60 ? `1${dict.unitHourShort}` : `${delta}${dict.unitMinShort}`}
                </button>
              ))}
              {currentTotalMins > 0 && (
                <button
                  type="button"
                  onClick={() => applyTotalMinutes(0)}
                  className="ml-auto px-2.5 py-1 rounded-full text-xs font-medium text-red-600 hover:bg-red-50 transition-colors"
                >
                  {dict.editLogClearDayBtn}
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
            >
              {dict.cancelBtn}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              {dict.projSaveChangesBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
