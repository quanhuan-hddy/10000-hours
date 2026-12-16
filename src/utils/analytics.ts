import type { TranslationDict } from '../i18n/translations';
import type { DisplayUnit, Language, Project, RangeFilter, TimelineDay } from '../types/dashboard';

export function generateId(): string {
  if (typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID().toUpperCase();
  }
  return 'XXXXXXXX-XXXX-4XXX-YXXX-XXXXXXXXXXXX'.replace(/[XY]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'X' ? r : (r & 0x3) | 0x8;
    return v.toString(16).toUpperCase();
  });
}

export function parseDateStr(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function formatDateStr(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDisplayDate(str: string, lang: Language): string {
  const [y, m, d] = str.split('-');
  if (lang === 'de') return `${d}.${m}.${y}`;
  if (lang === 'en') return `${m}/${d}/${y}`;
  return `${d}/${m}/${y}`;
}

export function formatShortReadableDate(str: string, lang: Language): string {
  const dt = parseDateStr(str);
  const locale = lang === 'de' ? 'de-DE' : lang === 'en' ? 'en-US' : 'vi-VN';
  return dt.toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatMinutesReadable(mins: number, dict: TranslationDict): string {
  const m = Math.round(mins);
  if (m < 60) return `${m} ${dict.unitMinWord}`;
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return rem > 0
    ? `${h}${dict.unitHourShort} ${rem}${dict.unitMinShort}`
    : `${h} ${dict.unitHourWord}`;
}

export function convertUnit(mins: number, displayUnit: DisplayUnit): number {
  return displayUnit === 'hours' ? +(mins / 60).toFixed(2) : Math.round(mins);
}

export function getUnitLabel(displayUnit: DisplayUnit, dict: TranslationDict): string {
  return displayUnit === 'hours' ? dict.unitHourWord : dict.unitMinWord;
}

export function getISOWeekKey(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function getPendingMinutes(elapsedSec: number): number {
  if (elapsedSec < 5) return 0;
  return Math.max(1, Math.round(elapsedSec / 60));
}

export function getSortedProjects(projects: Project[]): Project[] {
  return [...projects].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

export function buildTimeline(project: Project, fillMissing = true): TimelineDay[] {
  const records = project.dailyRecords || {};
  const keys = Object.keys(records).sort();
  if (!keys.length) return [];

  if (!fillMissing) {
    return keys.map((k) => ({
      dateStr: k,
      date: parseDateStr(k),
      minutes: Number(records[k]) || 0,
      hasRecord: true,
    }));
  }

  const start = parseDateStr(keys[0]);
  const end = parseDateStr(keys[keys.length - 1]);
  const list: TimelineDay[] = [];
  const cur = new Date(start);

  while (cur <= end) {
    const ds = formatDateStr(cur);
    const hasRecord = Object.prototype.hasOwnProperty.call(records, ds);
    list.push({
      dateStr: ds,
      date: new Date(cur),
      minutes: hasRecord ? Number(records[ds]) || 0 : 0,
      hasRecord,
    });
    cur.setDate(cur.getDate() + 1);
  }
  return list;
}

export function filterByRange(timeline: TimelineDay[], rangeVal: RangeFilter): TimelineDay[] {
  if (!timeline.length || rangeVal === 'all') return timeline;
  const lastDate = timeline[timeline.length - 1].date;

  if (rangeVal === 'month') {
    const ym = `${lastDate.getFullYear()}-${String(lastDate.getMonth() + 1).padStart(2, '0')}`;
    return timeline.filter((item) => item.dateStr.startsWith(ym));
  }

  const days = parseInt(rangeVal, 10);
  const cutoff = new Date(lastDate);
  cutoff.setDate(cutoff.getDate() - (days - 1));
  return timeline.filter((item) => item.date >= cutoff);
}

export function computeStreaks(fullTimeline: TimelineDay[]): { current: number; longest: number } {
  if (!fullTimeline.length) return { current: 0, longest: 0 };

  let longest = 0;
  let temp = 0;
  for (const item of fullTimeline) {
    if (item.minutes > 0) {
      temp++;
      if (temp > longest) longest = temp;
    } else {
      temp = 0;
    }
  }

  let current = 0;
  for (let i = fullTimeline.length - 1; i >= 0; i--) {
    if (fullTimeline[i].minutes > 0) current++;
    else break;
  }

  return { current, longest };
}
