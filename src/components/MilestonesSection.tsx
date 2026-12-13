import { useState, type FormEvent } from 'react';
import { Check, Flag, Plus, Trophy, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Milestone, Project, TimelineDay } from '../types/dashboard';

interface MilestonesSectionProps {
  project: Project | null;
  fullTimeline: TimelineDay[];
  targetTotalMinutes: number;
  dict: TranslationDict;
  onAddMilestone: (title: string, targetHours: number) => void;
  onDeleteMilestone: (milestoneId: string) => void;
}

export function resolveProjectMilestones(
  project: Project | null,
  dict: TranslationDict
): Milestone[] {
  if (project?.milestones && project.milestones.length > 0) {
    return [...project.milestones].sort((a, b) => a.targetHours - b.targetHours);
  }
  return dict.defaultMilestones.map((m, idx) => ({
    id: `default-${idx}-${m.targetHours}`,
    title: m.title,
    targetHours: m.targetHours,
  }));
}

export function MilestonesSection({
  project,
  fullTimeline,
  targetTotalMinutes,
  dict,
  onAddMilestone,
  onDeleteMilestone,
}: MilestonesSectionProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newHours, setNewHours] = useState('');

  if (!project) return null;

  const totalMins = fullTimeline.reduce((s, d) => s + d.minutes, 0);
  const totalHours = totalMins / 60;
  const targetHours = targetTotalMinutes > 0 ? targetTotalMinutes / 60 : 10000;

  const milestones = resolveProjectMilestones(project, dict);
  const nextMilestone = milestones.find((m) => totalHours < m.targetHours) ?? null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    const hours = parseFloat(newHours);
    if (!title || Number.isNaN(hours) || hours <= 0) return;
    onAddMilestone(title, hours);
    setNewTitle('');
    setNewHours('');
    setIsAdding(false);
  };

  return (
    <section className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
          <h3 className="text-sm font-bold text-slate-900">{dict.milestonesTitle}</h3>
        </div>

        {nextMilestone ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 text-[11px] font-medium tabular-nums">
            <Flag className="w-3 h-3 shrink-0" />
            <span>
              {dict.milestonesNext(
                nextMilestone.title,
                nextMilestone.targetHours.toLocaleString(dict.locale),
                Math.max(0, nextMilestone.targetHours - totalHours).toLocaleString(dict.locale, {
                  minimumFractionDigits: 1,
                  maximumFractionDigits: 1,
                })
              )}
            </span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
            <Check className="w-3.5 h-3.5" />
            <span>{dict.milestonesAllDone}</span>
          </span>
        )}
      </div>

      {/* Vertical Milestones List */}
      <div className="divide-y divide-slate-100">
        {milestones.map((m) => {
          const isCompleted = totalHours >= m.targetHours;
          const isNext = nextMilestone?.id === m.id;
          const pctOfTotal = targetHours > 0 ? (m.targetHours / targetHours) * 100 : 0;
          const pctLabel =
            pctOfTotal >= 1
              ? `${Number(pctOfTotal.toFixed(1))}%`
              : `${Number(pctOfTotal.toFixed(2))}%`;
          const stepPct =
            m.targetHours > 0 ? Math.min(100, Math.round((totalHours / m.targetHours) * 100)) : 0;
          const remToMilestone = Math.max(0, m.targetHours - totalHours).toLocaleString(
            dict.locale,
            { minimumFractionDigits: 1, maximumFractionDigits: 1 }
          );

          return (
            <div
              key={m.id}
              className={`py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3 ${
                isNext ? 'bg-blue-50/50 -mx-3 px-3 rounded-xl border border-blue-100 my-1' : ''
              }`}
            >
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <div
                  className={`mt-0.5 w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                    isCompleted
                      ? 'bg-emerald-500 text-white'
                      : isNext
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                        : 'bg-slate-100 border border-slate-300'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="w-3 h-3 stroke-[3]" />
                  ) : isNext ? (
                    <span className="w-2 h-2 rounded-full bg-white" />
                  ) : null}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs sm:text-sm font-bold truncate ${
                        isCompleted
                          ? 'text-emerald-900'
                          : isNext
                            ? 'text-blue-900'
                            : 'text-slate-800'
                      }`}
                    >
                      {m.title}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {pctLabel}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                    {isCompleted
                      ? dict.milestoneReachedLabel
                      : isNext
                        ? `${stepPct}% · ${dict.milestoneLeftLabel(remToMilestone)}`
                        : dict.milestoneLeftLabel(remToMilestone)}
                  </div>
                  {isNext && (
                    <div className="mt-1.5 w-full max-w-[180px] h-1.5 bg-blue-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(stepPct, totalHours > 0 ? 4 : 0)}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-mono text-xs sm:text-sm font-semibold text-slate-700 tabular-nums">
                  {m.targetHours.toLocaleString(dict.locale)}
                  {dict.unitHourShort}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteMilestone(m.id)}
                  aria-label={dict.deleteProjBtn}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {isAdding && (
        <form
          onSubmit={handleSubmit}
          className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center gap-2"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={dict.milestoneNamePlaceholder}
            required
            className="w-full sm:flex-1 sm:min-w-[160px] text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <input
            type="number"
            min="1"
            step="any"
            value={newHours}
            onChange={(e) => setNewHours(e.target.value)}
            placeholder={dict.milestoneHoursPlaceholder}
            required
            className="flex-1 sm:flex-initial sm:w-28 text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <div className="flex items-center gap-1.5">
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap"
            >
              {dict.milestoneSaveBtn}
            </button>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-medium text-slate-600 transition-colors whitespace-nowrap"
            >
              {dict.cancelBtn}
            </button>
          </div>
        </form>
      )}

      <button
        type="button"
        onClick={() => setIsAdding((prev) => !prev)}
        className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors"
      >
        <Plus className="w-3.5 h-3.5 text-slate-500" />
        <span>{dict.milestoneAddBtn}</span>
      </button>
    </section>
  );
}
