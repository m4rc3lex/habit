import type { PersistedState } from '../store/types';
import { addDays } from '../utils/date';
import { focusMinutesOn } from './challenge';

export interface PeriodReport {
  days: number;
  xp: number;
  actions: number;
  gold: number;
  gymSessions: number;
  focusMinutes: number;
  bossDamage: number;
  activeDays: number;
  perfectDays: number;
}

function inRange(date: string, from: string, to: string): boolean {
  return date >= from && date <= to;
}

function daysBetween(from: string, to: string): number {
  const a = new Date(`${from}T12:00:00`).getTime();
  const b = new Date(`${to}T12:00:00`).getTime();
  return Math.max(1, Math.round((b - a) / 86400000) + 1);
}

export function buildReportRange(s: PersistedState, from: string, to: string): PeriodReport {
  let xp = 0;
  let actions = 0;
  let gold = 0;
  const active = new Set<string>();
  let perfectDays = 0;

  s.history.forEach((h) => {
    if (!inRange(h.date, from, to)) return;
    xp += h.xp;
    actions += h.completed;
    if (h.xp > 0 || h.completed > 0) active.add(h.date);
    if (h.perfect) perfectDays += 1;
  });

  s.tasks.forEach((t) => {
    t.history.forEach((h) => {
      if (!inRange(h.date, from, to)) return;
      if (h.text === 'Recompensa comprada') return;
      gold += h.gold;
      if (h.xp > 0) active.add(h.date);
    });
  });

  const gymSessions = s.gym.sessions.filter((x) => inRange(x.date, from, to)).length;
  s.gym.sessions.forEach((x) => { if (inRange(x.date, from, to)) active.add(x.date); });

  let focusMinutes = 0;
  const days = daysBetween(from, to);
  for (let i = 0; i < days; i += 1) {
    const date = addDays(to, -i);
    if (date < from) break;
    const mins = focusMinutesOn(s, date);
    if (mins > 0) active.add(date);
    focusMinutes += mins;
  }

  const bossDamage = s.boss.log
    .filter((l) => inRange(l.date, from, to) && l.amount > 0)
    .reduce((n, l) => n + l.amount, 0);

  return {
    days,
    xp,
    actions,
    gold,
    gymSessions,
    focusMinutes,
    bossDamage,
    activeDays: active.size,
    perfectDays,
  };
}

export function buildReport(s: PersistedState, days: number, todayKey: string): PeriodReport {
  return buildReportRange(s, addDays(todayKey, -(days - 1)), todayKey);
}

export function previousReport(s: PersistedState, days: number, todayKey: string): PeriodReport {
  return buildReportRange(s, addDays(todayKey, -(days * 2 - 1)), addDays(todayKey, -days));
}

export function delta(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return Math.round(((current - previous) / previous) * 100);
}
