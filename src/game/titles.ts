import type { PersistedState } from '../store/types';

export interface Title {
  id: string;
  name: string;
  icon: string;
  description: string;
  unlock: (s: PersistedState) => boolean;
}

const hasBoss = (s: PersistedState, id: string) => s.boss.defeated.includes(id);
const level = (s: PersistedState) => s.profile.level;
const achievements = (s: PersistedState) => s.achievements.length;

export const TITLES: Title[] = [
  { id: 'title_novato', name: 'Novato', icon: '🌱', description: 'Todo héroe empieza con un paso.', unlock: () => true },
  { id: 'title_slime', name: 'Cazador de slimes', icon: '🟢', description: 'Derrota al Slime gigante.', unlock: (s) => hasBoss(s, 'boss_slime') },
  { id: 'title_goblin', name: 'Azote de goblins', icon: '👺', description: 'Derrota al Rey goblin.', unlock: (s) => hasBoss(s, 'boss_goblin') },
  { id: 'title_skeleton', name: 'Rompehuesos', icon: '💀', description: 'Derrota al Guerrero esquelético.', unlock: (s) => hasBoss(s, 'boss_skeleton') },
  { id: 'title_ogre', name: 'Domador de ogros', icon: '👹', description: 'Derrota al Ogro montés.', unlock: (s) => hasBoss(s, 'boss_ogre') },
  { id: 'title_golem', name: 'Golpe de piedra', icon: '🗿', description: 'Derrota al Golem de piedra.', unlock: (s) => hasBoss(s, 'boss_golem') },
  { id: 'title_wyvern', name: 'Cazador de wyverns', icon: '🐲', description: 'Derrota a la Wyvern de ceniza.', unlock: (s) => hasBoss(s, 'boss_wyvern') },
  { id: 'title_dark_knight', name: 'Luz en la oscuridad', icon: '🛡️', description: 'Derrota al Caballero oscuro.', unlock: (s) => hasBoss(s, 'boss_dark_knight') },
  { id: 'title_dragon', name: 'Cazadragones', icon: '🐉', description: 'Derrota al Dragón anciano.', unlock: (s) => hasBoss(s, 'boss_dragon') },
  { id: 'title_demon', name: 'Azote del abismo', icon: '😈', description: 'Derrota al Demonio del abismo.', unlock: (s) => hasBoss(s, 'boss_demon') },
  { id: 'title_void', name: 'Señor del vacío', icon: '🌌', description: 'Derrota al Titán del vacío.', unlock: (s) => hasBoss(s, 'boss_void') },
  { id: 'title_eternal', name: 'Devorador de devoradores', icon: '🌀', description: 'Derrota a un jefe eterno.', unlock: (s) => s.boss.defeated.some((id) => id.startsWith('boss_eternal')) },
  { id: 'title_veterano', name: 'Veterano', icon: '⭐', description: 'Alcanza el nivel 10.', unlock: (s) => level(s) >= 10 },
  { id: 'title_leyenda', name: 'Leyenda', icon: '🏆', description: 'Alcanza el nivel 25.', unlock: (s) => level(s) >= 25 },
  { id: 'title_inmortal', name: 'Inmortal', icon: '🌠', description: 'Alcanza el nivel 50.', unlock: (s) => level(s) >= 50 },
  { id: 'title_coleccionista', name: 'Coleccionista', icon: '🎒', description: 'Ten 10 mascotas.', unlock: (s) => s.inventory.pets.length >= 10 },
  { id: 'title_magnate', name: 'Magnate', icon: '💰', description: 'Acumula 10 000 de oro.', unlock: (s) => s.profile.gold >= 10000 },
  { id: 'title_maraton', name: 'Maratoniano', icon: '🔥', description: 'Consigue 30 días perfectos seguidos.', unlock: (s) => s.profile.bestPerfectStreak >= 30 },
  { id: 'title_sabio', name: 'Sabio arcano', icon: '🔮', description: 'Usa 50 habilidades.', unlock: (s) => s.logs.filter((l) => l.text.startsWith('Habilidad:')).length >= 50 },
  { id: 'title_gymrat', name: 'Titán del gimnasio', icon: '💪', description: 'Completa 50 sesiones de gimnasio.', unlock: (s) => s.gym.sessions.length >= 50 },
  { id: 'title_erudito', name: 'Erudito', icon: '📚', description: 'Desbloquea 40 logros.', unlock: (s) => achievements(s) >= 40 },
  { id: 'title_completista', name: 'Completista', icon: '👑', description: 'Desbloquea 70 logros.', unlock: (s) => achievements(s) >= 70 },
  { id: 'title_gemologo', name: 'Gemólogo', icon: '💎', description: 'Acumula 50 gemas.', unlock: (s) => s.profile.gems >= 50 },
  { id: 'title_mitico', name: 'Portador de mitos', icon: '🌟', description: 'Posee 4 objetos míticos.', unlock: (s) => s.inventory.gearOwned.filter((id) => id.startsWith('g_mythic')).length >= 4 },
];

export const titleById = (id: string | null | undefined) => TITLES.find((t) => t.id === id) || null;

export function unlockedTitles(s: PersistedState): Title[] {
  return TITLES.filter((t) => t.unlock(s));
}
