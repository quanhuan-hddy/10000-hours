import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { Project } from '../types/dashboard';
import { formatMinutesReadable } from '../utils/analytics';

interface EditProjectsModalProps {
  isOpen: boolean;
  projects: Project[];
  initialNewName?: string;
  dict: TranslationDict;
  onClose: () => void;
  onAddProject: (name: string, dailyMins: number, totalHours: number) => void;
  onUpdateProject: (id: string, name: string, dailyMins: number, totalHours: number) => void;
  onDeleteProject: (id: string) => void;
}

const PROJECT_STRIPE_COLORS = [
  'bg-blue-600',
  'bg-emerald-600',
  'bg-amber-500',
  'bg-red-500',
] as const;

const DAILY_PRESETS = [30, 60, 120] as const;
const TOTAL_PRESETS = [100, 1000, 10000] as const;

function computeForecast(remainingMinutes: number, dailyMins: number, locale: string) {
  if (dailyMins <= 0 || remainingMinutes <= 0) return null;
  const days = Math.ceil(remainingMinutes / dailyMins);
  const yearsNum = days / 365;
  const estDate = new Date();
  estDate.setDate(estDate.getDate() + days);
  const mm = String(estDate.getMonth() + 1).padStart(2, '0');
  const yyyy = estDate.getFullYear();
  return {
    days,
    daysStr: days.toLocaleString(locale),
    yearsNum,
    yearsStr: yearsNum.toLocaleString(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    }),
    dateStr: estDate.toLocaleDateString(locale),
    mmYyyy: `${mm}/${yyyy}`,
  };
}

