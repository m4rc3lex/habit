import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type {
  Bonuses,
} from '../game/shop';
import { itemById, SETS, SHOP } from '../game/shop';
import { emptyGym, entryXp, gainMuscleXp, sessionXpByMuscle, weaknessRanking } from '../game/gym';
import { DIFFICULTY, xpToNext } from '../game/constants';
import { SKILLS, type Skill } from '../game/skills';
import { ACHIEVEMENTS, type Achievement } from '../game/achievements';
import { QUEST_TEMPLATES } from '../game/quests';
import { FOOD_VALUE, petName } from '../game/pets';
import { bossDamage, spawnBoss } from '../game/bosses';
import { challengeFor, challengeProgress } from '../game/challenge';
import { goalProgress, metricInfo } from '../game/goals';
import { addDays, diffDays, isScheduled, prettyDate, today } from '../utils/date';
import { uid } from '../utils/id';
import { makeTask } from './factory';
import { defaults, isPersisted, normalizeState, serializeState, starterState, STATE_VERSION } from './migrations';
import type {
  AvatarStyle,
  BossState,
  ClassId,
  DailySnapshot,
  GymExercise,
  GymRoutine,
  GymSession,
  MuscleId,
  FloatText,
  GearSlot,
  Goal,
  GoalMetric,
  Inventory,
  JournalEntry,
  LogEntry,
  PersistedState,
  Profile,
  Quest,
  Settings,
  Task,
  TaskType,
  Toast,
} from './types';

interface RuntimeState extends PersistedState {
  toasts: Toast[];
  floats: FloatText[];
}

export interface GameState extends RuntimeState {
  addTask: (input: Partial<Task> & { type: TaskType; text: string }) => void;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  moveTask: (id: string, direction: -1 | 1) => void;
  toggleArchive: (id: string) => void;
  toggleChecklist: (taskId: string, itemId: string) => void;
  scoreHabit: (id: string, dir: 'up' | 'down') => void;
  completeDaily: (id: string) => void;
  uncompleteDaily: (id: string) => void;
  completeTodo: (id: string) => void;
  uncompleteTodo: (id: string) => void;
  buyReward: (id: string) => void;
  buyItem: (itemId: string) => void;
  equipGear: (slot: GearSlot, itemId: string | null) => void;
  hatch: (eggKey: string, potionKey: string) => void;
  feedPet: (index: number, foodKey: string) => void;
  selectPet: (index: number | null) => void;
  selectMount: (id: string | null) => void;
  useSkill: (id: string) => void;
  useConsumable: (key: string) => void;
  addRoutine: (routine: Omit<GymRoutine, 'id' | 'createdAt'>) => void;
  updateRoutine: (id: string, patch: Partial<GymRoutine>) => void;
  deleteRoutine: (id: string) => void;
  startSession: (routineId: string) => void;
  setSetsDone: (exerciseId: string, done: number) => void;
  setExerciseDone: (exerciseId: string, done: boolean) => void;
  completeAllExercises: () => void;
  finishSession: (note?: string) => void;
  cancelSession: () => void;
  setClass: (id: ClassId) => void;
  setTitle: (id: string | null) => void;
  setAvatar: (patch: Partial<AvatarStyle>) => void;
  claimChallenge: () => void;
  awardFocus: (minutes: number) => void;
  addGoal: (input: {
    title: string;
    notes?: string;
    metric: GoalMetric;
    target: number;
    deadline?: string | null;
    rewardXp?: number;
    rewardGold?: number;
    rewardGems?: number;
  }) => void;
  deleteGoal: (id: string) => void;
  claimGoal: (id: string) => void;
  addJournalEntry: (input: { mood: number; energy: number; text: string; tags?: string[]; date?: string }) => void;
  deleteJournalEntry: (id: string) => void;
  runCron: () => void;
  updateSettings: (patch: Partial<Settings>) => void;
  setProfileName: (name: string) => void;
  acceptQuest: (templateId: string) => void;
  abandonQuest: (id: string) => void;
  exportData: () => string;
  importData: (json: string) => boolean;
  resetAll: () => void;
  pushToast: (title: string, body: string, kind?: Toast['kind']) => void;
  dismissToast: (id: string) => void;
  clearFloat: (id: string) => void;
}

// ---------- helpers ----------

export function gearBonuses(inv: Inventory): Bonuses {
  const total: Bonuses = { xp: 0, gold: 0, hp: 0, mana: 0 };
  Object.values(inv.equipped).forEach((id) => {
    if (!id) return;
    const item = itemById(id);
    if (!item?.bonuses) return;
    Object.entries(item.bonuses).forEach(([k, v]) => {
      total[k as keyof Bonuses] = (total[k as keyof Bonuses] || 0) + (v || 0);
    });
  });
  SETS.forEach((set) => {
    if (set.items.every((id) => inv.gearOwned.includes(id)) && set.items.every((id) => Object.values(inv.equipped).includes(id))) {
      Object.entries(set.bonus).forEach(([k, v]) => {
        total[k as keyof Bonuses] = (total[k as keyof Bonuses] || 0) + (v || 0);
      });
    }
  });
  if (inv.activePet !== null && inv.activePet !== undefined && inv.pets[inv.activePet]) {
    total.xp += 5;
  }
  if (inv.activeMount && inv.mounts.includes(inv.activeMount)) {
    total.gold += 5;
  }
  return total;
}

function logEntry(kind: LogEntry['kind'], text: string, date: string, amount?: number): LogEntry {
  return { id: uid(), date, time: Date.now(), text, kind, amount };
}

function addLogs(logs: LogEntry[], entries: LogEntry[]): LogEntry[] {
  return [...entries, ...logs].slice(0, 600);
}

function updateSnapshot(history: DailySnapshot[], date: string, patch: Partial<DailySnapshot>): DailySnapshot[] {
  const idx = history.findIndex((h) => h.date === date);
  if (idx === -1) {
    return [...history, { date, xp: 0, gold: 0, hp: 0, completed: 0, perfect: false, ...patch }].slice(-400);
  }
  const next = [...history];
  next[idx] = { ...next[idx], ...patch };
  return next;
}

function applyXp(p: Profile, delta: number): { profile: Profile; gained: number; levelUps: number } {
  let xp = Math.max(0, p.xp + delta);
  let level = p.level;
  let levelUps = 0;
  let levelDowns = 0;
  while (xp >= xpToNext(level)) {
    xp -= xpToNext(level);
    level += 1;
    levelUps += 1;
  }
  while (xp < 0 && level > 1) {
    level -= 1;
    xp += xpToNext(level);
    levelDowns += 1;
  }
  const profile: Profile = { ...p, xp, level };
  if (levelUps > 0) {
    profile.maxHp += 5 * levelUps;
    profile.maxMana += 5 * levelUps;
    profile.hp = Math.min(profile.maxHp, profile.hp + 15 * levelUps);
    profile.mana = profile.maxMana;
    profile.gems += levelUps;
  }
  if (levelDowns > 0) {
    profile.maxHp = Math.max(40, profile.maxHp - 5 * levelDowns);
    profile.maxMana = Math.max(20, profile.maxMana - 5 * levelDowns);
    profile.hp = Math.min(profile.hp, profile.maxHp);
    profile.mana = Math.min(profile.mana, profile.maxMana);
  }
  return { profile, gained: delta, levelUps };
}

function applyDamage(p: Profile, amount: number): { profile: Profile; actual: number; fainted: boolean } {
  const shieldUsed = Math.min(p.shield, amount);
  const rest = amount - shieldUsed;
  let hp = p.hp - rest;
  const fainted = hp <= 0;
  if (fainted) hp = 0;
  const profile: Profile = { ...p, shield: p.shield - shieldUsed, hp };
  if (fainted) {
    profile.xp = Math.floor(profile.xp * 0.9);
    profile.combo = 0;
  }
  return { profile, actual: rest, fainted };
}

function heal(p: Profile, amount: number): Profile {
  return { ...p, hp: Math.min(p.maxHp, Math.max(0, p.hp + amount)) };
}

