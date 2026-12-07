import type { ClassId, Difficulty } from '../store/types';

export const DIFFICULTY: Record<Difficulty, { label: string; xp: number; gold: number; damage: number; stars: number }> = {
  trivial: { label: 'Trivial', xp: 2, gold: 1, damage: 1, stars: 1 },
  easy: { label: 'Fácil', xp: 5, gold: 3, damage: 3, stars: 2 },
  medium: { label: 'Media', xp: 10, gold: 6, damage: 6, stars: 3 },
  hard: { label: 'Difícil', xp: 20, gold: 12, damage: 10, stars: 4 },
};

export const CLASSES: Record<ClassId, { name: string; tagline: string; color: string; emoji: string }> = {
  warrior: { name: 'Guerrero', tagline: 'Fuerza, resistencia y críticos', color: '#e74c3c', emoji: '⚔️' },
  mage: { name: 'Mago', tagline: 'Poder arcano y mana', color: '#5b8def', emoji: '✨' },
  rogue: { name: 'Pícaro', tagline: 'Oro, suerte y evasión', color: '#27ae60', emoji: '🗡️' },
  cleric: { name: 'Clérigo', tagline: 'Curación y protección', color: '#f1c40f', emoji: '🔆' },
};

export function xpToNext(level: number): number {
  return 50 + (level - 1) * 25;
}

export function levelProgress(level: number, xp: number): number {
  const need = xpToNext(level);
  return Math.max(0, Math.min(100, Math.round((xp / need) * 100)));
}
