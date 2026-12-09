import type { PersistedState } from '../store/types';
import { dateKey } from '../utils/date';

export type ChallengeGoal = 'actions' | 'habits' | 'dailies' | 'todos' | 'xp' | 'gym' | 'focus';

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  goal: ChallengeGoal;
  target: number;
  rewardGold: number;
  rewardXp: number;
  rewardGem: number;
  icon: string;
}

const TEMPLATES: DailyChallenge[] = [
  { id: 'actions3', title: 'Tres golpes', description: 'Completa 3 acciones hoy', goal: 'actions', target: 3, rewardGold: 40, rewardXp: 30, rewardGem: 0, icon: '⚡' },
  { id: 'actions5', title: 'Día productivo', description: 'Completa 5 acciones hoy', goal: 'actions', target: 5, rewardGold: 70, rewardXp: 50, rewardGem: 1, icon: '🔥' },
  { id: 'habits2', title: 'Buenos hábitos', description: 'Registra 2 hábitos positivos hoy', goal: 'habits', target: 2, rewardGold: 35, rewardXp: 30, rewardGem: 0, icon: '🔁' },
  { id: 'dailies2', title: 'Rutina cumplida', description: 'Completa 2 diarias hoy', goal: 'dailies', target: 2, rewardGold: 45, rewardXp: 35, rewardGem: 0, icon: '📆' },
  { id: 'todos2', title: 'Cabeza despejada', description: 'Completa 2 pendientes hoy', goal: 'todos', target: 2, rewardGold: 45, rewardXp: 35, rewardGem: 0, icon: '✅' },
  { id: 'xp30', title: 'Chispa de XP', description: 'Gana 30 XP hoy', goal: 'xp', target: 30, rewardGold: 50, rewardXp: 40, rewardGem: 0, icon: '⭐' },
  { id: 'gym1', title: 'Sesión exprés', description: 'Completa una sesión de gimnasio hoy', goal: 'gym', target: 1, rewardGold: 55, rewardXp: 45, rewardGem: 0, icon: '🏋️' },
  { id: 'focus25', title: 'Mente enfocada', description: 'Acumula 25 minutos de enfoque hoy', goal: 'focus', target: 25, rewardGold: 60, rewardXp: 50, rewardGem: 1, icon: '⏱️' },
];

function hash(date: string): number {
  let h = 0;
  for (let i = 0; i < date.length; i += 1) h = (h * 31 + date.charCodeAt(i)) >>> 0;
  return h;
}

export function challengeFor(date: string): DailyChallenge {
  return TEMPLATES[hash(date) % TEMPLATES.length];
}

export function focusMinutesOn(s: PersistedState, date: string): number {
  return s.logs
    .filter((l) => l.date === date && l.text.startsWith('Enfoque:'))
    .reduce((n, l) => n + (Number(l.text.match(/(\d+)/)?.[1]) || 0), 0);
}

export function challengeProgress(s: PersistedState, date: string): number {
  const challenge = challengeFor(date);
  const actions = s.tasks.reduce(
    (n, t) => n + t.history.filter((h) => h.date === date && h.text !== 'Recompensa comprada').length,
    0,
  ) + s.gym.sessions.filter((x) => x.date === date).length;
  switch (challenge.goal) {
    case 'actions':
      return Math.min(challenge.target, actions);
    case 'habits':
      return Math.min(challenge.target, s.tasks.reduce(
        (n, t) => n + t.history.filter((h) => h.date === date && h.text.startsWith('Hábito +')).length,
        0,
      ));
    case 'dailies':
      return Math.min(challenge.target, s.tasks.filter((t) => t.type === 'daily' && t.completedDates.includes(date)).length);
    case 'todos':
      return Math.min(challenge.target, s.tasks.filter((t) => t.type === 'todo' && t.completedAt && dateKey(t.completedAt) === date).length);
    case 'xp':
      return Math.min(challenge.target, s.history.find((h) => h.date === date)?.xp || 0);
    case 'gym':
      return Math.min(challenge.target, s.gym.sessions.filter((x) => x.date === date).length);
    case 'focus':
      return Math.min(challenge.target, focusMinutesOn(s, date));
    default:
      return 0;
  }
}

export function focusSessionsOn(s: PersistedState, date: string): number {
  return s.logs.filter((l) => l.date === date && l.text.startsWith('Enfoque:')).length;
}

export function totalFocusMinutes(s: PersistedState): number {
  return s.logs
    .filter((l) => l.text.startsWith('Enfoque:'))
    .reduce((n, l) => n + (Number(l.text.match(/(\d+)/)?.[1]) || 0), 0);
}
