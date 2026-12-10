import type { Inventory, PersistedState } from './types';
import { makeTask } from './factory';
import { today } from '../utils/date';
import { emptyGym, normalizeGym } from '../game/gym';
import { emptyBoss, normalizeBoss } from '../game/bosses';

export const STATE_VERSION = 7;

const GOAL_METRICS = ['actions', 'xp', 'gym', 'focus', 'journal', 'perfect', 'boss', 'level'] as const;

export function defaults(): PersistedState {
  const key = today();
  return {
    version: STATE_VERSION,
    profile: {
      name: 'Héroe',
      title: 'title_novato',
      avatar: { skin: '#f2c49a', hair: '#3d2c22', outfit: null },
      class: 'warrior',
      level: 1,
      xp: 0,
      hp: 50,
      maxHp: 50,
      mana: 30,
      maxMana: 30,
      gold: 100,
      gems: 0,
      perfectStreak: 0,
      bestPerfectStreak: 0,
      combo: 0,
      bestCombo: 0,
      criticalStreak: 0,
      shield: 0,
      goldBuffTasks: 0,
      xpBoostTasks: 0,
      streakShield: 0,
      critBoost: 0,
      challengeClaimed: null,
      challengeStreak: 0,
      bestChallengeStreak: 0,
      lastCron: key,
      lastLogin: key,
      createdAt: Date.now(),
    },
    tasks: [],
    inventory: {
      eggs: {},
      potions: {},
      food: {},
      healthPotions: 1,
      manaPotions: 1,
      consumables: { health: 1, mana: 1 },
      gearOwned: [],
      equipped: { head: null, armor: null, shield: null, weapon: null },
      pets: [],
      mounts: [],
      activePet: null,
      activeMount: null,
    },
    history: [],
    logs: [],
    quests: [],
    goals: [],
    achievements: [],
    settings: {
      theme: 'pixel',
      sound: true,
      volume: 0.5,
      animations: true,
      cronHour: 0,
      showFloats: true,
      density: 'comfortable',
      notify: false,
      notifyHour: 20,
      vacation: false,
      lastBackup: null,
      onboarded: true,
    },
    gym: emptyGym(),
    boss: emptyBoss(),
    journal: [],
  };
}

export function starterState(): PersistedState {
  const state = defaults();
  state.settings.onboarded = false;
  state.tasks = [
    makeTask({ type: 'habit', text: 'Beber un vaso de agua', notes: 'Pequeño gesto, gran efecto.', difficulty: 'easy', tags: ['salud'] }),
    makeTask({ type: 'daily', text: 'Hacer 10 flexiones', difficulty: 'medium', tags: ['salud'] }),
    makeTask({ type: 'todo', text: 'Leer 20 páginas', difficulty: 'easy', tags: ['mente'], dueDate: null }),
    makeTask({ type: 'reward', text: 'Un capítulo de serie', cost: 20 }),
    makeTask({ type: 'habit', text: 'Comer algo dulce', notes: 'Hábito negativo: resta salud.', difficulty: 'medium', tags: ['salud'] }),
  ];
  return state;
}

export function isPersisted(raw: any): raw is PersistedState {
  return Boolean(raw && typeof raw === 'object' && raw.profile && Array.isArray(raw.tasks));
}

export function normalizeState(raw: any): PersistedState {
  const base = defaults();
  if (!isPersisted(raw)) return base;
  const inv: Partial<Inventory> = raw.inventory || {};
  const consumables = {
    health: inv.healthPotions ?? 0,
    mana: inv.manaPotions ?? 0,
    ...(inv.consumables || {}),
  };
  const rawProfile = (raw.profile || {}) as Partial<typeof base.profile>;
  const profile = {
    ...base.profile,
    ...rawProfile,
    avatar: { ...base.profile.avatar, ...(rawProfile.avatar || {}) },
  };
  return {
    version: STATE_VERSION,
    profile,
    tasks: raw.tasks.map((t: any) => makeTask(t)),
    inventory: {
      ...base.inventory,
      ...inv,
      eggs: { ...base.inventory.eggs, ...(inv.eggs || {}) },
      potions: { ...base.inventory.potions, ...(inv.potions || {}) },
      food: { ...base.inventory.food, ...(inv.food || {}) },
      consumables,
      equipped: { ...base.inventory.equipped, ...(inv.equipped || {}) },
      pets: Array.isArray(inv.pets) ? inv.pets : [],
      mounts: Array.isArray(inv.mounts) ? inv.mounts : [],
    },
    history: Array.isArray(raw.history) ? raw.history : [],
    logs: Array.isArray(raw.logs) ? raw.logs : [],
    quests: Array.isArray(raw.quests) ? raw.quests : [],
    goals: Array.isArray(raw.goals)
      ? raw.goals
          .filter((g: any) => g && typeof g === 'object' && typeof g.title === 'string' && g.title.trim())
          .map((g: any) => ({
            id: String(g.id || Math.random().toString(36).slice(2)),
            title: String(g.title).trim(),
            notes: typeof g.notes === 'string' ? g.notes : '',
            metric: GOAL_METRICS.includes(g.metric) ? g.metric : 'actions',
            target: Math.max(1, Number(g.target) || 1),
            startDate: typeof g.startDate === 'string' ? g.startDate : today(),
            deadline: typeof g.deadline === 'string' ? g.deadline : null,
            baseline: Number(g.baseline) || 0,
            claimedAt: g.claimedAt ? Number(g.claimedAt) : null,
            rewardXp: Math.max(0, Number(g.rewardXp) || 0),
            rewardGold: Math.max(0, Number(g.rewardGold) || 0),
            rewardGems: Math.max(0, Number(g.rewardGems) || 0),
            createdAt: Number(g.createdAt) || Date.now(),
          }))
      : [],
    achievements: Array.isArray(raw.achievements) ? raw.achievements : [],
    settings: { ...base.settings, ...(raw.settings || {}) },
    gym: normalizeGym(raw.gym),
    boss: normalizeBoss(raw.boss),
    journal: Array.isArray(raw.journal)
      ? raw.journal
          .filter((e: any) => e && typeof e === 'object' && typeof e.text === 'string')
          .map((e: any) => ({
            id: String(e.id || Math.random().toString(36).slice(2)),
            date: String(e.date || today()),
            mood: Math.max(1, Math.min(5, Number(e.mood) || 3)),
            energy: Math.max(1, Math.min(5, Number(e.energy) || 3)),
            text: String(e.text),
            tags: Array.isArray(e.tags) ? e.tags.filter((t: any) => typeof t === 'string') : [],
            createdAt: Number(e.createdAt) || Date.now(),
          }))
      : [],
  };
}

export function serializeState(state: PersistedState): string {
  return JSON.stringify({ ...state, version: STATE_VERSION }, null, 2);
}
