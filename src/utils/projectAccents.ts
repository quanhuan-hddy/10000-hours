export interface ProjectAccent {
  stripe: string;
  activeCard: string;
  idleCard: string;
  hoursText: string;
}

const IDLE_CARD_CLASS =
  'bg-slate-50/90 border-slate-200 text-slate-500 hover:bg-white hover:text-slate-800';

export const PROJECT_ACCENTS: readonly ProjectAccent[] = [
  {
    stripe: 'bg-blue-600',
    activeCard: 'bg-blue-50 border-blue-500 text-slate-900 shadow-xs ring-1 ring-blue-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-blue-700',
  },
  {
    stripe: 'bg-emerald-600',
    activeCard: 'bg-emerald-50 border-emerald-500 text-slate-900 shadow-xs ring-1 ring-emerald-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-emerald-700',
  },
  {
    stripe: 'bg-amber-500',
    activeCard: 'bg-amber-50 border-amber-500 text-slate-900 shadow-xs ring-1 ring-amber-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-amber-700',
  },
  {
    stripe: 'bg-red-500',
    activeCard: 'bg-red-50 border-red-500 text-slate-900 shadow-xs ring-1 ring-red-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-red-700',
  },
  {
    stripe: 'bg-violet-600',
    activeCard: 'bg-violet-50 border-violet-500 text-slate-900 shadow-xs ring-1 ring-violet-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-violet-700',
  },
  {
    stripe: 'bg-cyan-600',
    activeCard: 'bg-cyan-50 border-cyan-500 text-slate-900 shadow-xs ring-1 ring-cyan-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-cyan-700',
  },
  {
    stripe: 'bg-pink-600',
    activeCard: 'bg-pink-50 border-pink-500 text-slate-900 shadow-xs ring-1 ring-pink-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-pink-700',
  },
  {
    stripe: 'bg-indigo-600',
    activeCard: 'bg-indigo-50 border-indigo-500 text-slate-900 shadow-xs ring-1 ring-indigo-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-indigo-700',
  },
  {
    stripe: 'bg-teal-600',
    activeCard: 'bg-teal-50 border-teal-500 text-slate-900 shadow-xs ring-1 ring-teal-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-teal-700',
  },
  {
    stripe: 'bg-orange-500',
    activeCard: 'bg-orange-50 border-orange-500 text-slate-900 shadow-xs ring-1 ring-orange-500/20',
    idleCard: IDLE_CARD_CLASS,
    hoursText: 'text-orange-700',
  },
];

export function getProjectAccent(index: number): ProjectAccent {
  const len = PROJECT_ACCENTS.length;
  return PROJECT_ACCENTS[((index % len) + len) % len];
}