export function EditProjectsModal({
  isOpen,
  projects,
  initialNewName,
  dict,
  onClose,
  onAddProject,
  onUpdateProject,
  onDeleteProject,
}: EditProjectsModalProps) {
  const [selectedId, setSelectedId] = useState<string | 'new'>('new');
  const [mobileView, setMobileView] = useState<'list' | 'form'>('list');
  const [formName, setFormName] = useState('');
  const [formDaily, setFormDaily] = useState('60');
  const [formTotalHours, setFormTotalHours] = useState('10000');
  const [customDailyOpen, setCustomDailyOpen] = useState(false);
  const [customTotalOpen, setCustomTotalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const loadProjectIntoForm = useCallback((p: Project, switchMobileToForm: boolean) => {
    const daily = p.goalTargetMinutes || p.dailyTime || 60;
    const total = Math.round((p.targetTotalMinutes || 600000) / 60);
    setSelectedId(p.id);
    setFormName(p.name);
    setFormDaily(String(daily));
    setFormTotalHours(String(total));
    setCustomDailyOpen(!DAILY_PRESETS.includes(daily as (typeof DAILY_PRESETS)[number]));
    setCustomTotalOpen(!TOTAL_PRESETS.includes(total as (typeof TOTAL_PRESETS)[number]));
    setConfirmDelete(false);
    if (switchMobileToForm) {
      setMobileView('form');
    }
  }, []);

  const loadNewForm = useCallback((presetName = '') => {
    setSelectedId('new');
    setFormName(presetName);
    setFormDaily('60');
    setFormTotalHours('10000');
    setCustomDailyOpen(false);
    setCustomTotalOpen(false);
    setConfirmDelete(false);
    setMobileView('form');
  }, []);

  // Initialize when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (projects.length === 0 || (initialNewName && initialNewName.trim().length > 0)) {
      loadNewForm(initialNewName || '');
    } else {
      loadProjectIntoForm(projects[0], false);
      setMobileView('list');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialNewName]);

  // Keep selectedId valid if projects list changes (e.g. after deletion)
  useEffect(() => {
    if (!isOpen || selectedId === 'new') return;
    const stillExists = projects.some((p) => p.id === selectedId);
    if (!stillExists) {
      if (projects.length > 0) {
        loadProjectIntoForm(projects[0], false);
        setMobileView('list');
      } else {
        loadNewForm('');
      }
    }
  }, [isOpen, projects, selectedId, loadProjectIntoForm, loadNewForm]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeEditProject =
    selectedId !== 'new' ? projects.find((p) => p.id === selectedId) ?? null : null;

  const parsedDaily = parseInt(formDaily, 10);
  const parsedTotalHours = parseInt(formTotalHours, 10);

  const loggedMinutes = activeEditProject
    ? Object.values(activeEditProject.dailyRecords || {}).reduce(
        (s, v) => s + (Number(v) || 0),
        0
      )
    : 0;

  const remainingMinutes =
    parsedTotalHours > 0 ? Math.max(0, parsedTotalHours * 60 - loggedMinutes) : 0;

  const activeForecast =
    parsedDaily > 0 && parsedTotalHours > 0 && remainingMinutes > 0
      ? computeForecast(remainingMinutes, parsedDaily, dict.locale)
      : null;

  const isLongHorizon =
    activeForecast !== null &&
    activeForecast.yearsNum > 15 &&
    parsedTotalHours >= 10000;

  const alt1000Forecast =
    isLongHorizon && parsedDaily > 0
      ? computeForecast(Math.max(0, 1000 * 60 - loggedMinutes), parsedDaily, dict.locale)
      : null;

  const upcomingMilestones =
    parsedDaily > 0 && parsedTotalHours > 0
      ? dict.defaultMilestones
          .filter((m) => m.targetHours <= parsedTotalHours && m.targetHours * 60 > loggedMinutes)
          .slice(0, 4)
      : [];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = formName.trim();
    if (!trimmed) return;
    const daily = Math.max(1, parseInt(formDaily, 10) || 60);
    const total = Math.max(1, parseInt(formTotalHours, 10) || 10000);

    if (selectedId === 'new') {
      onAddProject(trimmed, daily, total);
      onClose();
    } else {
      onUpdateProject(selectedId, trimmed, daily, total);
      setMobileView('list');
    }
  };

  const dailyPresetOptions = [
    { mins: 30, label: dict.projPreset30m },
    { mins: 60, label: dict.projPreset1h },
    { mins: 120, label: dict.projPreset2h },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end md:items-center justify-center md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-projects-modal-title"
        className="bg-white w-full md:max-w-3xl rounded-t-2xl md:rounded-2xl border border-slate-200 shadow-2xl max-h-[90vh] flex flex-col md:flex-row overflow-hidden"
      >
        {/* Left Pane: Project List */}
        <div
          className={`flex flex-col w-full md:w-[300px] lg:w-[320px] shrink-0 md:border-r md:border-slate-200 bg-slate-50/70 max-h-[90vh] ${
            mobileView === 'form' ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="px-5 py-4 border-b border-slate-200/80 flex items-center justify-between gap-3 bg-white">
            <h3 id="edit-projects-modal-title" className="text-base font-bold text-slate-900">
              {dict.projListTitle}
            </h3>
            <button
              type="button"
              onClick={onClose}
              aria-label={dict.doneModalBtn}
              className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-2.5 overflow-y-auto flex-1">
            {!projects.length ? (
              <p className="text-xs text-slate-400 py-8 text-center">{dict.noProjectTitle}</p>
            ) : (
              projects.map((p, idx) => {
                const pDaily = p.goalTargetMinutes || p.dailyTime || 60;
                const pTargetHours = Math.round((p.targetTotalMinutes || 600000) / 60);
                const pLoggedMins = Object.values(p.dailyRecords || {}).reduce(
                  (s, v) => s + (Number(v) || 0),
                  0
                );
                const pLoggedHours = pLoggedMins / 60;
                const pRemMins = Math.max(0, pTargetHours * 60 - pLoggedMins);
                const pPct = pTargetHours > 0 ? Math.min(100, (pLoggedHours / pTargetHours) * 100) : 0;
                const pForecast = computeForecast(pRemMins, pDaily, dict.locale);
                const isSelected = selectedId === p.id;
                const stripeColor = PROJECT_STRIPE_COLORS[idx % PROJECT_STRIPE_COLORS.length];

                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => loadProjectIntoForm(p, true)}
                    className={`relative overflow-hidden w-full text-left pl-4 pr-3.5 py-3 rounded-xl border bg-white transition-all ${
                      isSelected
                        ? 'md:border-slate-900 md:ring-1 md:ring-slate-900/10 border-slate-200 shadow-xs'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`absolute left-0 top-0 bottom-0 w-1 ${stripeColor}`}
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900 truncate">{p.name}</span>
                      <span className="inline-flex items-center gap-0.5 text-[11px] font-medium text-slate-500 shrink-0">
                        <span>{dict.projCardPerDay(formatMinutesReadable(pDaily, dict))}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                      </span>
                    </div>

                    <div className="mt-2 w-full h-1 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${stripeColor}`}
                        style={{ width: `${Math.max(pPct, pLoggedMins > 0 ? 2 : 0)}%` }}
                      />
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-500">
                      <span>
                        {dict.projCardLogged(
                          pLoggedHours.toLocaleString(dict.locale, { maximumFractionDigits: 1 }),
                          pTargetHours.toLocaleString(dict.locale)
                        )}
                      </span>
                      <span>
                        {pForecast ? dict.projCardEtaShort(pForecast.mmYyyy) : dict.forecastDone}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="p-4 border-t border-slate-200/80 bg-white pb-[max(1rem,env(safe-area-inset-bottom))] md:pb-4">
            <button
              type="button"
              onClick={() => loadNewForm('')}
              className={`w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors ${
                selectedId === 'new'
                  ? 'md:bg-slate-900 md:text-white bg-slate-900 text-white'
                  : 'bg-slate-900 text-white hover:bg-slate-800 md:bg-white md:text-slate-800 md:border md:border-slate-200 md:hover:bg-slate-50'
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>{dict.addProjectHeading}</span>
            </button>
          </div>
        </div>

        {/* Right Pane: Add / Edit Form */}
        <div
          className={`flex-1 flex flex-col bg-white min-w-0 max-h-[90vh] ${
            mobileView === 'list' ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {projects.length > 0 && (
                <button
                  type="button"
                  onClick={() => setMobileView('list')}
                  aria-label={dict.projBackToList}
                  className="md:hidden inline-flex items-center gap-1 px-2 py-1 -ml-1 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>{dict.projBackToList}</span>
                </button>
              )}
              <h4 className="text-base font-bold text-slate-900 truncate">
                {selectedId === 'new' ? dict.addProjectHeading : dict.projEditTitle}
              </h4>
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
            className="p-5 overflow-y-auto space-y-4 flex-1 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pb-5"
          >
            {/* Project Name */}
            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1.5">
                {dict.lblNewName}
              </label>
              <input
                type="text"
                required
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                placeholder="English, Piano, Deutsch..."
                className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            {/* Daily Goal Presets */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500">
                {dict.projDailyLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                {dailyPresetOptions.map(({ mins, label }) => {
                  const active = !customDailyOpen && parsedDaily === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setFormDaily(String(mins));
                        setCustomDailyOpen(false);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setCustomDailyOpen(true)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    customDailyOpen
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {dict.projPresetOther}
                </button>
              </div>

              {customDailyOpen && (
                <div className="relative">
                  <input
                    type="number"
                    min={1}
                    max={1440}
                    required
                    value={formDaily}
                    onChange={(e) => setFormDaily(e.target.value)}
                    className="w-full font-mono text-sm border border-slate-200 rounded-xl pl-3.5 pr-16 py-2 bg-slate-50 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                    {dict.unitMinWord}
                  </span>
                </div>
              )}
            </div>

            {/* Total Goal Presets */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-slate-500">
                {dict.projTotalLabel}
              </label>
              <div className="flex flex-wrap gap-2">
                {TOTAL_PRESETS.map((hrs) => {
                  const active = !customTotalOpen && parsedTotalHours === hrs;
                  return (
                    <button
                      key={hrs}
                      type="button"
                      onClick={() => {
                        setFormTotalHours(String(hrs));
                        setCustomTotalOpen(false);
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold border transition-colors ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {hrs.toLocaleString(dict.locale)}
                      {dict.unitHourShort}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setCustomTotalOpen(true)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    customTotalOpen
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {dict.projPresetOther}
                </button>
              </div>

              {customTotalOpen && (
                <div className="relative">
                  <input
                    type="number"
                    min={1}
                    required
                    value={formTotalHours}
                    onChange={(e) => setFormTotalHours(e.target.value)}
                    className="w-full font-mono text-sm border border-slate-200 rounded-xl pl-3.5 pr-16 py-2 bg-slate-50 text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 pointer-events-none">
                    {dict.unitHourWord}
                  </span>
                </div>
              )}
            </div>

            {/* Forecast + Neutral Estimated Milestones */}
            {parsedDaily > 0 && parsedTotalHours > 0 && (
              <div
                className={`rounded-xl border p-3.5 space-y-2.5 text-xs ${
                  remainingMinutes === 0
                    ? 'bg-emerald-50/70 border-emerald-200'
                    : isLongHorizon
                      ? 'bg-amber-50/80 border-amber-200/80'
                      : 'bg-slate-50 border-slate-200'
                }`}
              >
                {remainingMinutes === 0 ? (
                  <div className="font-semibold text-emerald-800">{dict.forecastDone}</div>
                ) : activeForecast ? (
                  isLongHorizon && alt1000Forecast ? (
                    <div className="space-y-1">
                      <div className="font-bold text-slate-900">
                        {dict.projForecastYearsTitle(
                          activeForecast.yearsStr,
                          activeForecast.dateStr
                        )}
                      </div>
                      <p className="text-[11px] text-amber-800 leading-relaxed">
                        {dict.projForecastLongTip(alt1000Forecast.yearsStr)}
                      </p>
                    </div>
                  ) : (
                    <div className="font-semibold text-slate-800">
                      {selectedId === 'new'
                        ? dict.projPreviewFinish(
                            activeForecast.daysStr,
                            activeForecast.yearsStr,
                            activeForecast.dateStr
                          )
                        : dict.projPreviewRemaining(
                            activeForecast.daysStr,
                            activeForecast.yearsStr,
                            activeForecast.dateStr
                          )}
                    </div>
                  )
                ) : null}

                {upcomingMilestones.length > 0 && (
                  <div className="space-y-1.5 pt-2 border-t border-slate-200/70">
                    <div className="text-[11px] font-medium text-slate-500">
                      {dict.projPreviewMilestonesLabel}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {upcomingMilestones.map((m) => {
                        const mRemMins = Math.max(0, m.targetHours * 60 - loggedMinutes);
                        const mForecast = computeForecast(mRemMins, parsedDaily, dict.locale);
                        if (!mForecast) return null;
                        return (
                          <span
                            key={m.targetHours}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-slate-200 text-[11px] text-slate-700"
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
            )}

            {/* Primary Save / Add Button */}
            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors"
            >
              {selectedId === 'new' ? dict.addProjSubmit : dict.projSaveChangesBtn}
            </button>

            {/* Subtle Delete Option (only when editing existing project) */}
            {activeEditProject && (
              <div className="pt-1">
                {!confirmDelete ? (
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="text-xs font-medium text-red-600 hover:text-red-700 py-1 px-2 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      {dict.projDeleteLinkBtn}
                    </button>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2.5">
                    <p className="text-xs font-medium text-red-800">
                      {dict.confirmDeleteProj(
                        activeEditProject.name,
                        Object.keys(activeEditProject.dailyRecords || {}).length
                      )}
                    </p>
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors"
                      >
                        {dict.cancelBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteProject(activeEditProject.id);
                          setConfirmDelete(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors"
                      >
                        {dict.confirmDeleteBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
