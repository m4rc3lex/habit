import type { GymSessionEntry, GymState, MuscleId, MuscleState } from '../store/types';
import { diffDays } from '../utils/date';

export interface MuscleDef {
  id: MuscleId;
  name: string;
  side: 'front' | 'back';
}

export const MUSCLES: MuscleDef[] = [
  { id: 'traps', name: 'Trapecio', side: 'back' },
  { id: 'shoulders', name: 'Hombros', side: 'front' },
  { id: 'chest', name: 'Pecho', side: 'front' },
  { id: 'back', name: 'Espalda', side: 'back' },
  { id: 'biceps', name: 'Bíceps', side: 'front' },
  { id: 'triceps', name: 'Tríceps', side: 'back' },
  { id: 'forearms', name: 'Antebrazos', side: 'front' },
  { id: 'abs', name: 'Abdomen', side: 'front' },
  { id: 'glutes', name: 'Glúteos', side: 'back' },
  { id: 'quads', name: 'Cuádriceps', side: 'front' },
  { id: 'hamstrings', name: 'Femorales', side: 'back' },
  { id: 'calves', name: 'Gemelos', side: 'back' },
];

export const MUSCLE_IDS = MUSCLES.map((m) => m.id);

export const MUSCLE_NAMES: Record<MuscleId, string> = MUSCLES.reduce((acc, m) => {
  acc[m.id] = m.name;
  return acc;
}, {} as Record<MuscleId, string>);

export function emptyMuscle(): MuscleState {
  return { xp: 0, level: 1, volume: 0, sessions: 0, lastTrained: null };
}

export function emptyGym(): GymState {
  const muscles = {} as Record<MuscleId, MuscleState>;
  MUSCLE_IDS.forEach((id) => { muscles[id] = emptyMuscle(); });
  return { muscles, routines: [], sessions: [], activeSession: null, sessionStartedAt: null };
}

export function normalizeGym(raw: any): GymState {
  const base = emptyGym();
  if (!raw || typeof raw !== 'object') return base;
  const muscles = {} as Record<MuscleId, MuscleState>;
  MUSCLE_IDS.forEach((id) => { muscles[id] = { ...base.muscles[id], ...(raw.muscles?.[id] || {}) }; });
  const fixEntries = (session: any) => session && {
    ...session,
    entries: Array.isArray(session.entries)
      ? session.entries.map((e: any) => ({ ...e, done: e.done ?? (e.setsDone ?? 0) >= (e.sets ?? 0), setsDone: e.setsDone ?? 0 }))
      : [],
  };
  return {
    muscles,
    routines: Array.isArray(raw.routines) ? raw.routines : [],
    sessions: Array.isArray(raw.sessions) ? raw.sessions.map(fixEntries) : [],
    activeSession: raw.activeSession ? fixEntries(raw.activeSession) : null,
    sessionStartedAt: raw.sessionStartedAt || null,
  };
}

export function xpForNextMuscleLevel(level: number): number {
  return 100 * level;
}

export function gainMuscleXp(muscle: MuscleState, xp: number, volume: number, date: string): MuscleState {
  let level = muscle.level;
  let current = muscle.xp + xp;
  while (current >= xpForNextMuscleLevel(level)) {
    current -= xpForNextMuscleLevel(level);
    level += 1;
  }
  return {
    level,
    xp: current,
    volume: muscle.volume + volume,
    sessions: muscle.sessions + 1,
    lastTrained: date,
  };
}

export function entryXp(entry: GymSessionEntry): number {
  if (!entry.setsDone) return 0;
  return Math.max(1, Math.round(entry.setsDone * entry.reps * (1 + entry.weight / 25) * 1.5));
}

export function sessionXpByMuscle(entries: GymSessionEntry[]): Partial<Record<MuscleId, number>> {
  const result: Partial<Record<MuscleId, number>> = {};
  entries.forEach((entry) => {
    result[entry.muscle] = (result[entry.muscle] || 0) + entryXp(entry);
  });
  return result;
}

export function muscleScore(muscle: MuscleState, date: string): number {
  const days = muscle.lastTrained ? diffDays(muscle.lastTrained, date) : 999;
  const recency = muscle.lastTrained ? Math.max(-20, 16 - days * 2) : -18;
  return Math.max(0, Math.min(100, Math.round(
    muscle.level * 7 + Math.min(30, muscle.xp / 12) + Math.min(25, muscle.volume / 25) + recency,
  )));
}

export function scoreColor(score: number): string {
  return `hsl(${Math.round(Math.max(0, Math.min(100, score)) * 1.2)}, 68%, 48%)`;
}

export function weaknessRanking(gym: GymState, date: string): { id: MuscleId; score: number; name: string }[] {
  return MUSCLES.map((m) => ({ id: m.id, name: m.name, score: muscleScore(gym.muscles[m.id], date) }))
    .sort((a, b) => a.score - b.score);
}
