import { useState, type FormEvent } from 'react';
import { Check, ChevronRight, Flag, Plus, Trophy, X } from 'lucide-react';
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
    <section className="bg-white px-5 py-4 rounded-xl border border-slate-200 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div className="inline-flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
            <h3 className="text-sm font-bold text-slate-900">{dict.milestonesTitle}</h3>
          </div>

          {nextMilestone ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/80 text-xs font-medium tabular-nums">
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
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
              <Check className="w-3.5 h-3.5" />
              <span>{dict.milestonesAllDone}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5 text-slate-500" />
          <span>{dict.milestoneAddBtn}</span>
        </button>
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
            className="w-full sm:flex-1 sm:min-w-[180px] text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
          <input
            type="number"
            min="1"
            step="any"
            value={newHours}
            onChange={(e) => setNewHours(e.target.value)}
            placeholder={dict.milestoneHoursPlaceholder}
            required
            className="flex-1 sm:flex-initial sm:w-32 text-xs border border-slate-200 rounded-lg px-3 py-1.5 bg-white text-slate-900 font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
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

      {/* Compact Horizontal Timeline: ●───●───●───▶ */}
      <div className="overflow-x-auto pb-1">
        <div className="flex items-start min-w-max pt-1">
          {milestones.map((m, idx) => {
            const isCompleted = totalHours >= m.targetHours;
            const isNext = nextMilestone?.id === m.id;
            const isLast = idx === milestones.length - 1;
            const pctOfTotal = targetHours > 0 ? (m.targetHours / targetHours) * 100 : 0;
            const pctLabel =
              pctOfTotal >= 1
                ? `${Number(pctOfTotal.toFixed(1))}%`
                : `${Number(pctOfTotal.toFixed(2))}%`;

            return (
              <div key={m.id} className="group flex items-start">
                <div className="relative flex flex-col items-center w-28 sm:w-32 px-1.5 text-center">
                  {/* Delete button on hover */}
                  <button
                    type="button"
                    onClick={() => onDeleteMilestone(m.id)}
                    aria-label={dict.deleteProjBtn}
                    className="absolute -top-1 right-1 opacity-0 group-hover:opacity-100 focus:opacity-100 p-0.5 rounded bg-white text-slate-400 hover:text-red-600 shadow-xs border border-slate-200 transition-opacity z-10"
                  >
                    <X className="w-3 h-3" />
                  </button>

                  {/* Node + Connecting Line */}
                  <div className="relative flex items-center justify-center w-full h-6">
                    {idx > 0 && (
                      <div
                        className={`absolute left-0 right-1/2 h-0.5 ${
                          isCompleted || isNext ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                      />
                    )}
                    {!isLast && (
                      <div
                        className={`absolute left-1/2 right-0 h-0.5 ${
                          isCompleted ? 'bg-emerald-500' : 'bg-slate-200'
                        }`}
                      />
                    )}
                    {isLast && (
                      <div className="absolute left-1/2 right-0 flex items-center justify-end pr-0.5">
                        <div
                          className={`w-full h-0.5 ${
                            isCompleted ? 'bg-emerald-500' : 'bg-slate-200'
                          }`}
                        />
                        <ChevronRight
                          className={`w-3.5 h-3.5 -ml-1.5 shrink-0 ${
                            isCompleted ? 'text-emerald-500' : 'text-slate-300'
                          }`}
                        />
                      </div>
                    )}

                    <div
                      className={`relative z-10 w-5 h-5 rounded-full flex items-center justify-center border-2 transition-colors ${
                        isCompleted
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : isNext
                            ? 'bg-white border-blue-600 ring-4 ring-blue-100'
                            : 'bg-white border-slate-300'
                      }`}
                    >
                      {isCompleted ? (
                        <Check className="w-3 h-3 stroke-[3]" />
                      ) : isNext ? (
                        <span className="w-2 h-2 rounded-full bg-blue-600" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                      )}
                    </div>
                  </div>

                  {/* Labels below node */}
                  <div
                    className={`mt-1.5 text-[11px] font-bold leading-tight truncate w-full ${
                      isCompleted
                        ? 'text-emerald-800'
                        : isNext
                          ? 'text-blue-700'
                          : 'text-slate-700'
                    }`}
                    title={m.title}
                  >
                    {m.title}
                  </div>
                  <div className="mt-0.5 text-[10px] font-mono tabular-nums text-slate-500 whitespace-nowrap">
                    {m.targetHours.toLocaleString(dict.locale)}
                    {dict.unitHourShort} · {pctLabel}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
