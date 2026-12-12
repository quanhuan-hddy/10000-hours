import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Project } from '../types/dashboard';

interface EditProjectsModalProps {
  isOpen: boolean;
  projects: Project[];
  dict: TranslationDict;
  onClose: () => void;
  onAddProject: (name: string, dailyMins: number, totalHours: number) => void;
  onUpdateProject: (id: string, name: string, dailyMins: number, totalHours: number) => void;
  onDeleteProject: (id: string) => void;
}

interface ProjectDraft {
  name: string;
  dailyMins: string;
  totalHours: string;
}

function computeForecast(remainingMinutes: number, dailyMins: number, locale: string) {
  if (dailyMins <= 0 || remainingMinutes <= 0) return null;
  const days = Math.ceil(remainingMinutes / dailyMins);
  const years = (days / 365).toFixed(1);
  const estDate = new Date();
  estDate.setDate(estDate.getDate() + days);
  return {
    daysStr: days.toLocaleString(locale),
    years,
    dateStr: estDate.toLocaleDateString(locale),
  };
}

export function EditProjectsModal({
  isOpen,
  projects,
  dict,
  onClose,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
}: EditProjectsModalProps) {
  const [newName, setNewName] = useState('');
  const [newDaily, setNewDaily] = useState('60');
  const [newTotalHours, setNewTotalHours] = useState('10000');
  const [drafts, setDrafts] = useState<Record<string, ProjectDraft>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const nextDrafts: Record<string, ProjectDraft> = {};
    projects.forEach((p) => {
      nextDrafts[p.id] = {
        name: p.name,
        dailyMins: String(p.goalTargetMinutes || p.dailyTime || 60),
        totalHours: String(Math.round((p.targetTotalMinutes || 600000) / 60)),
      };
    });
    setDrafts(nextDrafts);
    setConfirmDeleteId(null);
  }, [isOpen, projects]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const daily = Math.max(1, parseInt(newDaily, 10) || 60);
    const total = Math.max(1, parseInt(newTotalHours, 10) || 10000);
    onAddProject(trimmed, daily, total);
    setNewName('');
    setNewDaily('60');
    setNewTotalHours('10000');
  };

  const updateDraft = (id: string, field: keyof ProjectDraft, value: string) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...(prev[id] || { name: '', dailyMins: '60', totalHours: '10000' }),
        [field]: value,
      },
    }));
  };

  const handleSaveRow = (id: string) => {
    const draft = drafts[id];
    if (!draft) return;
    const trimmed = draft.name.trim();
    if (!trimmed) return;
    const daily = Math.max(1, parseInt(draft.dailyMins, 10) || 60);
    const total = Math.max(1, parseInt(draft.totalHours, 10) || 10000);
    onUpdateProject(id, trimmed, daily, total);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-projects-modal-title"
        className="bg-white rounded-xl border border-slate-200 shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <h3 id="edit-projects-modal-title" className="text-base font-bold text-slate-900">
            {dict.modalTitle}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={dict.doneModalBtn}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {/* Add New Project Form */}
          <form
            onSubmit={handleAddSubmit}
            className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3"
          >
            <h4 className="text-xs font-bold text-slate-700">{dict.addProjectHeading}</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {dict.lblNewName}
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="English, Piano..."
                  className="w-full text-sm border border-slate-300 rounded-lg px-3 py-1.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {dict.lblNewDaily}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newDaily}
                  onChange={(e) => setNewDaily(e.target.value)}
                  className="w-full font-mono text-sm border border-slate-300 rounded-lg px-3 py-1.5 bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  {dict.lblNewTotal}
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newTotalHours}
                  onChange={(e) => setNewTotalHours(e.target.value)}
                  className="w-full font-mono text-sm border border-slate-300 rounded-lg px-3 py-1.5 bg-white text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>
            </div>

            {(() => {
              const parsedDaily = parseInt(newDaily, 10);
              const parsedTotalHours = parseInt(newTotalHours, 10);
              const finishForecast =
                parsedDaily > 0 && parsedTotalHours > 0
                  ? computeForecast(parsedTotalHours * 60, parsedDaily, dict.locale)
                  : null;
              if (!finishForecast) return null;

              const previewMilestones = dict.defaultMilestones
                .filter((m) => m.targetHours <= parsedTotalHours)
                .slice(0, 4);

              return (
                <div className="bg-white rounded-lg border border-slate-200 p-3 space-y-2 text-xs">
                  <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                    {dict.projPreviewTitle}
                  </div>
                  <div className="font-semibold text-slate-800">
                    {dict.projPreviewFinish(
                      finishForecast.daysStr,
                      finishForecast.years,
                      finishForecast.dateStr
                    )}
                  </div>
                  {previewMilestones.length > 0 && (
                    <div className="space-y-1.5 pt-1 border-t border-slate-100">
                      <div className="text-[11px] text-slate-500">
                        {dict.projPreviewMilestonesLabel}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {previewMilestones.map((m) => {
                          const mForecast = computeForecast(
                            m.targetHours * 60,
                            parsedDaily,
                            dict.locale
                          );
                          if (!mForecast) return null;
                          return (
                            <span
                              key={m.targetHours}
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-50 border border-slate-200 text-[11px] text-slate-700"
                            >
                              <span className="font-semibold text-slate-900">
                                {dict.projPreviewMilestoneLabel(
                                  m.targetHours.toLocaleString(dict.locale)
                                )}
                              </span>
                              <span className="text-slate-400">·</span>
                              <span className="font-mono text-slate-500">
                                {dict.projPreviewMilestoneEta(mForecast.daysStr, mForecast.dateStr)}
                              </span>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{dict.addProjSubmit}</span>
              </button>
            </div>
          </form>

          {/* Existing Projects List */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700">{dict.existingProjectsHeading}</h4>

            {!projects.length ? (
              <p className="text-xs text-slate-400 py-4 text-center">{dict.noProjectTitle}</p>
            ) : (
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {projects.map((p) => {
                  const draft = drafts[p.id] || {
                    name: p.name,
                    dailyMins: String(p.goalTargetMinutes || p.dailyTime || 60),
                    totalHours: String(Math.round((p.targetTotalMinutes || 600000) / 60)),
                  };
                  const recordDays = Object.keys(p.dailyRecords || {}).length;
                  const loggedMins = Object.values(p.dailyRecords || {}).reduce(
                    (s, v) => s + (Number(v) || 0),
                    0
                  );
                  const draftDaily = parseInt(draft.dailyMins, 10);
                  const draftTotalHours = parseInt(draft.totalHours, 10);
                  const remMins =
                    draftTotalHours > 0 ? Math.max(0, draftTotalHours * 60 - loggedMins) : 0;
                  const rowForecast =
                    draftDaily > 0 && draftTotalHours > 0 && remMins > 0
                      ? computeForecast(remMins, draftDaily, dict.locale)
                      : null;
                  const isConfirming = confirmDeleteId === p.id;

                  return (
                    <div key={p.id} className="p-4 bg-white space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 flex-1">
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              {dict.lblNewName}
                            </label>
                            <input
                              type="text"
                              value={draft.name}
                              onChange={(e) => updateDraft(p.id, 'name', e.target.value)}
                              className="w-full text-xs sm:text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              {dict.lblNewDaily}
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={draft.dailyMins}
                              onChange={(e) => updateDraft(p.id, 'dailyMins', e.target.value)}
                              className="w-full font-mono text-xs sm:text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-slate-500 mb-1">
                              {dict.lblNewTotal}
                            </label>
                            <input
                              type="number"
                              min={1}
                              value={draft.totalHours}
                              onChange={(e) => updateDraft(p.id, 'totalHours', e.target.value)}
                              className="w-full font-mono text-xs sm:text-sm border border-slate-200 rounded-lg px-2.5 py-1.5 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-600"
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleSaveRow(p.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                          >
                            {dict.saveProjBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(isConfirming ? null : p.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{dict.deleteProjBtn}</span>
                          </button>
                        </div>
                      </div>

                      {draftDaily > 0 && draftTotalHours > 0 && (
                        remMins === 0 ? (
                          <div className="text-[11px] text-emerald-700 font-medium">
                            {dict.forecastDone}
                          </div>
                        ) : rowForecast ? (
                          <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                            {dict.projPreviewRemaining(
                              rowForecast.daysStr,
                              rowForecast.years,
                              rowForecast.dateStr
                            )}
                          </div>
                        ) : null
                      )}

                      {isConfirming && (
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-red-100 bg-red-50/70 -mx-4 -mb-4 px-4 py-3">
                          <p className="text-xs font-medium text-red-800">
                            {dict.confirmDeleteProj(p.name, recordDays)}
                          </p>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                            >
                              {dict.cancelBtn}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProject(p.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                            >
                              {dict.confirmDeleteBtn}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {dict.doneModalBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
