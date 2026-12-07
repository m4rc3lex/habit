import type { PersistedState } from '../store/types';

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  test: (s: PersistedState) => boolean;
}

const countCompleted = (s: PersistedState, type: string) =>
  s.tasks.filter((t) => t.type === type && (type === 'todo' ? t.completed : true))
    .reduce((n, t) => n + (type === 'todo' ? 1 : t.completedDates.length), 0);

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_step', name: 'Primer paso', description: 'Completa tu primera tarea', icon: '👣', test: (s) => s.tasks.some((t) => t.history.length > 0 || t.completed) },
  { id: 'level_5', name: 'Aprendiz', description: 'Llega al nivel 5', icon: '⭐', test: (s) => s.profile.level >= 5 },
  { id: 'level_10', name: 'Veterano', description: 'Llega al nivel 10', icon: '🌟', test: (s) => s.profile.level >= 10 },
  { id: 'level_25', name: 'Leyenda', description: 'Llega al nivel 25', icon: '🏆', test: (s) => s.profile.level >= 25 },
  { id: 'streak_7', name: 'Constancia', description: '7 días perfectos seguidos', icon: '📅', test: (s) => s.profile.bestPerfectStreak >= 7 },
  { id: 'streak_30', name: 'Imparable', description: '30 días perfectos seguidos', icon: '🔥', test: (s) => s.profile.bestPerfectStreak >= 30 },
  { id: 'combo_10', name: 'En racha', description: 'Alcanza un combo de 10', icon: '⚡', test: (s) => s.profile.bestCombo >= 10 },
  { id: 'gold_1000', name: 'Tesoro', description: 'Acumula 1000 de oro', icon: '💰', test: (s) => s.profile.gold >= 1000 },
  { id: 'habit_100', name: 'Costumbre', description: 'Registra 100 hábitos positivos', icon: '🔁', test: (s) => s.tasks.filter((t) => t.type === 'habit').reduce((n, t) => n + t.up, 0) >= 100 },
  { id: 'todo_50', name: 'Organizado', description: 'Completa 50 pendientes', icon: '✅', test: (s) => countCompleted(s, 'todo') >= 50 },
  { id: 'daily_100', name: 'Disciplina', description: 'Completa 100 diarias', icon: '📆', test: (s) => countCompleted(s, 'daily') >= 100 },
  { id: 'first_pet', name: 'Nuevo amigo', description: 'Incuba tu primera mascota', icon: '🐾', test: (s) => s.inventory.pets.length >= 1 },
  { id: 'first_mount', name: 'Jinete', description: 'Desbloquea tu primera montura', icon: '🐎', test: (s) => s.inventory.mounts.length >= 1 },
  { id: 'collector', name: 'Coleccionista', description: 'Tiene 5 mascotas', icon: '🎒', test: (s) => s.inventory.pets.length >= 5 },
  { id: 'equipped', name: 'Bien armado', description: 'Equipa 4 objetos', icon: '🛡️', test: (s) => Object.values(s.inventory.equipped).filter(Boolean).length >= 4 },
  { id: 'quest_done', name: 'Misión cumplida', description: 'Completa una misión personal', icon: '🎯', test: (s) => s.quests.some((q) => q.completedAt) },
  { id: 'gym_first', name: 'Primer entrenamiento', description: 'Completa una sesión de gimnasio', icon: '🏋️', test: (s) => s.gym.sessions.length >= 1 },
  { id: 'gym_10', name: 'Asiduo', description: 'Completa 10 sesiones de gimnasio', icon: '💪', test: (s) => s.gym.sessions.length >= 10 },
  { id: 'gym_muscle_10', name: 'Músculo de acero', description: 'Lleva un músculo al nivel 10', icon: '🦾', test: (s) => Object.values(s.gym.muscles).some((m) => m.level >= 10) },
  { id: 'gym_all', name: 'Cuerpo completo', description: 'Entrena los 12 grupos musculares', icon: '🧍', test: (s) => Object.values(s.gym.muscles).every((m) => m.sessions > 0) },
  { id: 'gym_week', name: 'Semana fuerte', description: 'Entrena 4 días en una semana', icon: '📊', test: (s) => {
    const days = new Set(s.gym.sessions.map((session) => session.date)).size;
    return days >= 4;
  } },
];

export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);
