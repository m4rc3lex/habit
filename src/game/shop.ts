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
  currency?: 'gold' | 'gems';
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
  { id: 'set_guardian', name: 'Conjunto del guardián', items: ['g_head_5', 'g_armor_5', 'g_shield_4', 'g_weapon_16'], bonus: { xp: 25, hp: 40, mana: 20 } },
  { id: 'set_shadow', name: 'Conjunto de la sombra', items: ['g_head_2', 'g_armor_2', 'g_shield_2', 'g_weapon_10'], bonus: { xp: 12, gold: 25 } },
  { id: 'set_healer', name: 'Conjunto del sanador', items: ['g_head_3', 'g_armor_2', 'g_shield_2', 'g_weapon_11'], bonus: { hp: 30, mana: 25 } },
  { id: 'set_titan', name: 'Conjunto del titán', items: ['g_head_2', 'g_armor_5', 'g_shield_4', 'g_weapon_9'], bonus: { xp: 18, hp: 35 } },
  { id: 'set_mythic', name: 'Conjunto mítico', items: ['g_mythic_head', 'g_mythic_armor', 'g_mythic_shield', 'g_mythic_weapon'], bonus: { xp: 60, gold: 30, hp: 80, mana: 50 } },
  { id: 'set_stellar', name: 'Conjunto estelar', items: ['g_gem_shield', 'g_gem_weapon'], bonus: { xp: 20, mana: 30 } },
];

export const RARITY_LABELS: Record<Rarity, string> = {
  common: 'Común',
  rare: 'Raro',
  epic: 'Épico',
  legendary: 'Legendario',
  mythic: 'Mítico',
};