function restoreMana(p: Profile, amount: number): Profile {
  return { ...p, mana: Math.min(p.maxMana, Math.max(0, p.mana + amount)) };
}

function advanceQuests(
  quests: Quest[],
  goalType: Quest['goalType'],
  amount: number,
): { quests: Quest[]; finished: Quest[] } {
  const finished: Quest[] = [];
  const next = quests.map((q) => {
    if (q.completedAt || q.goalType !== goalType) return q;
    const progress = Math.min(q.target, q.progress + amount);
    const done = progress >= q.target;
    const updated = { ...q, progress, completedAt: done ? new Date().toISOString() : null };
    if (done) finished.push(updated);
    return updated;
  });
  return { quests: next, finished };
}

function addFloat(floats: FloatText[], text: string, kind: FloatText['kind']): FloatText[] {
  return [...floats, { id: uid(), text, kind }].slice(-12);
}

interface FinalizeResult {
  achievements: string[];
  profile: Profile;
  logs: LogEntry[];
  toasts: Toast[];
}

function finalize(next: PersistedState, base: RuntimeState): FinalizeResult {
  const newly: Achievement[] = ACHIEVEMENTS.filter((a) => !next.achievements.includes(a.id) && a.test(next));
  if (!newly.length) {
    return { achievements: next.achievements, profile: next.profile, logs: next.logs, toasts: [] };
  }
  return {
    achievements: [...next.achievements, ...newly.map((a) => a.id)],
    profile: { ...next.profile, gems: next.profile.gems + newly.length },
    logs: addLogs(next.logs, newly.map((a) => logEntry('achievement', `Logro: ${a.name}`, today(next.settings.cronHour)))),
    toasts: newly.map((a) => ({ id: uid(), title: `🏆 ${a.name}`, body: a.description, kind: 'achievement' as const })),
  };
}

function toast(title: string, body: string, kind: Toast['kind']): Toast {
  return { id: uid(), title, body, kind };
}

function pickPersisted(s: PersistedState): PersistedState {
  return {
    version: STATE_VERSION,
    profile: s.profile,
    tasks: s.tasks,
    inventory: s.inventory,
    history: s.history,
    logs: s.logs,
    quests: s.quests,
    goals: s.goals,
    achievements: s.achievements,
    settings: s.settings,
    gym: s.gym,
    boss: s.boss,
    journal: s.journal,
  };
}

function questRewards(p: Profile, q: Quest): Profile {
  const boosted = applyXp(p, q.rewardXp);
  return {
    ...boosted.profile,
    gold: boosted.profile.gold + q.rewardGold,
    gems: boosted.profile.gems + q.rewardGem,
  };
}

interface BossHitResult {
  boss: BossState;
  profile: Profile;
  logs: LogEntry[];
  toasts: Toast[];
}

/** Aplica daño al jefe activo y resuelve su derrota, recompensas y relevo. */
function hitBoss(boss: BossState, profile: Profile, xp: number, date: string): BossHitResult {
  if (!boss.active || xp <= 0) return { boss, profile, logs: [], toasts: [] };
  const amount = bossDamage(xp);
  const active = { ...boss.active, hp: Math.max(0, boss.active.hp - amount) };
  const log = [...boss.log, { id: uid(), date, amount, text: `${active.name}: −${amount} HP` }].slice(-120);
  let p = profile;
  const logs: LogEntry[] = [];
  const toasts: Toast[] = [];
  let next: BossState = { ...boss, active, totalDamage: boss.totalDamage + amount, log };
  if (active.hp <= 0) {
    const xpRes = applyXp(p, active.rewardXp);
    p = {
      ...xpRes.profile,
      gold: xpRes.profile.gold + active.rewardGold,
      gems: xpRes.profile.gems + active.rewardGems,
    };
    logs.push(logEntry('xp', `¡Jefe derrotado: ${active.name}!`, date, active.rewardXp));
    logs.push(logEntry('gold', `Recompensa de ${active.name}`, date, active.rewardGold));
    toasts.push(toast('⚔️ ¡Jefe derrotado!', `${active.name} ha caído. +${active.rewardGold} oro · +${active.rewardXp} XP · +${active.rewardGems} gemas.`, 'achievement'));
    if (xpRes.levelUps > 0) toasts.push(toast('¡Subida de nivel!', `Ahora eres nivel ${p.level}.`, 'level'));
    const defeated = [...boss.defeated, active.templateId];
    const spawned = spawnBoss(defeated);
    next = { active: spawned, defeated, totalDamage: next.totalDamage, log };
    toasts.push(toast('👹 Nuevo jefe', `${spawned.name} · ${spawned.maxHp} HP. Sigue completando tareas para derrotarlo.`, 'info'));
  }
  return { boss: next, profile: p, logs, toasts };
}

// ---------- store ----------

