import type { PersistedState } from '../store/types';
import { SHOP } from './shop';
import { totalFocusMinutes } from './challenge';

export type AchievementCategory = 'tareas' | 'economia' | 'personaje' | 'mascotas' | 'tienda' | 'gimnasio' | 'metas' | 'general';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  test: (s: PersistedState) => boolean;
  progress?: (s: PersistedState) => { current: number; target: number };
}

const countCompleted = (s: PersistedState, type: string) =>
  s.tasks.filter((t) => t.type === type)
    .reduce((n, t) => n + (type === 'todo' ? (t.completed ? 1 : 0) : t.completedDates.length), 0);

const sumUp = (s: PersistedState) => s.tasks.filter((t) => t.type === 'habit').reduce((n, t) => n + t.up, 0);
const sumDown = (s: PersistedState) => s.tasks.filter((t) => t.type === 'habit').reduce((n, t) => n + t.down, 0);
const spent = (s: PersistedState) => s.logs.filter((l) => l.kind === 'purchase' && (l.amount || 0) < 0).reduce((n, l) => n + Math.abs(l.amount || 0), 0);
const buyCount = (s: PersistedState) => s.logs.filter((l) => l.kind === 'purchase').length;
const skillCount = (s: PersistedState) => s.logs.filter((l) => l.text.startsWith('Habilidad:')).length;
const checkCount = (s: PersistedState) => s.tasks.reduce((n, t) => n + t.checklist.filter((c) => c.done).length, 0);
const muscleSessions = (s: PersistedState) => s.gym.sessions.length;
const muscleXp = (s: PersistedState) => Object.values(s.gym.muscles).reduce((n, m) => n + m.xp + (m.level - 1) * 100, 0);
const gymDays = (s: PersistedState) => new Set(s.gym.sessions.map((x) => x.date)).size;
const consumableCount = (s: PersistedState) => Object.values(s.inventory.consumables).reduce((n, v) => n + v, 0);
const legendaryGear = (s: PersistedState) => s.inventory.gearOwned.filter((id) => SHOP.find((i) => i.id === id)?.rarity === 'legendary').length;
const mythicGear = (s: PersistedState) => s.inventory.gearOwned.filter((id) => id.startsWith('g_mythic')).length;
const bossDefeated = (s: PersistedState) => s.boss.defeated.length;
const bossDamage = (s: PersistedState) => s.boss.totalDamage;
const focusSessions = (s: PersistedState) => s.logs.filter((l) => l.text.startsWith('Enfoque:')).length;
const journalEntries = (s: PersistedState) => s.journal.length;
const journalDays = (s: PersistedState) => new Set(s.journal.map((e) => e.date)).size;
const goalsClaimed = (s: PersistedState) => s.goals.filter((g) => g.claimedAt).length;

const prog = (get: (s: PersistedState) => number, target: number) => (s: PersistedState) => ({
  current: Math.min(target, get(s)), target,
});

