import type { BossInstance, BossState } from '../store/types';
import { today } from '../utils/date';

export interface BossTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  tier: number;
  hp: number;
  attack: number;
  rewardGold: number;
  rewardXp: number;
  rewardGems: number;
  titleId?: string;
}

export const BOSSES: BossTemplate[] = [
  {
    id: 'boss_slime', name: 'Slime gigante', icon: '🟢', tier: 1, hp: 120, attack: 2,
    rewardGold: 70, rewardXp: 60, rewardGems: 1, titleId: 'title_slime',
    description: 'Una masa pegajosa que bloquea el camino. Cualquier tarea le hace daño.',
  },
  {
    id: 'boss_goblin', name: 'Rey goblin', icon: '👺', tier: 2, hp: 200, attack: 3,
    rewardGold: 110, rewardXp: 90, rewardGems: 1, titleId: 'title_goblin',
    description: 'Codicioso y ruidoso. Roba oro a los viajeros distraídos.',
  },
  {
    id: 'boss_skeleton', name: 'Guerrero esquelético', icon: '💀', tier: 3, hp: 320, attack: 4,
    rewardGold: 160, rewardXp: 130, rewardGems: 1, titleId: 'title_skeleton',
    description: 'No siente dolor, pero tú sí. Mantén la constancia para romper sus huesos.',
  },
  {
    id: 'boss_ogre', name: 'Ogro montés', icon: '👹', tier: 4, hp: 480, attack: 5,
    rewardGold: 230, rewardXp: 180, rewardGems: 2, titleId: 'title_ogre',
    description: 'Lento pero brutal. Cada día sin tareas completadas te alcanzará su garrote.',
  },
  {
    id: 'boss_golem', name: 'Golem de piedra', icon: '🗿', tier: 5, hp: 700, attack: 6,
    rewardGold: 310, rewardXp: 250, rewardGems: 2, titleId: 'title_golem',
    description: 'Piedra antigua animada. Necesitarás muchos hábitos para agrietarlo.',
  },
  {
    id: 'boss_wyvern', name: 'Wyvern de ceniza', icon: '🐲', tier: 6, hp: 950, attack: 8,
    rewardGold: 420, rewardXp: 340, rewardGems: 2, titleId: 'title_wyvern',
    description: 'Sus alas levantan tormentas de ceniza. Ataca con fuego cada amanecer.',
  },
  {
    id: 'boss_dark_knight', name: 'Caballero oscuro', icon: '🛡️', tier: 7, hp: 1250, attack: 10,
    rewardGold: 560, rewardXp: 450, rewardGems: 3, titleId: 'title_dark_knight',
    description: 'Un campeón caído que busca rival. Su armadura guarda un corazón roto.',
  },
  {
    id: 'boss_dragon', name: 'Dragón anciano', icon: '🐉', tier: 8, hp: 1600, attack: 12,
    rewardGold: 720, rewardXp: 580, rewardGems: 3, titleId: 'title_dragon',
    description: 'El terror de los cielos. Solo la disciplina más férrea puede vencerlo.',
  },
  {
    id: 'boss_demon', name: 'Demonio del abismo', icon: '😈', tier: 9, hp: 2000, attack: 15,
    rewardGold: 900, rewardXp: 750, rewardGems: 4, titleId: 'title_demon',
    description: 'Susurra excusas al oído. Ignóralo y sigue completando tus tareas.',
  },
  {
    id: 'boss_void', name: 'Titán del vacío', icon: '🌌', tier: 10, hp: 2600, attack: 18,
    rewardGold: 1200, rewardXp: 1000, rewardGems: 5, titleId: 'title_void',
    description: 'El guardián final. Detrás de él solo queda el infinito.',
  },
];

export function bossTemplateById(id: string): BossTemplate | undefined {
  return BOSSES.find((b) => b.id === id);
}

function eternalBoss(level: number): BossInstance {
  const extra = level - BOSSES.length;
  const hp = 2600 + extra * 900;
  const date = today();
  return {
    templateId: `boss_eternal_${level}`,
    name: `Devorador de mundos ${level}`,
    icon: '🌀',
    description: 'Un enemigo sin fin generado por el vacío. Cada victoria lo hace más fuerte.',
    tier: level,
    hp,
    maxHp: hp,
    attack: 18 + extra * 3,
    rewardGold: 1200 + extra * 300,
    rewardXp: 1000 + extra * 250,
    rewardGems: 5 + Math.floor(extra / 2),
    titleId: 'title_eternal',
    startedAt: date,
  };
}

export function spawnBoss(defeated: string[]): BossInstance {
  const next = BOSSES.find((b) => !defeated.includes(b.id));
  const date = today();
  if (!next) return eternalBoss(BOSSES.length + 1 + Math.max(0, defeated.length - BOSSES.length));
  return {
    templateId: next.id,
    name: next.name,
    icon: next.icon,
    description: next.description,
    tier: next.tier,
    hp: next.hp,
    maxHp: next.hp,
    attack: next.attack,
    rewardGold: next.rewardGold,
    rewardXp: next.rewardXp,
    rewardGems: next.rewardGems,
    titleId: next.titleId,
    startedAt: date,
  };
}

export function emptyBoss(): BossState {
  return { active: spawnBoss([]), defeated: [], totalDamage: 0, log: [] };
}

export function normalizeBoss(raw: any): BossState {
  if (!raw || typeof raw !== 'object') return emptyBoss();
  const defeated = Array.isArray(raw.defeated) ? raw.defeated.filter((x: any) => typeof x === 'string') : [];
  const active = raw.active && typeof raw.active === 'object'
    ? {
        ...spawnBoss(defeated),
        ...raw.active,
        hp: Math.max(0, Number(raw.active.hp) || 0),
        maxHp: Math.max(1, Number(raw.active.maxHp) || 1),
        attack: Math.max(0, Number(raw.active.attack) || 0),
      }
    : spawnBoss(defeated);
  return {
    active,
    defeated,
    totalDamage: Math.max(0, Number(raw.totalDamage) || 0),
    log: Array.isArray(raw.log) ? raw.log.slice(-120) : [],
  };
}

/** El daño que una acción hace al jefe. */
export function bossDamage(xp: number): number {
  return Math.max(1, Math.round(xp));
}

export function bossProgressPct(boss: BossInstance | null): number {
  if (!boss) return 0;
  return Math.max(0, Math.min(100, Math.round((boss.hp / Math.max(1, boss.maxHp)) * 100)));
}