const baseState = starterState();

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      ...baseState,
      toasts: [],
      floats: [],

      addTask: (input) => set((s) => ({ tasks: [...s.tasks, makeTask(input)] })),

      updateTask: (id, patch) => set((s) => ({
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),

      deleteTask: (id) => set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) })),

      moveTask: (id, direction) => set((s) => {
        const task = s.tasks.find((t) => t.id === id);
        if (!task) return {};
        const sameType = s.tasks.filter((t) => t.type === task.type && t.archived === task.archived);
        const position = sameType.findIndex((t) => t.id === id);
        const neighbour = sameType[position + direction];
        if (!neighbour) return {};
        const tasks = [...s.tasks];
        const a = tasks.findIndex((t) => t.id === id);
        const b = tasks.findIndex((t) => t.id === neighbour.id);
        [tasks[a], tasks[b]] = [tasks[b], tasks[a]];
        return { tasks };
      }),

      toggleArchive: (id) => set((s) => ({
        tasks: s.tasks.map((t) => (t.id === id ? { ...t, archived: !t.archived } : t)),
      })),

      toggleChecklist: (taskId, itemId) => set((s) => ({
        tasks: s.tasks.map((t) => t.id === taskId
          ? { ...t, checklist: t.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)) }
          : t),
      })),

      scoreHabit: (id, dir) => set((s) => {
        const task = s.tasks.find((t) => t.id === id);
        if (!task) return {};
        const b = gearBonuses(s.inventory);
        const date = today(s.settings.cronHour);
        const positive = dir === 'up';
        const base = DIFFICULTY[task.difficulty];
        const comboMult = positive ? 1 + Math.min(s.profile.combo, 10) * 0.05 : 1;
        const crit = positive && (s.profile.critBoost > 0 || (task.up + 1) % 7 === 0);
        const boosted = positive && s.profile.xpBoostTasks > 0;
        const gainedXp = positive ? Math.round(base.xp * comboMult * (crit ? 2 : 1) * (boosted ? 2 : 1)) : 0;
        const gainedGold = positive ? Math.round(base.gold * comboMult) : 0;
        let p = s.profile;
        let xpResult = { profile: p, gained: 0, levelUps: 0 };
        if (positive) xpResult = applyXp(p, gainedXp + b.xp);
        p = xpResult.profile;
        if (positive) {
          p = {
            ...p,
            gold: p.gold + gainedGold + b.gold,
            combo: p.combo + 1,
            criticalStreak: crit ? p.criticalStreak + 1 : 0,
            critBoost: crit && s.profile.critBoost > 0 ? s.profile.critBoost - 1 : p.critBoost,
            xpBoostTasks: boosted ? s.profile.xpBoostTasks - 1 : p.xpBoostTasks,
          };
          p = restoreMana(p, 2);
          if (p.combo > p.bestCombo) p.bestCombo = p.combo;
          if (p.goldBuffTasks > 0) p = { ...p, gold: p.gold + gainedGold, goldBuffTasks: p.goldBuffTasks - 1 };
        } else {
          const dmg = applyDamage(p, base.damage + 0);
          p = { ...dmg.profile, combo: 0, criticalStreak: 0 };
          if (dmg.fainted) p = applyXp(p, -Math.floor(p.xp * 0.1)).profile;
        }
        const hit = positive
          ? hitBoss(s.boss, p, xpResult.gained, date)
          : { boss: s.boss, profile: p, logs: [] as LogEntry[], toasts: [] as Toast[] };
        p = hit.profile;
        const tasks = s.tasks.map((t) => t.id === id
          ? {
              ...t,
              up: t.up + (positive ? 1 : 0),
              down: t.down + (positive ? 0 : 1),
              streak: positive ? t.streak + 1 : 0,
              history: [...t.history, { date, xp: xpResult.gained, gold: positive ? gainedGold : 0, hp: p.hp, text: positive ? 'Hábito +' : 'Hábito −' }],
            }
          : t);
        let q = advanceQuests(s.quests, 'habits', positive ? 1 : 0);
        const finished: Quest[] = [...q.finished];
        let logs = addLogs(s.logs, [logEntry(positive ? 'xp' : 'damage', `${positive ? '+' : '−'} ${task.text}`, date, positive ? xpResult.gained : base.damage), ...hit.logs]);
        if (xpResult.levelUps > 0) {
          logs = addLogs(logs, [logEntry('level', `¡Nivel ${p.level} alcanzado!`, date)]);
          const levelQuests = advanceQuests(q.quests, 'levels', xpResult.levelUps);
          q = levelQuests;
          finished.push(...levelQuests.finished);
        }
        finished.forEach((fq) => { p = questRewards(p, fq); });
        let toasts: Toast[] = [...s.toasts, ...hit.toasts];
        if (xpResult.levelUps > 0) toasts.push(toast('¡Subida de nivel!', `Ahora eres nivel ${p.level}. ¡Sigue así!`, 'level'));
        finished.forEach((fq) => toasts.push(toast('🎯 Misión cumplida', fq.title, 'success')));
        let floats = s.floats;
        if (positive) {
          floats = addFloat(floats, `+${xpResult.gained} XP`, 'xp');
          floats = addFloat(floats, `+${gainedGold} oro`, 'gold');
        } else {
          floats = addFloat(floats, `−${base.damage} HP`, 'damage');
        }
        if (crit) floats = addFloat(floats, '¡CRÍTICO!', 'xp');
        const next: PersistedState = { ...s, profile: p, tasks, logs, quests: q.quests, boss: hit.boss, history: updateSnapshot(s.history, date, { xp: (s.history.find((h) => h.date === date)?.xp || 0) + xpResult.gained, hp: p.hp }) };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          tasks,
          logs: fin.logs,
          quests: q.quests,
          boss: hit.boss,
          achievements: fin.achievements,
          history: next.history,
          toasts: [...toasts, ...fin.toasts].slice(-8),
          floats,
        };
      }),

      completeDaily: (id) => set((s) => {
        const task = s.tasks.find((t) => t.id === id);
        if (!task) return {};
        const date = today(s.settings.cronHour);
        if (task.completedDates.includes(date)) return {};
        const b = gearBonuses(s.inventory);
        const base = DIFFICULTY[task.difficulty];
        const comboMult = 1 + Math.min(s.profile.combo, 10) * 0.05;
        const boosted = s.profile.xpBoostTasks > 0;
        const gainedXp = Math.round(base.xp * comboMult * (boosted ? 2 : 1));
        const gainedGold = Math.round(base.gold * comboMult);
        let p = applyXp(s.profile, gainedXp + b.xp).profile;
        p = { ...p, gold: p.gold + gainedGold + b.gold, combo: p.combo + 1, xpBoostTasks: boosted ? s.profile.xpBoostTasks - 1 : p.xpBoostTasks };
        p = restoreMana(p, 5);
        if (p.combo > p.bestCombo) p.bestCombo = p.combo;
        const hit = hitBoss(s.boss, p, gainedXp, date);
        p = hit.profile;
        const yesterday = addDays(date, -1);
        const continuing = task.completedDates.includes(yesterday);
        const streak = continuing || task.streak === 0 ? task.streak + 1 : 1;
        const tasks = s.tasks.map((t) => t.id === id
          ? {
              ...t,
              streak,
              completedDates: [...t.completedDates, date],
              history: [...t.history, { date, xp: gainedXp, gold: gainedGold, hp: p.hp, text: 'Diaria completada' }],
            }
          : t);
        let q = advanceQuests(s.quests, 'dailies', 1);
        const finished: Quest[] = [...q.finished];
        let logs = addLogs(s.logs, [logEntry('xp', `Diaria: ${task.text}`, date, gainedXp), ...hit.logs]);
        if (p.level > s.profile.level) {
          logs = addLogs(logs, [logEntry('level', `¡Nivel ${p.level} alcanzado!`, date)]);
          const levelQuests = advanceQuests(q.quests, 'levels', p.level - s.profile.level);
          q = levelQuests;
          finished.push(...levelQuests.finished);
        }
        finished.forEach((fq) => { p = questRewards(p, fq); });
        let toasts: Toast[] = [...s.toasts, ...hit.toasts];
        if (streak >= 3) toasts.push(toast(`🔥 Racha de ${streak}`, task.text, 'success'));
        if (p.level > s.profile.level) toasts.push(toast('¡Subida de nivel!', `Ahora eres nivel ${p.level}.`, 'level'));
        finished.forEach((fq) => toasts.push(toast('🎯 Misión cumplida', fq.title, 'success')));
        const next: PersistedState = { ...s, profile: p, tasks, logs, quests: q.quests, boss: hit.boss, history: updateSnapshot(s.history, date, { xp: (s.history.find((h) => h.date === date)?.xp || 0) + gainedXp, hp: p.hp, completed: (s.history.find((h) => h.date === date)?.completed || 0) + 1 }) };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          tasks,
          logs: fin.logs,
          quests: q.quests,
          boss: hit.boss,
          achievements: fin.achievements,
          history: next.history,
          toasts: [...toasts, ...fin.toasts].slice(-8),
          floats: addFloat(addFloat(s.floats, `+${gainedXp} XP`, 'xp'), `+${gainedGold} oro`, 'gold'),
        };
      }),

      uncompleteDaily: (id) => set((s) => {
        const date = today(s.settings.cronHour);
        const task = s.tasks.find((t) => t.id === id);
        if (!task || !task.completedDates.includes(date)) return {};
        const entry = [...task.history].reverse().find((h) => h.date === date);
        const xp = entry?.xp || 0;
        const gold = entry?.gold || 0;
        const p = applyXp({ ...s.profile, gold: Math.max(0, s.profile.gold - gold), combo: Math.max(0, s.profile.combo - 1) }, -xp).profile;
        return {
          profile: p,
          tasks: s.tasks.map((t) => t.id === id
            ? { ...t, completedDates: t.completedDates.filter((d) => d !== date), history: t.history.filter((h) => !(h.date === date && h.text === 'Diaria completada')), streak: Math.max(0, t.streak - 1) }
            : t),
          toasts: [...s.toasts, toast('Diaria desmarcada', 'Se han revertido las recompensas.', 'info')],
        };
      }),

      completeTodo: (id) => set((s) => {
        const task = s.tasks.find((t) => t.id === id);
        if (!task || task.completed) return {};
        const date = today(s.settings.cronHour);
        const b = gearBonuses(s.inventory);
        const base = DIFFICULTY[task.difficulty];
        const boosted = s.profile.xpBoostTasks > 0;
        const gainedXp = (base.xp + b.xp) * (boosted ? 2 : 1);
        const gainedGold = base.gold + b.gold;
        let p = applyXp(s.profile, gainedXp).profile;
        p = { ...p, gold: p.gold + gainedGold, combo: p.combo + 1, xpBoostTasks: boosted ? s.profile.xpBoostTasks - 1 : p.xpBoostTasks };
        p = restoreMana(p, 1);
        if (p.combo > p.bestCombo) p.bestCombo = p.combo;
        const hit = hitBoss(s.boss, p, gainedXp, date);
        p = hit.profile;
        const tasks = s.tasks.map((t) => t.id === id
          ? { ...t, completed: true, completedAt: Date.now(), history: [...t.history, { date, xp: gainedXp, gold: gainedGold, hp: p.hp, text: 'Pendiente completado' }] }
          : t);
        let q = advanceQuests(s.quests, 'todos', 1);
        const finished: Quest[] = [...q.finished];
        let logs = addLogs(s.logs, [logEntry('xp', `Pendiente: ${task.text}`, date, gainedXp), ...hit.logs]);
        if (p.level > s.profile.level) {
          logs = addLogs(logs, [logEntry('level', `¡Nivel ${p.level} alcanzado!`, date)]);
          const levelQuests = advanceQuests(q.quests, 'levels', p.level - s.profile.level);
          q = levelQuests;
          finished.push(...levelQuests.finished);
        }
        finished.forEach((fq) => { p = questRewards(p, fq); });
        const toasts: Toast[] = [...s.toasts, ...hit.toasts];
        if (p.level > s.profile.level) toasts.push(toast('¡Subida de nivel!', `Ahora eres nivel ${p.level}.`, 'level'));
        finished.forEach((fq) => toasts.push(toast('🎯 Misión cumplida', fq.title, 'success')));
        const next: PersistedState = { ...s, profile: p, tasks, logs, quests: q.quests, boss: hit.boss, history: updateSnapshot(s.history, date, { xp: (s.history.find((h) => h.date === date)?.xp || 0) + gainedXp, hp: p.hp, completed: (s.history.find((h) => h.date === date)?.completed || 0) + 1 }) };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          tasks,
          logs: fin.logs,
          quests: q.quests,
          boss: hit.boss,
          achievements: fin.achievements,
          history: next.history,
          toasts: [...toasts, ...fin.toasts].slice(-8),
          floats: addFloat(addFloat(s.floats, `+${gainedXp} XP`, 'xp'), `+${gainedGold} oro`, 'gold'),
        };
      }),

      uncompleteTodo: (id) => set((s) => {
        const task = s.tasks.find((t) => t.id === id);
        if (!task || !task.completed) return {};
        const entry = [...task.history].reverse().find((h) => h.text === 'Pendiente completado');
        const p = applyXp({ ...s.profile, gold: Math.max(0, s.profile.gold - (entry?.gold || 0)), combo: Math.max(0, s.profile.combo - 1) }, -(entry?.xp || 0)).profile;
        return {
          profile: p,
          tasks: s.tasks.map((t) => t.id === id
            ? { ...t, completed: false, completedAt: null, history: t.history.filter((h) => h.text !== 'Pendiente completado' || h.date !== (entry?.date || '')) }
            : t),
        };
      }),

      buyReward: (id) => set((s) => {
        const task = s.tasks.find((t) => t.id === id);
        if (!task || task.type !== 'reward') return {};
        if (s.profile.gold < task.cost) return { toasts: [...s.toasts, toast('Oro insuficiente', `Te faltan ${task.cost - s.profile.gold} de oro.`, 'damage')] };
        const date = today(s.settings.cronHour);
        const p = { ...s.profile, gold: s.profile.gold - task.cost };
        const tasks = s.tasks.map((t) => t.id === id ? { ...t, purchaseCount: t.purchaseCount + 1, history: [...t.history, { date, xp: 0, gold: -task.cost, hp: p.hp, text: 'Recompensa comprada' }] } : t);
        const next: PersistedState = { ...s, profile: p, tasks, logs: addLogs(s.logs, [logEntry('purchase', `Recompensa: ${task.text}`, date, -task.cost)]) };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          tasks,
          logs: fin.logs,
          achievements: fin.achievements,
          toasts: [...s.toasts, toast('🎁 Recompensa conseguida', task.text, 'success'), ...fin.toasts].slice(-8),
        };
      }),

      buyItem: (itemId) => set((s) => {
        const item = itemById(itemId);
        if (!item) return {};
        if (s.profile.level < (item.level || 1)) return { toasts: [...s.toasts, toast('Nivel insuficiente', `Necesitas nivel ${item.level}.`, 'damage')] };
        if (item.class && item.class !== s.profile.class) return { toasts: [...s.toasts, toast('Clase incorrecta', 'Este objeto es exclusivo de otra clase.', 'damage')] };
        const currency = item.currency || 'gold';
        if (currency === 'gems') {
          if (s.profile.gems < item.price) return { toasts: [...s.toasts, toast('Gemas insuficientes', `Te faltan ${item.price - s.profile.gems} gemas.`, 'damage')] };
        } else if (s.profile.gold < item.price) {
          return { toasts: [...s.toasts, toast('Oro insuficiente', `Te faltan ${item.price - s.profile.gold} de oro.`, 'damage')] };
        }
        const date = today(s.settings.cronHour);
        const inv: Inventory = {
          ...s.inventory,
          eggs: { ...s.inventory.eggs },
          potions: { ...s.inventory.potions },
          food: { ...s.inventory.food },
          consumables: { ...s.inventory.consumables },
        };
        if (item.kind === 'gear') {
          if (inv.gearOwned.includes(item.id)) return { toasts: [...s.toasts, toast('Ya lo tienes', item.name, 'info')] };
          inv.gearOwned = [...inv.gearOwned, item.id];
        } else if (item.kind === 'egg') {
          inv.eggs[item.key!] = (inv.eggs[item.key!] || 0) + 1;
        } else if (item.kind === 'hatchingPotion') {
          inv.potions[item.key!] = (inv.potions[item.key!] || 0) + 1;
        } else if (item.kind === 'food') {
          inv.food[item.key!] = (inv.food[item.key!] || 0) + 1;
        } else if (item.kind === 'consumable' && item.key) {
          inv.consumables = {
            ...s.inventory.consumables,
            [item.key]: (s.inventory.consumables[item.key] || 0) + 1,
          };
        }
        const p = currency === 'gems'
          ? { ...s.profile, gems: s.profile.gems - item.price }
          : { ...s.profile, gold: s.profile.gold - item.price };
        const next: PersistedState = { ...s, profile: p, inventory: inv, logs: addLogs(s.logs, [logEntry('purchase', `Comprado: ${item.name}`, date, currency === 'gold' ? -item.price : undefined)]) };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          inventory: inv,
          logs: fin.logs,
          achievements: fin.achievements,
          toasts: [...s.toasts, toast('🛒 Compra realizada', item.name, 'success'), ...fin.toasts].slice(-8),
        };
      }),

      equipGear: (slot, itemId) => set((s) => {
        const equipped = { ...s.inventory.equipped, [slot]: itemId };
        const inv = { ...s.inventory, equipped };
        const newB = gearBonuses(inv);
        const oldMaxHp = s.profile.maxHp;
        const oldMaxMana = s.profile.maxMana;
        let p: Profile = { ...s.profile };
        p.maxHp = 50 + (newB.hp || 0);
        p.maxMana = 30 + (newB.mana || 0);
        p.hp = Math.min(p.maxHp, Math.max(0, p.hp + p.maxHp - oldMaxHp));
        p.mana = Math.min(p.maxMana, Math.max(0, p.mana + p.maxMana - oldMaxMana));
        return { inventory: inv, profile: p, toasts: [...s.toasts, toast('Equipo actualizado', itemId ? itemById(itemId)?.name || '' : 'Objeto retirado', 'info')] };
      }),

      hatch: (eggKey, potionKey) => set((s) => {
        if ((s.inventory.eggs[eggKey] || 0) < 1 || (s.inventory.potions[potionKey] || 0) < 1) {
          return { toasts: [...s.toasts, toast('Faltan ingredientes', 'Necesitas un huevo y una poción.', 'damage')] };
        }
        if (s.inventory.pets.some((p) => p.egg === eggKey && p.potion === potionKey)) {
          return { toasts: [...s.toasts, toast('Ya tienes esa mascota', 'Prueba con otra combinación.', 'info')] };
        }
        const inv: Inventory = {
          ...s.inventory,
          eggs: { ...s.inventory.eggs, [eggKey]: s.inventory.eggs[eggKey] - 1 },
          potions: { ...s.inventory.potions, [potionKey]: s.inventory.potions[potionKey] - 1 },
          pets: [...s.inventory.pets, { egg: eggKey, potion: potionKey, fed: 0 }],
          activePet: s.inventory.activePet ?? s.inventory.pets.length,
        };
        const date = today(s.settings.cronHour);
        const next: PersistedState = { ...s, inventory: inv, logs: addLogs(s.logs, [logEntry('system', `Eclosionó: ${petName(eggKey, potionKey)}`, date)]) };
        const fin = finalize(next, s);
        return {
          inventory: inv,
          logs: fin.logs,
          achievements: fin.achievements,
          profile: fin.profile,
          toasts: [...s.toasts, toast('🐣 ¡Eclosión!', petName(eggKey, potionKey), 'success'), ...fin.toasts].slice(-8),
        };
      }),

      feedPet: (index, foodKey) => set((s) => {
        const pet = s.inventory.pets[index];
        if (!pet || pet.fed >= 10) return {};
        if ((s.inventory.food[foodKey] || 0) < 1) return { toasts: [...s.toasts, toast('Sin comida', 'Compra comida en la tienda.', 'damage')] };
        const fed = Math.min(10, pet.fed + (FOOD_VALUE[foodKey] || 1));
        const pets = s.inventory.pets.map((p, i) => (i === index ? { ...p, fed } : p));
        const mounts = [...s.inventory.mounts];
        const mountId = `mount_${pet.egg}`;
        const unlocked = fed >= 10 && !mounts.includes(mountId);
        if (unlocked) mounts.push(mountId);
        const inv: Inventory = {
          ...s.inventory,
          food: { ...s.inventory.food, [foodKey]: s.inventory.food[foodKey] - 1 },
          pets,
          mounts,
          activeMount: unlocked && s.inventory.activeMount === null ? mountId : s.inventory.activeMount,
        };
        const date = today(s.settings.cronHour);
        const next: PersistedState = {
          ...s,
          inventory: inv,
          logs: addLogs(s.logs, [logEntry('system', `Alimentaste a ${petName(pet.egg, pet.potion)}`, date)]),
        };
        const fin = finalize(next, s);
        return {
          inventory: inv,
          logs: fin.logs,
          achievements: fin.achievements,
          profile: fin.profile,
          toasts: [...s.toasts, ...(unlocked ? [toast('🐎 ¡Montura desbloqueada!', 'Ya puedes montar a tu mascota.', 'achievement')] : []), ...fin.toasts].slice(-8),
        };
      }),

      selectPet: (index) => set((s) => ({ inventory: { ...s.inventory, activePet: index } })),
      selectMount: (id) => set((s) => ({ inventory: { ...s.inventory, activeMount: id } })),

      useSkill: (id) => set((s) => {
        const skill: Skill | undefined = SKILLS.find((k) => k.id === id);
        if (!skill) return {};
        if (skill.class !== s.profile.class) return { toasts: [...s.toasts, toast('Habilidad ajena', 'Cambia de clase para usarla.', 'damage')] };
        if (s.profile.mana < skill.mana) return { toasts: [...s.toasts, toast('Mana insuficiente', `Te faltan ${skill.mana - s.profile.mana} de mana.`, 'damage')] };
        const date = today(s.settings.cronHour);
        let p: Profile = { ...s.profile, mana: s.profile.mana - skill.mana };
        const e = skill.effect;
        let levelUps = 0;
        if (e.xp) {
          const r = applyXp(p, e.xp);
          p = r.profile;
          levelUps = r.levelUps;
        }
        if (e.gold) p = { ...p, gold: p.gold + e.gold };
        if (e.mana) p = restoreMana(p, e.mana);
        if (e.shield) p = { ...p, shield: p.shield + e.shield };
        if (e.combo) p = { ...p, combo: p.combo + e.combo, bestCombo: Math.max(p.bestCombo, p.combo + e.combo) };
        if (e.goldBuff) p = { ...p, goldBuffTasks: p.goldBuffTasks + e.goldBuff };
        if (e.hp) {
          p = e.hp > 0 ? heal(p, e.hp) : applyDamage(p, -e.hp).profile;
        }
        const hit = hitBoss(s.boss, p, e.xp || 0, date);
        p = hit.profile;
        let q = levelUps > 0 ? advanceQuests(s.quests, 'levels', levelUps) : { quests: s.quests, finished: [] as Quest[] };
        q.finished.forEach((fq) => { p = questRewards(p, fq); });
        let toasts: Toast[] = [...s.toasts, toast(`✨ ${skill.name}`, skill.description, 'success'), ...hit.toasts];
        if (levelUps > 0) toasts.push(toast('¡Subida de nivel!', `Ahora eres nivel ${p.level}.`, 'level'));
        q.finished.forEach((fq) => toasts.push(toast('🎯 Misión cumplida', fq.title, 'success')));
        const logs = addLogs(s.logs, [logEntry('xp', `Habilidad: ${skill.name}`, date, e.xp), ...hit.logs]);
        const next: PersistedState = { ...s, profile: p, logs, quests: q.quests, boss: hit.boss, history: updateSnapshot(s.history, date, { hp: p.hp }) };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          logs: fin.logs,
          quests: q.quests,
          boss: hit.boss,
          achievements: fin.achievements,
          history: next.history,
          toasts: [...toasts, ...fin.toasts].slice(-8),
        };
      }),

      useConsumable: (key) => set((s) => {
        const count = s.inventory.consumables[key] || 0;
        if (count < 1) return { toasts: [...s.toasts, toast('Sin consumibles', 'Compra uno en la tienda.', 'damage')] };
        const item = SHOP.find((i) => i.kind === 'consumable' && i.key === key);
        let p: Profile = { ...s.profile };
        let gym = s.gym;
        let boss = s.boss;
        let bossLogs: LogEntry[] = [];
        let bossToasts: Toast[] = [];
        let message = '';
        let questProgress = 0;
        switch (key) {
          case 'health':
            if (p.hp >= p.maxHp) return {};
            p = heal(p, 30); message = '+30 HP'; break;
          case 'mana':
            if (p.mana >= p.maxMana) return {};
            p = restoreMana(p, 30); message = '+30 mana'; break;
          case 'xp':
            p = applyXp(p, 50).profile; message = '+50 XP'; break;
          case 'gold':
            p = { ...p, gold: p.gold + 60 }; message = '+60 oro'; break;
          case 'combo':
            p = applyXp(p, 50).profile;
            p = { ...p, combo: p.combo + 3, bestCombo: Math.max(p.bestCombo, p.combo + 3) };
            message = '+3 de combo y +50 XP'; break;
          case 'streakShield':
            p = { ...p, streakShield: p.streakShield + 1 }; message = 'Tu racha está protegida'; break;
          case 'revive':
            if (p.hp >= p.maxHp) return {};
            p = { ...p, hp: p.maxHp }; message = 'Vida al máximo'; break;
          case 'critBoost':
            p = { ...p, critBoost: p.critBoost + 3 }; message = '3 críticos listos'; break;
          case 'questSkip':
            questProgress = 2; message = 'Misión avanzada 2 pasos'; break;
          case 'healthMega':
            if (p.hp >= p.maxHp) return {};
            p = heal(p, 80); message = '+80 HP'; break;
          case 'manaMega':
            if (p.mana >= p.maxMana) return {};
            p = restoreMana(p, 80); message = '+80 mana'; break;
          case 'xpBoost':
            p = { ...p, xpBoostTasks: p.xpBoostTasks + 5 }; message = 'Doble XP en 5 tareas'; break;
          case 'goldBoost':
            p = { ...p, goldBuffTasks: p.goldBuffTasks + 5 }; message = 'Doble oro en 5 tareas'; break;
          case 'damageShield':
            p = { ...p, shield: p.shield + 25 }; message = '+25 de escudo'; break;
          case 'gymTicket': {
            const weakest = weaknessRanking(s.gym, today(s.settings.cronHour))[0];
            gym = { ...s.gym, muscles: { ...s.gym.muscles, [weakest.id]: gainMuscleXp(s.gym.muscles[weakest.id], 60, 60, today(s.settings.cronHour)) } };
            message = `+60 XP muscular en ${weakest.name}`;
            break;
          }
          case 'heroElixir':
            p = applyXp(p, 150).profile; message = '+150 XP'; break;
          case 'treasure':
            p = { ...p, gold: p.gold + 300 }; message = '+300 oro'; break;
          case 'barrier':
            p = { ...p, shield: p.shield + 100 }; message = '+100 de escudo'; break;
          case 'fury':
            p = applyXp(p, 50).profile;
            p = { ...p, combo: p.combo + 10, bestCombo: Math.max(p.bestCombo, p.combo + 10) };
            message = '+10 de combo y +50 XP'; break;
          case 'phoenix':
            p = { ...p, hp: p.maxHp, shield: p.shield + 100 }; message = 'Vida al máximo y +100 de escudo'; break;
          case 'bossBomb': {
            const hit = hitBoss(s.boss, p, 250, today(s.settings.cronHour));
            p = hit.profile; boss = hit.boss; bossLogs = hit.logs; bossToasts = hit.toasts;
            message = '250 de daño al jefe'; break;
          }
          default:
            return {};
        }
        const active = s.quests.find((q) => !q.completedAt);
        const q = questProgress && active
          ? advanceQuests(s.quests, active.goalType, questProgress)
          : { quests: s.quests, finished: [] as Quest[] };
        q.finished.forEach((fq) => { p = questRewards(p, fq); });
        const inv: Inventory = { ...s.inventory, consumables: { ...s.inventory.consumables, [key]: count - 1 } };
        const date = today(s.settings.cronHour);
        const logs = addLogs(s.logs, [logEntry('purchase', `Usó: ${item?.name || key}`, date), ...bossLogs]);
        const next: PersistedState = { ...s, profile: p, inventory: inv, logs, quests: q.quests, gym, boss };
        const fin = finalize(next, s);
        const toasts: Toast[] = [...s.toasts, toast(`✨ ${item?.name || 'Consumible'}`, message, 'success'), ...bossToasts, ...fin.toasts];
        q.finished.forEach((fq) => toasts.push(toast('🎯 Misión cumplida', fq.title, 'success')));
        return {
          profile: fin.profile,
          inventory: inv,
          logs: fin.logs,
          quests: q.quests,
          gym,
          boss,
          achievements: fin.achievements,
          toasts: toasts.slice(-8),
        };
      }),

      setClass: (id) => set((s) => ({
        profile: { ...s.profile, class: id },
        toasts: [...s.toasts, toast('Clase cambiada', 'Ya tienes nuevas habilidades disponibles.', 'info')],
      })),

      setTitle: (id) => set((s) => ({ profile: { ...s.profile, title: id } })),

      setAvatar: (patch) => set((s) => ({
        profile: { ...s.profile, avatar: { ...s.profile.avatar, ...patch } },
      })),

      claimChallenge: () => set((s) => {
        const date = today(s.settings.cronHour);
        const challenge = challengeFor(date);
        if (s.profile.challengeClaimed === date) return {};
        if (challengeProgress(s, date) < challenge.target) return {};
        const streak = s.profile.challengeClaimed === addDays(date, -1) ? s.profile.challengeStreak + 1 : 1;
        let p = applyXp(s.profile, challenge.rewardXp).profile;
        p = {
          ...p,
          gold: p.gold + challenge.rewardGold,
          gems: p.gems + challenge.rewardGem,
          challengeClaimed: date,
          challengeStreak: streak,
          bestChallengeStreak: Math.max(p.bestChallengeStreak, streak),
        };
        const hit = hitBoss(s.boss, p, challenge.rewardXp, date);
        p = hit.profile;
        const logs = addLogs(s.logs, [logEntry('xp', `Desafío diario: ${challenge.title}`, date, challenge.rewardXp), ...hit.logs]);
        const next: PersistedState = { ...s, profile: p, logs, boss: hit.boss };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          logs: fin.logs,
          boss: hit.boss,
          achievements: fin.achievements,
          toasts: [...s.toasts, toast('🎯 Desafío completado', `${challenge.title} · +${challenge.rewardGold} oro, +${challenge.rewardXp} XP`, 'success'), ...hit.toasts, ...fin.toasts].slice(-8),
          floats: addFloat(addFloat(s.floats, `+${challenge.rewardXp} XP`, 'xp'), `+${challenge.rewardGold} oro`, 'gold'),
        };
      }),

      awardFocus: (minutes) => set((s) => {
        const mins = Math.max(1, Math.round(minutes));
        const date = today(s.settings.cronHour);
        const b = gearBonuses(s.inventory);
        const xp = Math.max(1, Math.round(mins * 2));
        const gold = Math.max(1, Math.round(mins / 2));
        let p = applyXp(s.profile, xp + b.xp).profile;
        p = { ...p, gold: p.gold + gold + b.gold };
        p = restoreMana(p, Math.min(15, Math.max(1, Math.round(mins / 5))));
        const hit = hitBoss(s.boss, p, xp, date);
        p = hit.profile;
        const logs = addLogs(s.logs, [logEntry('xp', `Enfoque: ${mins} min`, date, xp), ...hit.logs]);
        const oldSnap = s.history.find((h) => h.date === date);
        const next: PersistedState = {
          ...s,
          profile: p,
          logs,
          boss: hit.boss,
          history: updateSnapshot(s.history, date, {
            xp: (oldSnap?.xp || 0) + xp,
            hp: p.hp,
            completed: (oldSnap?.completed || 0) + 1,
          }),
        };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          logs: fin.logs,
          boss: hit.boss,
          history: next.history,
          achievements: fin.achievements,
          toasts: [...s.toasts, toast('⏱️ Enfoque completado', `${mins} min · +${xp} XP, +${gold} oro`, 'success'), ...hit.toasts, ...fin.toasts].slice(-8),
          floats: addFloat(addFloat(s.floats, `+${xp} XP`, 'xp'), `+${gold} oro`, 'gold'),
        };
      }),

      addJournalEntry: (input) => set((s) => {
        const date = input.date || today(s.settings.cronHour);
        const text = input.text.trim();
        if (!text) return {};
        const entry: JournalEntry = {
          id: uid(),
          date,
          mood: Math.max(1, Math.min(5, Math.round(input.mood))),
          energy: Math.max(1, Math.min(5, Math.round(input.energy))),
          text,
          tags: (input.tags || []).map((t) => t.trim()).filter(Boolean),
          createdAt: Date.now(),
        };
        const firstToday = !s.journal.some((e) => e.date === date);
        let p = s.profile;
        let logs = s.logs;
        let boss = s.boss;
        let bonusLogs: LogEntry[] = [];
        let bonusToasts: Toast[] = [];
        if (firstToday) {
          p = applyXp(p, 10).profile;
          p = { ...p, gold: p.gold + 2 };
          const hit = hitBoss(s.boss, p, 10, date);
          p = hit.profile;
          boss = hit.boss;
          bonusLogs = hit.logs;
          bonusToasts = hit.toasts;
          logs = addLogs(logs, [logEntry('xp', 'Diario: primera entrada del día', date, 10), ...hit.logs]);
        }
        const next: PersistedState = { ...s, profile: p, journal: [entry, ...s.journal], logs, boss };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          journal: next.journal,
          logs: fin.logs,
          boss,
          achievements: fin.achievements,
          toasts: [
            ...s.toasts,
            toast('📔 Diario guardado', firstToday ? 'Primera entrada del día: +10 XP, +2 oro.' : 'Tu reflexión queda registrada.', 'success'),
            ...bonusToasts,
            ...fin.toasts,
          ].slice(-8),
          floats: firstToday ? addFloat(s.floats, '+10 XP', 'xp') : s.floats,
        };
      }),

      deleteJournalEntry: (id) => set((s) => ({ journal: s.journal.filter((e) => e.id !== id) })),

      addGoal: (input) => set((s) => {
        const title = input.title.trim();
        if (!title) return {};
        const date = today(s.settings.cronHour);
        const info = metricInfo(input.metric);
        const goal: Goal = {
          id: uid(),
          title,
          notes: (input.notes || '').trim(),
          metric: input.metric,
          target: Math.max(1, Math.round(input.target || info.preset)),
          startDate: date,
          deadline: input.deadline || null,
          baseline: s.profile.level,
          claimedAt: null,
          rewardXp: Math.max(0, Math.round(input.rewardXp ?? 100)),
          rewardGold: Math.max(0, Math.round(input.rewardGold ?? 50)),
          rewardGems: Math.max(0, Math.round(input.rewardGems ?? 1)),
          createdAt: Date.now(),
        };
        const goals = [goal, ...s.goals];
        const next: PersistedState = { ...s, goals };
        const fin = finalize(next, s);
        return {
          goals,
          profile: fin.profile,
          logs: fin.logs,
          achievements: fin.achievements,
          toasts: [...s.toasts, toast('🎯 Nueva meta', `${title} · ${goal.target} ${info.unit}`, 'info'), ...fin.toasts].slice(-8),
        };
      }),

      deleteGoal: (id) => set((s) => ({ goals: s.goals.filter((g) => g.id !== id) })),

      claimGoal: (id) => set((s) => {
        const goal = s.goals.find((g) => g.id === id);
        if (!goal || goal.claimedAt) return {};
        const date = today(s.settings.cronHour);
        if (goalProgress(s, goal, date) < goal.target) return {};
        let p = applyXp(s.profile, goal.rewardXp).profile;
        p = { ...p, gold: p.gold + goal.rewardGold, gems: p.gems + goal.rewardGems };
        const hit = hitBoss(s.boss, p, goal.rewardXp, date);
        p = hit.profile;
        const goals = s.goals.map((g) => (g.id === id ? { ...g, claimedAt: Date.now() } : g));
        const logs = addLogs(s.logs, [logEntry('xp', `Meta cumplida: ${goal.title}`, date, goal.rewardXp), ...hit.logs]);
        const next: PersistedState = {
          ...s,
          profile: p,
          goals,
          logs,
          boss: hit.boss,
          history: updateSnapshot(s.history, date, {
            xp: (s.history.find((h) => h.date === date)?.xp || 0) + goal.rewardXp,
            hp: p.hp,
          }),
        };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          goals,
          logs: fin.logs,
          boss: hit.boss,
          history: next.history,
          achievements: fin.achievements,
          toasts: [
            ...s.toasts,
            toast('🎯 Meta cumplida', `${goal.title} · +${goal.rewardXp} XP, +${goal.rewardGold} oro, +${goal.rewardGems} gemas`, 'achievement'),
            ...hit.toasts,
            ...fin.toasts,
          ].slice(-8),
          floats: addFloat(addFloat(s.floats, `+${goal.rewardXp} XP`, 'xp'), `+${goal.rewardGold} oro`, 'gold'),
        };
      }),

      runCron: () => set((s) => {
        const date = today(s.settings.cronHour);
        let cursor = s.profile.lastCron;
        if (cursor >= date) return {};
        let p: Profile = { ...s.profile };
        let tasks = s.tasks.map((t) => ({ ...t, completedDates: [...t.completedDates] }));
        let logs = [...s.logs];
        let boss = s.boss;
        let missed = 0;
        let perfectDays = 0;
        let broken = false;
        let damage = 0;
        let bossAttacks = 0;
        let guard = 0;
        const vacation = s.settings.vacation;
        while (cursor < date && guard < 60) {
          cursor = addDays(cursor, 1);
          guard += 1;
          if (vacation) continue;
          const due = tasks.filter((t) => t.type === 'daily' && !t.archived && isScheduled(t, cursor));
          const failed = due.filter((t) => !t.completedDates.includes(cursor));
          if (failed.length > 0) {
            missed += failed.length;
            const dmg = failed.reduce((n, t) => n + DIFFICULTY[t.difficulty].damage, 0);
            const shielded = p.streakShield > 0;
            if (!shielded) broken = true;
            const res = applyDamage(p, shielded ? Math.ceil(dmg / 2) : dmg);
            p = { ...res.profile, combo: 0, streakShield: shielded ? p.streakShield - 1 : p.streakShield };
            damage += res.actual;
            failed.forEach((t) => { t.streak = 0; });
            logs = addLogs(logs, [logEntry('damage', `Fallaste ${failed.length} diaria(s) el ${prettyDate(cursor)}`, cursor, res.actual)]);
          } else if (due.length > 0) {
            perfectDays += 1;
          }
          if (boss.active) {
            const bossRes = applyDamage(p, boss.active.attack);
            p = bossRes.profile;
            damage += bossRes.actual;
            bossAttacks += 1;
            boss = {
              ...boss,
              log: [...boss.log, { id: uid(), date: cursor, amount: boss.active.attack, text: `${boss.active.name} te atacó` }].slice(-120),
            };
            logs = addLogs(logs, [logEntry('damage', `${boss.active.name} te atacó`, cursor, bossRes.actual)]);
          }
        }
        p = {
          ...p,
          lastCron: date,
          lastLogin: date,
          mana: Math.min(p.maxMana, p.mana + 5),
          perfectStreak: broken ? 0 : p.perfectStreak + perfectDays,
          bestPerfectStreak: Math.max(p.bestPerfectStreak, broken ? p.bestPerfectStreak : p.perfectStreak + perfectDays),
        };
        const q = s.quests.map((quest) => quest.completedAt || quest.goalType !== 'days'
          ? quest
          : { ...quest, progress: Math.max(quest.progress, p.perfectStreak), completedAt: p.perfectStreak >= quest.target ? new Date().toISOString() : null });
        const justFinished = q.filter((quest) => quest.completedAt && !s.quests.find((old) => old.id === quest.id)?.completedAt);
        justFinished.forEach((fq) => { p = questRewards(p, fq); });
        let toasts: Toast[] = [...s.toasts];
        if (vacation) toasts.push(toast('🌴 Modo descanso', 'No se aplicó daño ni ataques de jefe mientras descansabas.', 'info'));
        if (missed > 0) toasts.push(toast('☀️ Resumen del día', `Fallaste ${missed} diaria(s). Daño total: ${damage} HP`, 'damage'));
        if (bossAttacks > 0 && boss.active) toasts.push(toast('👹 El jefe atacó', `${boss.active.name} ha golpeado tu vida mientras dormías.`, 'damage'));
        if (perfectDays > 0) toasts.push(toast('🌟 Día perfecto', `Racha de ${p.perfectStreak} días. ¡Excelente!`, 'success'));
        justFinished.forEach((fq) => toasts.push(toast('🎯 Misión cumplida', fq.title, 'success')));
        const next: PersistedState = { ...s, profile: p, tasks, logs, quests: q, boss, history: updateSnapshot(s.history, date, { hp: p.hp }) };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          tasks,
          logs: fin.logs,
          quests: q,
          boss,
          achievements: fin.achievements,
          history: next.history,
          toasts: [...toasts, ...fin.toasts].slice(-8),
        };
      }),

      addRoutine: (routine) => set((s) => ({
        gym: { ...s.gym, routines: [...s.gym.routines, { ...routine, id: uid(), createdAt: Date.now() }] },
        toasts: [...s.toasts, toast('🏋️ Rutina creada', routine.name, 'success')],
      })),

      updateRoutine: (id, patch) => set((s) => ({
        gym: { ...s.gym, routines: s.gym.routines.map((r) => (r.id === id ? { ...r, ...patch } : r)) },
      })),

      deleteRoutine: (id) => set((s) => ({
        gym: { ...s.gym, routines: s.gym.routines.filter((r) => r.id !== id) },
      })),

      startSession: (routineId) => set((s) => {
        const routine = s.gym.routines.find((r) => r.id === routineId);
        if (!routine || s.gym.activeSession) return {};
        const session: GymSession = {
          id: uid(),
          routineId,
          routineName: routine.name,
          date: today(s.settings.cronHour),
          duration: 0,
          entries: routine.exercises.map((e) => ({
            exerciseId: e.id, name: e.name, muscle: e.muscle,
            sets: e.sets, setsDone: 0, done: false, reps: e.reps, weight: e.weight,
          })),
          xpByMuscle: {},
          totalXp: 0,
          note: '',
          completedAt: 0,
        };
        return {
          gym: { ...s.gym, activeSession: session, sessionStartedAt: Date.now() },
          toasts: [...s.toasts, toast('💪 Entrenamiento iniciado', routine.name, 'info')],
        };
      }),

      setSetsDone: (exerciseId, done) => set((s) => {
        const active = s.gym.activeSession;
        if (!active) return {};
        return {
          gym: {
            ...s.gym,
            activeSession: {
              ...active,
              entries: active.entries.map((e) => (e.exerciseId === exerciseId
                ? { ...e, setsDone: Math.max(0, Math.min(e.sets, done)), done: done >= e.sets }
                : e)),
            },
          },
        };
      }),

      setExerciseDone: (exerciseId, done) => set((s) => {
        const active = s.gym.activeSession;
        if (!active) return {};
        return {
          gym: {
            ...s.gym,
            activeSession: {
              ...active,
              entries: active.entries.map((e) => (e.exerciseId === exerciseId
                ? { ...e, done, setsDone: done ? e.sets : 0 }
                : e)),
            },
          },
        };
      }),

      completeAllExercises: () => set((s) => {
        const active = s.gym.activeSession;
        if (!active) return {};
        return {
          gym: {
            ...s.gym,
            activeSession: {
              ...active,
              entries: active.entries.map((e) => ({ ...e, done: true, setsDone: e.sets })),
            },
          },
          toasts: [...s.toasts, toast('✔ Todo marcado', 'Todos los ejercicios se han dado por completados.', 'success')],
        };
      }),

      finishSession: (note = '') => set((s) => {
        const active = s.gym.activeSession;
        if (!active) return {};
        const anyChecked = active.entries.some((e) => e.done);
        const scoredEntries = anyChecked
          ? active.entries.filter((e) => e.done).map((e) => ({ ...e, setsDone: e.sets }))
          : active.entries.map((e) => ({ ...e, setsDone: e.sets }));
        const entries = active.entries.map((e) => ({ ...e, done: true, setsDone: e.sets }));
        const date = today(s.settings.cronHour);
        const xpByMuscle = sessionXpByMuscle(scoredEntries);
        const muscles = { ...s.gym.muscles };
        Object.entries(xpByMuscle).forEach(([id, xp]) => {
          const mid = id as MuscleId;
          const volume = scoredEntries.filter((e) => e.muscle === mid).reduce((n, e) => n + e.sets * e.reps, 0);
          muscles[mid] = gainMuscleXp(muscles[mid], xp || 0, volume, date);
        });
        const totalXp = Object.values(xpByMuscle).reduce((n, v) => n + (v || 0), 0);
        const duration = s.gym.sessionStartedAt ? Math.max(1, Math.round((Date.now() - s.gym.sessionStartedAt) / 60000)) : 0;
        const session: GymSession = { ...active, entries, xpByMuscle, totalXp, note, duration, completedAt: Date.now() };
        const gym = { ...s.gym, muscles, sessions: [...s.gym.sessions, session], activeSession: null, sessionStartedAt: null };
        const b = gearBonuses(s.inventory);
        const gameXp = Math.max(1, Math.round(totalXp / 2));
        const gameGold = Math.max(1, Math.round(totalXp / 4));
        let p = applyXp(s.profile, gameXp + b.xp).profile;
        p = { ...p, gold: p.gold + gameGold + b.gold };
        p = restoreMana(p, 10);
        const hit = hitBoss(s.boss, p, gameXp, date);
        p = hit.profile;
        const routine = s.gym.routines.find((r) => r.id === active.routineId);
        let tasks = s.tasks;
        if (routine?.linkedTaskId) {
          tasks = s.tasks.map((t) => {
            if (t.id !== routine.linkedTaskId) return t;
            if (t.type === 'habit') return { ...t, up: t.up + 1, history: [...t.history, { date, xp: 0, gold: 0, hp: p.hp, text: 'Gimnasio' }] };
            if (t.type === 'daily') return { ...t, completedDates: t.completedDates.includes(date) ? t.completedDates : [...t.completedDates, date], streak: t.streak + 1 };
            if (t.type === 'todo') return { ...t, completed: true, completedAt: Date.now() };
            return t;
          });
        }
        const logs = addLogs(s.logs, [logEntry('xp', `Gimnasio: ${session.routineName}`, date, gameXp), ...hit.logs]);
        const oldSnap = s.history.find((h) => h.date === date);
        const history = updateSnapshot(s.history, date, {
          xp: (oldSnap?.xp || 0) + gameXp,
          hp: p.hp,
          completed: (oldSnap?.completed || 0) + 1,
        });
        const next: PersistedState = { ...s, profile: p, gym, tasks, logs, boss: hit.boss, history };
        const fin = finalize(next, s);
        return {
          profile: fin.profile,
          gym,
          tasks,
          logs: fin.logs,
          history,
          quests: s.quests,
          boss: hit.boss,
          achievements: fin.achievements,
          toasts: [...s.toasts, toast('🏋️ Sesión completada', `+${totalXp} XP muscular · +${gameXp} XP · +${gameGold} oro`, 'success'), ...hit.toasts, ...fin.toasts].slice(-8),
          floats: addFloat(addFloat(s.floats, `+${totalXp} XP músculo`, 'xp'), `+${gameGold} oro`, 'gold'),
        };
      }),

      cancelSession: () => set((s) => ({
        gym: { ...s.gym, activeSession: null, sessionStartedAt: null },
        toasts: [...s.toasts, toast('Entrenamiento cancelado', 'La sesión no se ha guardado.', 'info')],
      })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      setProfileName: (name) => set((s) => ({ profile: { ...s.profile, name: name.trim() || 'Héroe' } })),

      acceptQuest: (templateId) => set((s) => {
        const t = QUEST_TEMPLATES.find((q) => q.id === templateId);
        if (!t || s.quests.some((q) => q.templateId === templateId && !q.completedAt)) return {};
        const quest: Quest = {
          id: uid(),
          templateId: t.id,
          title: t.title,
          description: t.description,
          goalType: t.goalType,
          target: t.target,
          progress: 0,
          rewardGold: t.rewardGold,
          rewardXp: t.rewardXp,
          rewardGem: t.rewardGem,
          startedAt: today(s.settings.cronHour),
          completedAt: null,
        };
        return { quests: [...s.quests, quest], toasts: [...s.toasts, toast('🎯 Misión aceptada', t.title, 'info')] };
      }),

      abandonQuest: (id) => set((s) => ({ quests: s.quests.filter((q) => q.id !== id) })),

      exportData: () => serializeState(pickPersisted(get() as PersistedState)),

      importData: (json) => {
        try {
          const parsed = JSON.parse(json);
          if (!isPersisted(parsed)) return false;
          const state = normalizeState(parsed);
          set({ ...state, toasts: [], floats: [] });
          return true;
        } catch {
          return false;
        }
      },

      resetAll: () => set({
        ...defaults(),
        settings: { ...defaults().settings, onboarded: false },
        tasks: [],
        toasts: [toast('Reinicio completado', 'Tu aventura empieza de cero.', 'info')],
        floats: [],
      }),

      pushToast: (title, body, kind = 'info') => set((s) => ({
        toasts: [...s.toasts, toast(title, body, kind)].slice(-8),
      })),

      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      clearFloat: (id) => set((s) => ({ floats: s.floats.filter((f) => f.id !== id) })),
    }),
    {
      name: 'habit-state-v1',
      version: STATE_VERSION,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        version: STATE_VERSION,
        profile: s.profile,
        tasks: s.tasks,
        inventory: s.inventory,
        history: s.history,
        logs: s.logs,
        quests: s.quests,
        goals: s.goals,
        achievements: s.achievements,
        settings: s.settings,
        gym: s.gym,
        boss: s.boss,
        journal: s.journal,
      }),
      merge: (persisted, current) => {
        if (!persisted) return { ...current, toasts: [], floats: [] };
        const state = normalizeState(persisted);
        return { ...current, ...state, toasts: [], floats: [] };
      },
    },
  ),
);

export const selectGearBonuses = (s: GameState) => gearBonuses(s.inventory);
