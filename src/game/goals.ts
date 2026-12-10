import type { Goal, GoalMetric, PersistedState } from '../store/types';
import { buildReportRange } from './report';

export interface GoalMetricInfo {
  id: GoalMetric;
  label: string;
  unit: string;
  icon: string;
  hint: string;
  preset: number;
}

export const GOAL_METRICS: GoalMetricInfo[] = [
  { id: 'actions', label: 'Tareas completadas', unit: 'tareas', icon: '✅', hint: 'Cuenta cada hábito, diaria o pendiente que completes.', preset: 30 },
  { id: 'xp', label: 'XP ganada', unit: 'XP', icon: '⭐', hint: 'Experiencia total conseguida con tareas, enfoque y recompensas.', preset: 500 },
  { id: 'gym', label: 'Sesiones de gimnasio', unit: 'sesiones', icon: '🏋️', hint: 'Sesiones de entrenamiento terminadas.', preset: 12 },
  { id: 'focus', label: 'Minutos de enfoque', unit: 'min', icon: '⏱️', hint: 'Tiempo acumulado en bloques de enfoque.', preset: 300 },
  { id: 'journal', label: 'Entradas de diario', unit: 'entradas', icon: '📔', hint: 'Reflexiones escritas en el diario.', preset: 10 },
  { id: 'perfect', label: 'Días perfectos', unit: 'días', icon: '🌟', hint: 'Días en los que completaste todas tus diarias.', preset: 7 },
  { id: 'boss', label: 'Daño a jefes', unit: 'daño', icon: '⚔️', hint: 'Daño total infligido a los jefes.', preset: 1000 },
  { id: 'level', label: 'Niveles ganados', unit: 'niveles', icon: '📈', hint: 'Niveles subidos desde que creaste la meta.', preset: 5 },
];

export const metricInfo = (id: GoalMetric): GoalMetricInfo =>
  GOAL_METRICS.find((m) => m.id === id) || GOAL_METRICS[0];

/** Progreso actual de una meta, calculado desde el estado del juego. */
export function goalProgress(s: PersistedState, goal: Goal, todayKey: string): number {
  if (goal.metric === 'level') {
    return Math.max(0, s.profile.level - goal.baseline);
  }
  if (goal.metric === 'journal') {
    return s.journal.filter((e) => e.date >= goal.startDate && e.date <= todayKey).length;
  }
  if (goal.metric === 'actions') {
    return s.tasks.reduce((total, t) => total
      + t.history.filter((h) => h.date >= goal.startDate && h.date <= todayKey && h.xp > 0).length, 0);
  }
  const report = buildReportRange(s, goal.startDate, todayKey);
  switch (goal.metric) {
    case 'xp': return report.xp;
    case 'gym': return report.gymSessions;
    case 'focus': return report.focusMinutes;
    case 'perfect': return report.perfectDays;
    case 'boss': return report.bossDamage;
    default: return 0;
  }
}

/** Porcentaje redondeado y limitado a 100 para barras de progreso. */
export function goalPercent(current: number, target: number): number {
  if (target <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((current / target) * 100)));
}