export const RARITY_COLORS: Record<Rarity, string> = {
  common: '#a9a9b8',
  rare: '#4aa8ff',
  epic: '#b06bff',
  legendary: '#f5a623',
  mythic: '#ff4fa3',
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

  // ---- Tier 5: equipo legendario ----
  { id: 'g_head_5', name: 'Corona celestial', kind: 'gear', slot: 'head', price: 2600, level: 30, rarity: 'legendary', icon: '👑', description: '+25 XP, +30 HP, +20 mana · Guardián', bonuses: { xp: 25, hp: 30, mana: 20 }, set: 'set_guardian' },
  { id: 'g_armor_5', name: 'Armadura titánica', kind: 'gear', slot: 'armor', price: 2800, level: 30, rarity: 'legendary', icon: '🛡️', description: '+45 HP, +15 XP · Titán', bonuses: { hp: 45, xp: 15 }, set: 'set_titan' },
  { id: 'g_shield_4', name: 'Aegis celestial', kind: 'gear', slot: 'shield', price: 2400, level: 30, rarity: 'legendary', icon: '🔰', description: '+40 HP, +15 mana · Guardián', bonuses: { hp: 40, mana: 15 }, set: 'set_guardian' },
  { id: 'g_weapon_12', name: 'Espada celestial', kind: 'gear', slot: 'weapon', price: 2700, level: 30, class: 'warrior', rarity: 'legendary', icon: '⚔️', description: '+35 XP', bonuses: { xp: 35 } },
  { id: 'g_weapon_13', name: 'Bastón del cosmos', kind: 'gear', slot: 'weapon', price: 2700, level: 30, class: 'mage', rarity: 'legendary', icon: '🌟', description: '+25 XP, +25 mana', bonuses: { xp: 25, mana: 25 } },
  { id: 'g_weapon_14', name: 'Daga espectral', kind: 'gear', slot: 'weapon', price: 2700, level: 30, class: 'rogue', rarity: 'legendary', icon: '🗡️', description: '+20 XP, +30 oro', bonuses: { xp: 20, gold: 30 } },
  { id: 'g_weapon_15', name: 'Cayado divino', kind: 'gear', slot: 'weapon', price: 2700, level: 30, class: 'cleric', rarity: 'legendary', icon: '🔆', description: '+20 XP, +30 mana', bonuses: { xp: 20, mana: 30 } },
  { id: 'g_weapon_16', name: 'Espada del crepúsculo', kind: 'gear', slot: 'weapon', price: 3200, level: 35, rarity: 'legendary', icon: '🌅', description: '+40 XP, +20 oro · Guardián', bonuses: { xp: 40, gold: 20 }, set: 'set_guardian' },

  // ---- Más huevos ----
  { id: 'egg_lion', name: 'Huevo de león', kind: 'egg', key: 'lion', price: 220, rarity: 'rare', icon: '🥚', description: 'Incuba un león.' },
  { id: 'egg_bear', name: 'Huevo de oso', kind: 'egg', key: 'bear', price: 220, rarity: 'rare', icon: '🥚', description: 'Incuba un oso.' },
  { id: 'egg_rabbit', name: 'Huevo de conejo', kind: 'egg', key: 'rabbit', price: 100, rarity: 'common', icon: '🥚', description: 'Incuba un conejo.' },
  { id: 'egg_penguin', name: 'Huevo de pingüino', kind: 'egg', key: 'penguin', price: 170, rarity: 'rare', icon: '🥚', description: 'Incuba un pingüino.' },
  { id: 'egg_dolphin', name: 'Huevo de delfín', kind: 'egg', key: 'dolphin', price: 240, rarity: 'epic', icon: '🥚', description: 'Incuba un delfín.' },
  { id: 'egg_snake', name: 'Huevo de serpiente', kind: 'egg', key: 'snake', price: 160, rarity: 'rare', icon: '🥚', description: 'Incuba una serpiente.' },
  { id: 'egg_iceDragon', name: 'Huevo de dragón de hielo', kind: 'egg', key: 'iceDragon', price: 350, rarity: 'epic', icon: '🥚', description: 'Incuba un dragón de hielo.' },
  { id: 'egg_deer', name: 'Huevo de ciervo', kind: 'egg', key: 'deer', price: 180, rarity: 'rare', icon: '🥚', description: 'Incuba un ciervo.' },

  // ---- Más pociones ----
  { id: 'pot_orange', name: 'Poción naranja', kind: 'hatchingPotion', key: 'orange', price: 60, rarity: 'common', icon: '🍊', description: 'Cría una mascota naranja.' },
  { id: 'pot_cyan', name: 'Poción cian', kind: 'hatchingPotion', key: 'cyan', price: 70, rarity: 'rare', icon: '💠', description: 'Cría una mascota cian.' },
  { id: 'pot_silver', name: 'Poción plateada', kind: 'hatchingPotion', key: 'silver', price: 110, rarity: 'epic', icon: '🥈', description: 'Cría una mascota plateada.' },
  { id: 'pot_rainbow', name: 'Poción arcoíris', kind: 'hatchingPotion', key: 'rainbow', price: 250, rarity: 'legendary', icon: '🌈', description: 'Cría una mascota legendaria.' },

  // ---- Más comida ----
  { id: 'food_carrot', name: 'Zanahoria', kind: 'food', key: 'carrot', price: 16, rarity: 'common', icon: '🥕', description: '+2 de alimentación.' },
  { id: 'food_cheese', name: 'Queso', kind: 'food', key: 'cheese', price: 25, rarity: 'rare', icon: '🧀', description: '+3 de alimentación.' },
  { id: 'food_cookie', name: 'Galleta', kind: 'food', key: 'cookie', price: 30, rarity: 'rare', icon: '🍪', description: '+4 de alimentación.' },
  { id: 'food_salad', name: 'Ensalada', kind: 'food', key: 'salad', price: 18, rarity: 'common', icon: '🥗', description: '+2 de alimentación.' },

  // ---- Más consumibles ----
  { id: 'consumable_health_mega', name: 'Gran poción de vida', kind: 'consumable', key: 'healthMega', price: 60, rarity: 'rare', icon: '❤️‍🔥', description: 'Restaura 80 HP.' },
  { id: 'consumable_mana_mega', name: 'Gran poción de mana', kind: 'consumable', key: 'manaMega', price: 60, rarity: 'rare', icon: '💙', description: 'Restaura 80 mana.' },
  { id: 'consumable_xp_boost', name: 'Esencia de experiencia', kind: 'consumable', key: 'xpBoost', price: 130, rarity: 'epic', icon: '⚡', description: 'Duplica el XP de tus próximas 5 tareas.' },
  { id: 'consumable_gold_boost', name: 'Dedo de oro', kind: 'consumable', key: 'goldBoost', price: 120, rarity: 'epic', icon: '🪙', description: 'Duplica el oro de tus próximas 5 tareas.' },
  { id: 'consumable_damage_shield', name: 'Escudo protector', kind: 'consumable', key: 'damageShield', price: 90, rarity: 'rare', icon: '🛡️', description: '+25 de escudo.' },
  { id: 'consumable_gym_ticket', name: 'Boleto de gimnasio', kind: 'consumable', key: 'gymTicket', price: 140, rarity: 'epic', icon: '🏋️', description: '+60 XP al músculo más débil.' },
  { id: 'consumable_boss_bomb', name: 'Bomba de jefe', kind: 'consumable', key: 'bossBomb', price: 200, rarity: 'epic', icon: '💣', description: 'Inflige 250 de daño al jefe actual.' },

  // ---- Tier mítico (oro) ----
  { id: 'g_mythic_head', name: 'Corona del infinito', kind: 'gear', slot: 'head', price: 6000, level: 40, rarity: 'mythic', icon: '👑', description: '+40 XP, +50 HP, +40 mana · Conjunto mítico', bonuses: { xp: 40, hp: 50, mana: 40 }, set: 'set_mythic' },
  { id: 'g_mythic_armor', name: 'Armadura del cosmos', kind: 'gear', slot: 'armor', price: 6500, level: 40, rarity: 'mythic', icon: '🌌', description: '+80 HP, +30 XP · Conjunto mítico', bonuses: { hp: 80, xp: 30 }, set: 'set_mythic' },
  { id: 'g_mythic_shield', name: 'Bastión del infinito', kind: 'gear', slot: 'shield', price: 5500, level: 40, rarity: 'mythic', icon: '🛡️', description: '+60 HP, +30 mana · Conjunto mítico', bonuses: { hp: 60, mana: 30 }, set: 'set_mythic' },
  { id: 'g_mythic_weapon', name: 'Filo del infinito', kind: 'gear', slot: 'weapon', price: 7000, level: 40, rarity: 'mythic', icon: '⚔️', description: '+60 XP, +30 oro · Conjunto mítico', bonuses: { xp: 60, gold: 30 }, set: 'set_mythic' },

  // ---- Equipo con gemas ----
  { id: 'g_gem_weapon', name: 'Lanza estelar', kind: 'gear', slot: 'weapon', price: 10, currency: 'gems', level: 20, rarity: 'legendary', icon: '🌟', description: '+30 XP, +20 mana · Conjunto estelar', bonuses: { xp: 30, mana: 20 }, set: 'set_stellar' },
  { id: 'g_gem_shield', name: 'Bastión estelar', kind: 'gear', slot: 'shield', price: 8, currency: 'gems', level: 20, rarity: 'legendary', icon: '🔰', description: '+50 HP, +15 mana · Conjunto estelar', bonuses: { hp: 50, mana: 15 }, set: 'set_stellar' },

  // ---- Exclusivo de gemas: mascotas ----
  { id: 'gem_egg_griffin', name: 'Huevo de grifo', kind: 'egg', key: 'griffin', price: 6, currency: 'gems', rarity: 'epic', icon: '🥚', description: 'Incuba un grifo.' },
  { id: 'gem_egg_cosmic', name: 'Huevo cósmico', kind: 'egg', key: 'cosmic', price: 8, currency: 'gems', rarity: 'legendary', icon: '🥚', description: 'Incuba una criatura cósmica.' },
  { id: 'gem_egg_panda', name: 'Huevo de panda', kind: 'egg', key: 'panda', price: 5, currency: 'gems', rarity: 'epic', icon: '🥚', description: 'Incuba un panda.' },
  { id: 'gem_pot_aurora', name: 'Poción aurora', kind: 'hatchingPotion', key: 'aurora', price: 5, currency: 'gems', rarity: 'legendary', icon: '🌠', description: 'Cría una mascota aurora.' },
  { id: 'gem_pot_obsidian', name: 'Poción obsidiana', kind: 'hatchingPotion', key: 'obsidian', price: 4, currency: 'gems', rarity: 'epic', icon: '🖤', description: 'Cría una mascota de obsidiana.' },

  // ---- Exclusivo de gemas: consumibles ----
  { id: 'gem_consumable_hero', name: 'Elixir del héroe', kind: 'consumable', key: 'heroElixir', price: 5, currency: 'gems', rarity: 'legendary', icon: '🧴', description: '+150 XP al instante.' },
  { id: 'gem_consumable_treasure', name: 'Cofre enjoyado', kind: 'consumable', key: 'treasure', price: 5, currency: 'gems', rarity: 'legendary', icon: '🧰', description: '+300 oro al instante.' },
  { id: 'gem_consumable_barrier', name: 'Barrera arcana', kind: 'consumable', key: 'barrier', price: 4, currency: 'gems', rarity: 'epic', icon: '🔮', description: '+100 de escudo.' },
  { id: 'gem_consumable_fury', name: 'Furia estelar', kind: 'consumable', key: 'fury', price: 6, currency: 'gems', rarity: 'legendary', icon: '💥', description: '+10 de combo y +50 XP.' },
  { id: 'gem_consumable_phoenix', name: 'Fénix interior', kind: 'consumable', key: 'phoenix', price: 8, currency: 'gems', rarity: 'mythic', icon: '🔥', description: 'Restaura toda la vida y +100 de escudo.' },
];

export const itemById = (id: string) => SHOP.find((i) => i.id === id);

export const SLOT_LABELS: Record<GearSlot, string> = {
  head: 'Cabeza',
  armor: 'Armadura',
  shield: 'Escudo',
  weapon: 'Arma',
};
