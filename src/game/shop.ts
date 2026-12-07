import type { ClassId, GearSlot, Rarity } from '../store/types';

export type ItemKind = 'gear' | 'egg' | 'hatchingPotion' | 'food' | 'consumable';

export interface Bonuses {
  xp?: number;
  gold?: number;
  hp?: number;
  mana?: number;
}

export interface ShopItem {
  id: string;
  name: string;
  kind: ItemKind;
  price: number;
  icon: string;
  description: string;
  rarity: Rarity;
  slot?: GearSlot;
  level?: number;
  class?: ClassId | null;
  bonuses?: Bonuses;
  key?: string;
  set?: string;
}

export interface GearSet {
  id: string;
  name: string;
  items: string[];
  bonus: Bonuses;
}

export const SETS: GearSet[] = [
  { id: 'set_dragon', name: 'Conjunto del dragón', items: ['g_head_3', 'g_armor_3', 'g_weapon_6', 'g_shield_2'], bonus: { xp: 10, gold: 10 } },
  { id: 'set_apprentice', name: 'Conjunto del aprendiz', items: ['g_head_1', 'g_armor_1', 'g_weapon_1', 'g_shield_1'], bonus: { xp: 5, mana: 5 } },
  { id: 'set_void', name: 'Conjunto del vacío', items: ['g_head_4', 'g_armor_4', 'g_weapon_7', 'g_shield_3'], bonus: { xp: 20, gold: 15, mana: 10 } },
];

export const RARITY_LABELS: Record<Rarity, string> = {
  common: 'Común',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Legendario',
};

export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#a9a9b8',
  rare: '#4aa8ff',
  epic: '#b06bff',
  legendary: '#f5a623',
};

