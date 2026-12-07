import type { Task, RepeatRule } from '../store/types';

export const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;

export function dateKey(input: Date | number = Date.now()): string {
  const d = input instanceof Date ? input : new Date(input);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseKey(key: string): Date {
  return new Date(`${key}T12:00:00`);
}

export function addDays(key: string, n: number): string {
  const d = parseKey(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

export function diffDays(from: string, to: string): number {
  return Math.round((parseKey(to).getTime() - parseKey(from).getTime()) / 86400000);
}

export function gameNow(cronHour = 0): Date {
  return new Date(Date.now() - cronHour * 3600000);
}

export function today(cronHour = 0): string {
  return dateKey(gameNow(cronHour));
}

export function weekdayIndex(key: string): number {
  return parseKey(key).getDay();
}

export function isScheduled(task: Task, key: string): boolean {
  if (task.everyXDays > 0) {
    const diff = diffDays(task.startDate, key);
    return diff >= 0 && diff % task.everyXDays === 0;
  }
  return Boolean(task.repeat[WEEKDAYS[weekdayIndex(key)]]);
}

export function emptyRepeat(): RepeatRule {
  return {
    monday: true, tuesday: true, wednesday: true, thursday: true,
    friday: true, saturday: false, sunday: false,
  };
}

export function prettyDate(key: string | null): string {
  if (!key) return 'Sin fecha';
  const d = parseKey(key);
  return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

export function relativeDue(key: string | null): { text: string; tone: string } {
  if (!key) return { text: '', tone: '' };
  const days = diffDays(today(), key);
  if (days < 0) return { text: `Atrasada ${Math.abs(days)} d`, tone: 'late' };
  if (days === 0) return { text: 'Hoy', tone: 'soon' };
  if (days === 1) return { text: 'Mañana', tone: 'soon' };
  return { text: `En ${days} d`, tone: '' };
}