export const ACHIEVEMENTS: Achievement[] = [
  // General
  { id: 'first_step', name: 'Primer paso', description: 'Completa tu primera tarea', icon: '👣', category: 'general', test: (s) => s.tasks.some((t) => t.history.length > 0 || t.completed) },
  { id: 'logros_10', name: 'Coleccionista de logros', description: 'Desbloquea 10 logros', icon: '🏅', category: 'general', test: (s) => s.achievements.length >= 10, progress: prog((s) => s.achievements.length, 10) },
  { id: 'quest_done', name: 'Misión cumplida', description: 'Completa una misión personal', icon: '🎯', category: 'general', test: (s) => s.quests.some((q) => q.completedAt) },
  { id: 'quest_5', name: 'Cazarrecompensas', description: 'Completa 5 misiones', icon: '🎖️', category: 'general', test: (s) => s.quests.filter((q) => q.completedAt).length >= 5, progress: prog((s) => s.quests.filter((q) => q.completedAt).length, 5) },
  { id: 'combo_10', name: 'En racha', description: 'Alcanza un combo de 10', icon: '⚡', category: 'general', test: (s) => s.profile.bestCombo >= 10, progress: prog((s) => s.profile.bestCombo, 10) },
  { id: 'combo_25', name: 'Imparable', description: 'Alcanza un combo de 25', icon: '🔥', category: 'general', test: (s) => s.profile.bestCombo >= 25, progress: prog((s) => s.profile.bestCombo, 25) },
  { id: 'combo_50', name: 'Máquina', description: 'Alcanza un combo de 50', icon: '🚀', category: 'general', test: (s) => s.profile.bestCombo >= 50, progress: prog((s) => s.profile.bestCombo, 50) },
  { id: 'streak_7', name: 'Constancia', description: '7 días perfectos seguidos', icon: '📅', category: 'general', test: (s) => s.profile.bestPerfectStreak >= 7, progress: prog((s) => s.profile.bestPerfectStreak, 7) },
  { id: 'streak_30', name: 'Inquebrantable', description: '30 días perfectos seguidos', icon: '🏆', category: 'general', test: (s) => s.profile.bestPerfectStreak >= 30, progress: prog((s) => s.profile.bestPerfectStreak, 30) },
  { id: 'streak_100', name: 'Leyenda de la disciplina', description: '100 días perfectos seguidos', icon: '👑', category: 'general', test: (s) => s.profile.bestPerfectStreak >= 100, progress: prog((s) => s.profile.bestPerfectStreak, 100) },
  { id: 'boss_first', name: 'Cazador de jefes', description: 'Derrota a tu primer jefe', icon: '⚔️', category: 'general', test: (s) => bossDefeated(s) >= 1, progress: prog(bossDefeated, 1) },
  { id: 'boss_3', name: 'Verdugo', description: 'Derrota a 3 jefes', icon: '🗡️', category: 'general', test: (s) => bossDefeated(s) >= 3, progress: prog(bossDefeated, 3) },
  { id: 'boss_5', name: 'Azote de monstruos', description: 'Derrota a 5 jefes', icon: '⚔️', category: 'general', test: (s) => bossDefeated(s) >= 5, progress: prog(bossDefeated, 5) },
  { id: 'boss_all', name: 'Pacificador', description: 'Derrota a los 10 jefes', icon: '🕊️', category: 'general', test: (s) => bossDefeated(s) >= 10, progress: prog(bossDefeated, 10) },
  { id: 'boss_damage_1000', name: 'Golpe contundente', description: 'Inflige 1000 de daño a jefes', icon: '💥', category: 'general', test: (s) => bossDamage(s) >= 1000, progress: prog(bossDamage, 1000) },
  { id: 'boss_damage_10000', name: 'Cataclismo', description: 'Inflige 10 000 de daño a jefes', icon: '🌋', category: 'general', test: (s) => bossDamage(s) >= 10000, progress: prog(bossDamage, 10000) },
  { id: 'title_selected', name: 'Condecorado', description: 'Equipa un título', icon: '🎖️', category: 'general', test: (s) => Boolean(s.profile.title) },
  { id: 'challenge_first', name: 'Desafiante', description: 'Completa un desafío diario', icon: '🎯', category: 'general', test: (s) => Boolean(s.profile.challengeClaimed) },
  { id: 'challenge_3', name: 'Racha de desafíos', description: 'Completa desafíos 3 días seguidos', icon: '🔥', category: 'general', test: (s) => s.profile.bestChallengeStreak >= 3, progress: prog((s) => s.profile.bestChallengeStreak, 3) },
  { id: 'challenge_7', name: 'Semana desafiante', description: 'Completa desafíos 7 días seguidos', icon: '📅', category: 'general', test: (s) => s.profile.bestChallengeStreak >= 7, progress: prog((s) => s.profile.bestChallengeStreak, 7) },
  { id: 'challenge_30', name: 'Máquina de desafíos', description: 'Completa desafíos 30 días seguidos', icon: '🏆', category: 'general', test: (s) => s.profile.bestChallengeStreak >= 30, progress: prog((s) => s.profile.bestChallengeStreak, 30) },

  // Metas
  { id: 'goal_first', name: 'Con propósito', description: 'Crea tu primera meta a largo plazo', icon: '🎯', category: 'metas', test: (s) => s.goals.length >= 1, progress: prog((s) => s.goals.length, 1) },
  { id: 'goal_claimed', name: 'Objetivo alcanzado', description: 'Cumple y reclama tu primera meta', icon: '🏁', category: 'metas', test: (s) => goalsClaimed(s) >= 1, progress: prog(goalsClaimed, 1) },
  { id: 'goal_3', name: 'Soñador constante', description: 'Cumple 3 metas', icon: '🌟', category: 'metas', test: (s) => goalsClaimed(s) >= 3, progress: prog(goalsClaimed, 3) },
  { id: 'goal_5', name: 'Arquitecto del futuro', description: 'Cumple 5 metas', icon: '🏛️', category: 'metas', test: (s) => goalsClaimed(s) >= 5, progress: prog(goalsClaimed, 5) },

  // Personaje
  { id: 'level_5', name: 'Aprendiz', description: 'Llega al nivel 5', icon: '⭐', category: 'personaje', test: (s) => s.profile.level >= 5, progress: prog((s) => s.profile.level, 5) },
  { id: 'level_10', name: 'Veterano', description: 'Llega al nivel 10', icon: '🌟', category: 'personaje', test: (s) => s.profile.level >= 10, progress: prog((s) => s.profile.level, 10) },
  { id: 'level_25', name: 'Leyenda', description: 'Llega al nivel 25', icon: '🏆', category: 'personaje', test: (s) => s.profile.level >= 25, progress: prog((s) => s.profile.level, 25) },
  { id: 'level_30', name: 'Maestro', description: 'Llega al nivel 30', icon: '💎', category: 'personaje', test: (s) => s.profile.level >= 30, progress: prog((s) => s.profile.level, 30) },
  { id: 'level_50', name: 'Inmortal', description: 'Llega al nivel 50', icon: '🌠', category: 'personaje', test: (s) => s.profile.level >= 50, progress: prog((s) => s.profile.level, 50) },
  { id: 'level_75', name: 'Trascendido', description: 'Llega al nivel 75', icon: '🌌', category: 'personaje', test: (s) => s.profile.level >= 75, progress: prog((s) => s.profile.level, 75) },
  { id: 'skills_10', name: 'Practicante arcano', description: 'Usa 10 habilidades', icon: '✨', category: 'personaje', test: (s) => skillCount(s) >= 10, progress: prog(skillCount, 10) },
  { id: 'skills_50', name: 'Maestro de las artes', description: 'Usa 50 habilidades', icon: '🔮', category: 'personaje', test: (s) => skillCount(s) >= 50, progress: prog(skillCount, 50) },
  { id: 'hp_100', name: 'Corazón gigante', description: 'Alcanza 100 de vida máxima', icon: '❤️', category: 'personaje', test: (s) => s.profile.maxHp >= 100, progress: prog((s) => s.profile.maxHp, 100) },
  { id: 'mana_100', name: 'Pozo sin fondo', description: 'Alcanza 100 de mana máxima', icon: '💧', category: 'personaje', test: (s) => s.profile.maxMana >= 100, progress: prog((s) => s.profile.maxMana, 100) },
  { id: 'shield_50', name: 'Muralla', description: 'Acumula 50 de escudo', icon: '🛡️', category: 'personaje', test: (s) => s.profile.shield >= 50, progress: prog((s) => s.profile.shield, 50) },
  { id: 'crit_5', name: 'Suerte extrema', description: '5 críticos seguidos', icon: '🎲', category: 'personaje', test: (s) => s.profile.criticalStreak >= 5, progress: prog((s) => s.profile.criticalStreak, 5) },
  { id: 'focus_10', name: 'Primer bloque', description: 'Completa 10 sesiones de enfoque', icon: '⏱️', category: 'personaje', test: (s) => focusSessions(s) >= 10, progress: prog(focusSessions, 10) },
  { id: 'focus_50', name: 'Mente de acero', description: 'Completa 50 sesiones de enfoque', icon: '🧠', category: 'personaje', test: (s) => focusSessions(s) >= 50, progress: prog(focusSessions, 50) },
  { id: 'focus_60', name: 'Una hora de foco', description: 'Acumula 60 minutos de enfoque', icon: '🕯️', category: 'personaje', test: (s) => totalFocusMinutes(s) >= 60, progress: prog(totalFocusMinutes, 60) },
  { id: 'focus_300', name: 'Monje del enfoque', description: 'Acumula 300 minutos de enfoque', icon: '🧘', category: 'personaje', test: (s) => totalFocusMinutes(s) >= 300, progress: prog(totalFocusMinutes, 300) },
  { id: 'journal_first', name: 'Primera página', description: 'Escribe tu primera entrada del diario', icon: '📔', category: 'personaje', test: (s) => journalEntries(s) >= 1, progress: prog(journalEntries, 1) },
  { id: 'journal_10', name: 'Reflexivo', description: 'Escribe 10 entradas del diario', icon: '✍️', category: 'personaje', test: (s) => journalEntries(s) >= 10, progress: prog(journalEntries, 10) },
  { id: 'journal_50', name: 'Cronista', description: 'Escribe 50 entradas del diario', icon: '📚', category: 'personaje', test: (s) => journalEntries(s) >= 50, progress: prog(journalEntries, 50) },
  { id: 'journal_100', name: 'Autobiógrafo', description: 'Escribe 100 entradas del diario', icon: '📖', category: 'personaje', test: (s) => journalEntries(s) >= 100, progress: prog(journalEntries, 100) },
  { id: 'journal_30days', name: 'Un mes de introspección', description: 'Escribe en el diario 30 días distintos', icon: '🌙', category: 'personaje', test: (s) => journalDays(s) >= 30, progress: prog(journalDays, 30) },

  // Tareas
  { id: 'habit_10', name: 'Buenos hábitos', description: 'Registra 10 hábitos positivos', icon: '🔁', category: 'tareas', test: (s) => sumUp(s) >= 10, progress: prog(sumUp, 10) },
  { id: 'habit_100', name: 'Costumbre', description: 'Registra 100 hábitos positivos', icon: '🔁', category: 'tareas', test: (s) => sumUp(s) >= 100, progress: prog(sumUp, 100) },
  { id: 'habit_down_10', name: 'Malos hábitos', description: 'Registra 10 hábitos negativos', icon: '⚠️', category: 'tareas', test: (s) => sumDown(s) >= 10, progress: prog(sumDown, 10) },
  { id: 'habit_down_50', name: 'Conciencia', description: 'Registra 50 hábitos negativos', icon: '🧐', category: 'tareas', test: (s) => sumDown(s) >= 50, progress: prog(sumDown, 50) },
  { id: 'daily_10', name: 'Rutina', description: 'Completa 10 diarias', icon: '📆', category: 'tareas', test: (s) => countCompleted(s, 'daily') >= 10, progress: prog((s) => countCompleted(s, 'daily'), 10) },
  { id: 'daily_100', name: 'Disciplina', description: 'Completa 100 diarias', icon: '📆', category: 'tareas', test: (s) => countCompleted(s, 'daily') >= 100, progress: prog((s) => countCompleted(s, 'daily'), 100) },
  { id: 'daily_500', name: 'Engranaje', description: 'Completa 500 diarias', icon: '⚙️', category: 'tareas', test: (s) => countCompleted(s, 'daily') >= 500, progress: prog((s) => countCompleted(s, 'daily'), 500) },
  { id: 'todo_10', name: 'Organizado', description: 'Completa 10 pendientes', icon: '✅', category: 'tareas', test: (s) => countCompleted(s, 'todo') >= 10, progress: prog((s) => countCompleted(s, 'todo'), 10) },
  { id: 'todo_50', name: 'Maestro del orden', description: 'Completa 50 pendientes', icon: '✅', category: 'tareas', test: (s) => countCompleted(s, 'todo') >= 50, progress: prog((s) => countCompleted(s, 'todo'), 50) },
  { id: 'todo_200', name: 'Mente clara', description: 'Completa 200 pendientes', icon: '🧠', category: 'tareas', test: (s) => countCompleted(s, 'todo') >= 200, progress: prog((s) => countCompleted(s, 'todo'), 200) },
  { id: 'checklist_20', name: 'Pasito a pasito', description: 'Completa 20 pasos de checklist', icon: '📝', category: 'tareas', test: (s) => checkCount(s) >= 20, progress: prog(checkCount, 20) },
  { id: 'perfect_day', name: 'Día perfecto', description: 'Consigue un día perfecto', icon: '🌟', category: 'tareas', test: (s) => s.profile.bestPerfectStreak >= 1 },

  // Economía
  { id: 'gold_100', name: 'Primeras monedas', description: 'Acumula 100 de oro', icon: '🪙', category: 'economia', test: (s) => s.profile.gold >= 100, progress: prog((s) => s.profile.gold, 100) },
  { id: 'gold_1000', name: 'Tesoro', description: 'Acumula 1000 de oro', icon: '💰', category: 'economia', test: (s) => s.profile.gold >= 1000, progress: prog((s) => s.profile.gold, 1000) },
  { id: 'gold_5000', name: 'Fortuna', description: 'Acumula 5000 de oro', icon: '💰', category: 'economia', test: (s) => s.profile.gold >= 5000, progress: prog((s) => s.profile.gold, 5000) },
  { id: 'gold_10000', name: 'Tesoro real', description: 'Acumula 10000 de oro', icon: '🏦', category: 'economia', test: (s) => s.profile.gold >= 10000, progress: prog((s) => s.profile.gold, 10000) },
  { id: 'gems_5', name: 'Joyero', description: 'Acumula 5 gemas', icon: '💎', category: 'economia', test: (s) => s.profile.gems >= 5, progress: prog((s) => s.profile.gems, 5) },
  { id: 'gems_25', name: 'Joyas de familia', description: 'Acumula 25 gemas', icon: '💎', category: 'economia', test: (s) => s.profile.gems >= 25, progress: prog((s) => s.profile.gems, 25) },
  { id: 'gems_50', name: 'Gemólogo', description: 'Acumula 50 gemas', icon: '💎', category: 'economia', test: (s) => s.profile.gems >= 50, progress: prog((s) => s.profile.gems, 50) },
  { id: 'gems_100', name: 'Cámara del tesoro', description: 'Acumula 100 gemas', icon: '👑', category: 'economia', test: (s) => s.profile.gems >= 100, progress: prog((s) => s.profile.gems, 100) },
  { id: 'spend_1000', name: 'Comprador', description: 'Gasta 1000 de oro', icon: '🛒', category: 'economia', test: (s) => spent(s) >= 1000, progress: prog(spent, 1000) },

  // Mascotas
  { id: 'first_pet', name: 'Nuevo amigo', description: 'Incuba tu primera mascota', icon: '🐾', category: 'mascotas', test: (s) => s.inventory.pets.length >= 1, progress: prog((s) => s.inventory.pets.length, 1) },
  { id: 'first_mount', name: 'Jinete', description: 'Desbloquea tu primera montura', icon: '🐎', category: 'mascotas', test: (s) => s.inventory.mounts.length >= 1, progress: prog((s) => s.inventory.mounts.length, 1) },
  { id: 'collector', name: 'Coleccionista', description: 'Tiene 5 mascotas', icon: '🎒', category: 'mascotas', test: (s) => s.inventory.pets.length >= 5, progress: prog((s) => s.inventory.pets.length, 5) },
  { id: 'zoo', name: 'Zoológico', description: 'Tiene 10 mascotas', icon: '🦁', category: 'mascotas', test: (s) => s.inventory.pets.length >= 10, progress: prog((s) => s.inventory.pets.length, 10) },
  { id: 'pets_15', name: 'Granja fantástica', description: 'Tiene 15 mascotas', icon: '🐾', category: 'mascotas', test: (s) => s.inventory.pets.length >= 15, progress: prog((s) => s.inventory.pets.length, 15) },
  { id: 'mounts_10', name: 'Maestro de jinetes', description: 'Desbloquea 10 monturas', icon: '🐎', category: 'mascotas', test: (s) => s.inventory.mounts.length >= 10, progress: prog((s) => s.inventory.mounts.length, 10) },
  { id: 'mounts_5', name: 'Caballeriza', description: 'Desbloquea 5 monturas', icon: '🐎', category: 'mascotas', test: (s) => s.inventory.mounts.length >= 5, progress: prog((s) => s.inventory.mounts.length, 5) },
  { id: 'fed_100', name: 'Buen cuidador', description: 'Alimenta 100 veces a tus mascotas', icon: '🍖', category: 'mascotas', test: (s) => s.inventory.pets.reduce((n, p) => n + p.fed, 0) >= 100, progress: prog((s) => s.inventory.pets.reduce((n, p) => n + p.fed, 0), 100) },
  { id: 'legendary_pet', name: 'Mascota legendaria', description: 'Incuba una mascota con poción legendaria', icon: '🌈', category: 'mascotas', test: (s) => s.inventory.pets.some((p) => ['gold', 'purple', 'white', 'rainbow'].includes(p.potion)) },

  // Tienda
  { id: 'buy_10', name: 'Cliente habitual', description: 'Realiza 10 compras', icon: '🛍️', category: 'tienda', test: (s) => buyCount(s) >= 10, progress: prog(buyCount, 10) },
  { id: 'buy_50', name: 'Gran consumidor', description: 'Realiza 50 compras', icon: '🛍️', category: 'tienda', test: (s) => buyCount(s) >= 50, progress: prog(buyCount, 50) },
  { id: 'gear_5', name: 'Bien pertrechado', description: 'Posee 5 objetos de equipo', icon: '🛡️', category: 'tienda', test: (s) => s.inventory.gearOwned.length >= 5, progress: prog((s) => s.inventory.gearOwned.length, 5) },
  { id: 'gear_20', name: 'Arsenal', description: 'Posee 20 objetos de equipo', icon: '⚔️', category: 'tienda', test: (s) => s.inventory.gearOwned.length >= 20, progress: prog((s) => s.inventory.gearOwned.length, 20) },
  { id: 'equipped', name: 'Listo para la batalla', description: 'Equipa 4 objetos', icon: '🛡️', category: 'tienda', test: (s) => Object.values(s.inventory.equipped).filter(Boolean).length >= 4 },
  { id: 'legendary_gear', name: 'Brillo propio', description: 'Posee 3 objetos legendarios', icon: '🌟', category: 'tienda', test: (s) => legendaryGear(s) >= 3, progress: prog(legendaryGear, 3) },
  { id: 'consumables_20', name: 'Botiquín', description: 'Acumula 20 consumibles', icon: '🧪', category: 'tienda', test: (s) => consumableCount(s) >= 20, progress: prog(consumableCount, 20) },
  { id: 'mythic_gear', name: 'Portador de mitos', description: 'Posee 4 objetos míticos', icon: '🌟', category: 'tienda', test: (s) => mythicGear(s) >= 4, progress: prog(mythicGear, 4) },
  { id: 'gear_40', name: 'Arsenal legendario', description: 'Posee 40 objetos de equipo', icon: '⚔️', category: 'tienda', test: (s) => s.inventory.gearOwned.length >= 40, progress: prog((s) => s.inventory.gearOwned.length, 40) },

  // Gimnasio
  { id: 'gym_first', name: 'Primer entrenamiento', description: 'Completa una sesión de gimnasio', icon: '🏋️', category: 'gimnasio', test: (s) => muscleSessions(s) >= 1, progress: prog(muscleSessions, 1) },
  { id: 'gym_10', name: 'Asiduo', description: 'Completa 10 sesiones de gimnasio', icon: '💪', category: 'gimnasio', test: (s) => muscleSessions(s) >= 10, progress: prog(muscleSessions, 10) },
  { id: 'gym_25', name: 'Entrenador', description: 'Completa 25 sesiones de gimnasio', icon: '💪', category: 'gimnasio', test: (s) => muscleSessions(s) >= 25, progress: prog(muscleSessions, 25) },
  { id: 'gym_50', name: 'Atleta', description: 'Completa 50 sesiones de gimnasio', icon: '🏅', category: 'gimnasio', test: (s) => muscleSessions(s) >= 50, progress: prog(muscleSessions, 50) },
  { id: 'gym_muscle_10', name: 'Músculo de acero', description: 'Lleva un músculo al nivel 10', icon: '🦾', category: 'gimnasio', test: (s) => Object.values(s.gym.muscles).some((m) => m.level >= 10) },
  { id: 'gym_muscle_20', name: 'Fibra épica', description: 'Lleva un músculo al nivel 20', icon: '🦾', category: 'gimnasio', test: (s) => Object.values(s.gym.muscles).some((m) => m.level >= 20) },
  { id: 'gym_1000xp', name: 'Masa crítica', description: 'Acumula 1000 XP muscular', icon: '📈', category: 'gimnasio', test: (s) => muscleXp(s) >= 1000, progress: prog(muscleXp, 1000) },
  { id: 'gym_all', name: 'Cuerpo completo', description: 'Entrena los 12 grupos musculares', icon: '🧍', category: 'gimnasio', test: (s) => Object.values(s.gym.muscles).every((m) => m.sessions > 0) },
  { id: 'gym_all_5', name: 'Simetría', description: 'Todos los músculos al nivel 5', icon: '⚖️', category: 'gimnasio', test: (s) => Object.values(s.gym.muscles).every((m) => m.level >= 5) },
  { id: 'gym_week', name: 'Semana fuerte', description: 'Entrena 4 días distintos', icon: '📊', category: 'gimnasio', test: (s) => gymDays(s) >= 4, progress: prog(gymDays, 4) },
  { id: 'gym_month', name: 'Constancia muscular', description: 'Entrena 20 días distintos', icon: '🗓️', category: 'gimnasio', test: (s) => gymDays(s) >= 20, progress: prog(gymDays, 20) },
  { id: 'gym_100', name: 'Cultura del esfuerzo', description: 'Completa 100 sesiones de gimnasio', icon: '🏆', category: 'gimnasio', test: (s) => muscleSessions(s) >= 100, progress: prog(muscleSessions, 100) },
  { id: 'gym_5000xp', name: 'Hipertrofia legendaria', description: 'Acumula 5000 XP muscular', icon: '🦍', category: 'gimnasio', test: (s) => muscleXp(s) >= 5000, progress: prog(muscleXp, 5000) },
];

export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);

export const CATEGORY_LABELS: Record<AchievementCategory, string> = {
  general: 'General',
  personaje: 'Personaje',
  tareas: 'Tareas',
  economia: 'Economía',
  mascotas: 'Mascotas',
  tienda: 'Tienda',
  gimnasio: 'Gimnasio',
  metas: 'Metas',
};