export const SHOP: ShopItem[] = [
  // ---- Equipo: cabeza ----
  { id: 'g_head_1', name: 'Capucha de aprendiz', kind: 'gear', slot: 'head', price: 40, level: 1, rarity: 'common', icon: '🎓', description: '+2 XP · Conjunto del aprendiz', bonuses: { xp: 2 }, set: 'set_apprentice' },
  { id: 'g_head_2', name: 'Casco de acero', kind: 'gear', slot: 'head', price: 180, level: 5, rarity: 'rare', icon: '🪖', description: '+5 XP, +10 HP', bonuses: { xp: 5, hp: 10 } },
  { id: 'g_head_3', name: 'Corona de sabiduría', kind: 'gear', slot: 'head', price: 650, level: 15, rarity: 'epic', icon: '👑', description: '+10 XP, +8 mana · Conjunto del dragón', bonuses: { xp: 10, mana: 8 }, set: 'set_dragon' },
  { id: 'g_head_4', name: 'Yelmo del vacío', kind: 'gear', slot: 'head', price: 1500, level: 25, rarity: 'legendary', icon: '🌑', description: '+18 XP, +20 HP, +12 mana', bonuses: { xp: 18, hp: 20, mana: 12 }, set: 'set_void' },

  // ---- Equipo: armadura ----
  { id: 'g_armor_1', name: 'Túnica humilde', kind: 'gear', slot: 'armor', price: 45, level: 1, rarity: 'common', icon: '👕', description: '+5 HP · Conjunto del aprendiz', bonuses: { hp: 5 }, set: 'set_apprentice' },
  { id: 'g_armor_2', name: 'Armadura de cuero', kind: 'gear', slot: 'armor', price: 200, level: 5, rarity: 'rare', icon: '🥋', description: '+15 HP, +2 XP', bonuses: { hp: 15, xp: 2 } },
  { id: 'g_armor_3', name: 'Armadura dimensional', kind: 'gear', slot: 'armor', price: 800, level: 15, rarity: 'epic', icon: '🦾', description: '+30 HP, +6 XP · Conjunto del dragón', bonuses: { hp: 30, xp: 6 }, set: 'set_dragon' },
  { id: 'g_armor_4', name: 'Coraza astral', kind: 'gear', slot: 'armor', price: 1700, level: 25, rarity: 'legendary', icon: '🌌', description: '+50 HP, +12 XP, +10 mana', bonuses: { hp: 50, xp: 12, mana: 10 }, set: 'set_void' },

  // ---- Equipo: escudo ----
  { id: 'g_shield_1', name: 'Escudo de madera', kind: 'gear', slot: 'shield', price: 35, level: 1, rarity: 'common', icon: '🛡️', description: '+5 HP · Conjunto del aprendiz', bonuses: { hp: 5 }, set: 'set_apprentice' },
  { id: 'g_shield_2', name: 'Escudo runico', kind: 'gear', slot: 'shield', price: 220, level: 7, rarity: 'rare', icon: '🔰', description: '+12 HP, +4 mana · Conjunto del dragón', bonuses: { hp: 12, mana: 4 }, set: 'set_dragon' },
  { id: 'g_shield_3', name: 'Aegis primordial', kind: 'gear', slot: 'shield', price: 1400, level: 24, rarity: 'legendary', icon: '🌀', description: '+35 HP, +10 mana', bonuses: { hp: 35, mana: 10 }, set: 'set_void' },

  // ---- Equipo: armas ----
  { id: 'g_weapon_1', name: 'Espada de práctica', kind: 'gear', slot: 'weapon', price: 50, level: 1, rarity: 'common', icon: '🗡️', description: '+3 XP · Conjunto del aprendiz', bonuses: { xp: 3 }, set: 'set_apprentice' },
  { id: 'g_weapon_2', name: 'Bastón arcano', kind: 'gear', slot: 'weapon', price: 230, level: 6, class: 'mage', rarity: 'rare', icon: '🪄', description: '+8 XP, +6 mana', bonuses: { xp: 8, mana: 6 } },
  { id: 'g_weapon_3', name: 'Hacha de guerra', kind: 'gear', slot: 'weapon', price: 240, level: 6, class: 'warrior', rarity: 'rare', icon: '🪓', description: '+12 XP', bonuses: { xp: 12 } },
  { id: 'g_weapon_4', name: 'Daga afilada', kind: 'gear', slot: 'weapon', price: 240, level: 6, class: 'rogue', rarity: 'rare', icon: '🔪', description: '+6 XP, +8 oro', bonuses: { xp: 6, gold: 8 } },
  { id: 'g_weapon_5', name: 'Cayado bendito', kind: 'gear', slot: 'weapon', price: 240, level: 6, class: 'cleric', rarity: 'rare', icon: '🏅', description: '+6 XP, +8 mana', bonuses: { xp: 6, mana: 8 } },
  { id: 'g_weapon_8', name: 'Bastón de los astros', kind: 'gear', slot: 'weapon', price: 950, level: 14, class: 'mage', rarity: 'epic', icon: '🌟', description: '+16 XP, +14 mana', bonuses: { xp: 16, mana: 14 } },
  { id: 'g_weapon_9', name: 'Hacha titánica', kind: 'gear', slot: 'weapon', price: 950, level: 14, class: 'warrior', rarity: 'epic', icon: '🪓', description: '+22 XP', bonuses: { xp: 22 } },
  { id: 'g_weapon_10', name: 'Daga de sombras', kind: 'gear', slot: 'weapon', price: 950, level: 14, class: 'rogue', rarity: 'epic', icon: '🗡️', description: '+12 XP, +18 oro', bonuses: { xp: 12, gold: 18 } },
  { id: 'g_weapon_11', name: 'Cayado de aurora', kind: 'gear', slot: 'weapon', price: 950, level: 14, class: 'cleric', rarity: 'epic', icon: '🔆', description: '+12 XP, +16 mana', bonuses: { xp: 12, mana: 16 } },
  { id: 'g_weapon_6', name: 'Espada luminosa', kind: 'gear', slot: 'weapon', price: 900, level: 16, rarity: 'epic', icon: '⚔️', description: '+18 XP, +10 oro · Conjunto del dragón', bonuses: { xp: 18, gold: 10 }, set: 'set_dragon' },
  { id: 'g_weapon_7', name: 'Filo del vacío', kind: 'gear', slot: 'weapon', price: 1900, level: 26, rarity: 'legendary', icon: '🕳️', description: '+30 XP, +20 oro', bonuses: { xp: 30, gold: 20 }, set: 'set_void' },

  // ---- Huevos ----
  { id: 'egg_dragon', name: 'Huevo de dragón', kind: 'egg', key: 'dragon', price: 120, rarity: 'rare', icon: '🥚', description: 'Incuba un dragón.' },
  { id: 'egg_phoenix', name: 'Huevo de fénix', kind: 'egg', key: 'phoenix', price: 160, rarity: 'epic', icon: '🥚', description: 'Incuba un fénix.' },
  { id: 'egg_wolf', name: 'Huevo de lobo', kind: 'egg', key: 'wolf', price: 90, rarity: 'common', icon: '🥚', description: 'Incuba un lobo.' },
  { id: 'egg_fox', name: 'Huevo de zorro', kind: 'egg', key: 'fox', price: 90, rarity: 'common', icon: '🥚', description: 'Incuba un zorro.' },
  { id: 'egg_unicorn', name: 'Huevo de unicornio', kind: 'egg', key: 'unicorn', price: 200, rarity: 'epic', icon: '🥚', description: 'Incuba un unicornio.' },
  { id: 'egg_slime', name: 'Huevo de slime', kind: 'egg', key: 'slime', price: 60, rarity: 'common', icon: '🥚', description: 'Incuba un slime.' },
  { id: 'egg_tiger', name: 'Huevo de tigre', kind: 'egg', key: 'tiger', price: 180, rarity: 'rare', icon: '🥚', description: 'Incuba un tigre.' },
  { id: 'egg_turtle', name: 'Huevo de tortuga', kind: 'egg', key: 'turtle', price: 140, rarity: 'rare', icon: '🥚', description: 'Incuba una tortuga.' },
  { id: 'egg_owl', name: 'Huevo de búho', kind: 'egg', key: 'owl', price: 130, rarity: 'rare', icon: '🥚', description: 'Incuba un búho.' },
  { id: 'egg_cat', name: 'Huevo de gato', kind: 'egg', key: 'cat', price: 70, rarity: 'common', icon: '🥚', description: 'Incuba un gato.' },

  // ---- Pociones de incubación ----
  { id: 'pot_base', name: 'Poción base', kind: 'hatchingPotion', key: 'base', price: 30, rarity: 'common', icon: '🧪', description: 'Cría una mascota clásica.' },
  { id: 'pot_pink', name: 'Poción rosa', kind: 'hatchingPotion', key: 'pink', price: 45, rarity: 'common', icon: '🌸', description: 'Cría una mascota rosa.' },
  { id: 'pot_red', name: 'Poción roja', kind: 'hatchingPotion', key: 'red', price: 45, rarity: 'common', icon: '🔥', description: 'Cría una mascota roja.' },
  { id: 'pot_blue', name: 'Poción azul', kind: 'hatchingPotion', key: 'blue', price: 45, rarity: 'common', icon: '💧', description: 'Cría una mascota azul.' },
  { id: 'pot_green', name: 'Poción verde', kind: 'hatchingPotion', key: 'green', price: 45, rarity: 'common', icon: '🍃', description: 'Cría una mascota verde.' },
  { id: 'pot_gold', name: 'Poción dorada', kind: 'hatchingPotion', key: 'gold', price: 70, rarity: 'rare', icon: '✨', description: 'Cría una mascota dorada.' },
  { id: 'pot_purple', name: 'Poción violeta', kind: 'hatchingPotion', key: 'purple', price: 90, rarity: 'epic', icon: '💜', description: 'Cría una mascota violeta.' },
  { id: 'pot_white', name: 'Poción plateada', kind: 'hatchingPotion', key: 'white', price: 100, rarity: 'epic', icon: '⚪', description: 'Cría una mascota plateada.' },

  // ---- Comida ----
  { id: 'food_apple', name: 'Manzana', kind: 'food', key: 'apple', price: 10, rarity: 'common', icon: '🍎', description: '+1 de alimentación.' },
  { id: 'food_meat', name: 'Carne', kind: 'food', key: 'meat', price: 15, rarity: 'common', icon: '🥩', description: '+2 de alimentación.' },
  { id: 'food_fish', name: 'Pescado', kind: 'food', key: 'fish', price: 15, rarity: 'common', icon: '🐟', description: '+2 de alimentación.' },
  { id: 'food_milk', name: 'Leche', kind: 'food', key: 'milk', price: 12, rarity: 'common', icon: '🥛', description: '+1 de alimentación.' },
  { id: 'food_honey', name: 'Miel', kind: 'food', key: 'honey', price: 20, rarity: 'rare', icon: '🍯', description: '+3 de alimentación.' },
  { id: 'food_fruit', name: 'Fruta', kind: 'food', key: 'fruit', price: 12, rarity: 'common', icon: '🍇', description: '+1 de alimentación.' },
  { id: 'food_protein', name: 'Barrita proteica', kind: 'food', key: 'protein', price: 35, rarity: 'rare', icon: '🍫', description: '+4 de alimentación.' },
  { id: 'food_cake', name: 'Pastel real', kind: 'food', key: 'cake', price: 60, rarity: 'epic', icon: '🎂', description: '+5 de alimentación.' },

  // ---- Consumibles ----
  { id: 'health_potion', name: 'Poción de vida', kind: 'consumable', key: 'health', price: 25, rarity: 'common', icon: '❤️', description: 'Restaura 30 HP al instante.' },
  { id: 'mana_potion', name: 'Poción de mana', kind: 'consumable', key: 'mana', price: 25, rarity: 'common', icon: '💙', description: 'Restaura 30 mana al instante.' },
  { id: 'consumable_xp', name: 'Frasco de experiencia', kind: 'consumable', key: 'xp', price: 90, rarity: 'rare', icon: '⭐', description: '+50 XP al instante.' },
  { id: 'consumable_gold', name: 'Bolsa de oro', kind: 'consumable', key: 'gold', price: 60, rarity: 'rare', icon: '💰', description: '+60 oro al instante.' },
  { id: 'consumable_combo', name: 'Chispa de combo', kind: 'consumable', key: 'combo', price: 80, rarity: 'rare', icon: '⚡', description: '+3 de combo y +50 XP.' },
  { id: 'consumable_streak', name: 'Escudo de racha', kind: 'consumable', key: 'streakShield', price: 120, rarity: 'epic', icon: '🧊', description: 'Protege tu racha del próximo fallo.' },
  { id: 'consumable_revive', name: 'Revivir', kind: 'consumable', key: 'revive', price: 70, rarity: 'rare', icon: '💫', description: 'Restaura toda la vida.' },
  { id: 'consumable_crit', name: 'Dado de la suerte', kind: 'consumable', key: 'critBoost', price: 110, rarity: 'epic', icon: '🎲', description: 'Tus próximos 3 hábitos serán críticos.' },
  { id: 'consumable_quest', name: 'Pase de misión', kind: 'consumable', key: 'questSkip', price: 150, rarity: 'legendary', icon: '🎟️', description: 'Avanza 2 pasos tu misión activa.' },
];

export const itemById = (id: string) => SHOP.find((i) => i.id === id);

export const SLOT_LABELS: Record<GearSlot, string> = {
  head: 'Cabeza',
  armor: 'Armadura',
  shield: 'Escudo',
  weapon: 'Arma',
};
