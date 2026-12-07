export interface QuestTemplate {
  id: string;
  title: string;
  description: string;
  goalType: 'dailies' | 'habits' | 'todos' | 'levels' | 'days';
  target: number;
  rewardGold: number;
  rewardXp: number;
  rewardGem: number;
  icon: string;
}

export const QUEST_TEMPLATES: QuestTemplate[] = [
  { id: 'q_daily_7', title: 'Semana disciplinada', description: 'Completa 7 diarias', goalType: 'dailies', target: 7, rewardGold: 80, rewardXp: 60, rewardGem: 1, icon: '📆' },
  { id: 'q_habit_20', title: 'Pequeños grandes pasos', description: 'Registra 20 hábitos positivos', goalType: 'habits', target: 20, rewardGold: 60, rewardXp: 50, rewardGem: 0, icon: '🔁' },
  { id: 'q_todo_10', title: 'Limpieza mental', description: 'Completa 10 pendientes', goalType: 'todos', target: 10, rewardGold: 70, rewardXp: 55, rewardGem: 0, icon: '✅' },
  { id: 'q_level_2', title: 'Creciendo', description: 'Sube 2 niveles', goalType: 'levels', target: 2, rewardGold: 100, rewardXp: 0, rewardGem: 1, icon: '📈' },
  { id: 'q_days_7', title: 'Racha de fuego', description: 'Consigue 7 días perfectos', goalType: 'days', target: 7, rewardGold: 120, rewardXp: 80, rewardGem: 2, icon: '🔥' },
];
