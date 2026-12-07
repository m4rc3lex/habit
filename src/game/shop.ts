import type { ClassId, GearSlot } from '../store/types';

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
  slot?: GearSlot;
  level?: number;
  class?: ClassId | null;
  bonuses?: Bonuses;
  key?: string;
}

export const SHOP: ShopItem[] = [
  // Equipo
  { id: 'g_head_1', name: 'Capucha de aprendiz', kind: 'gear', slot: 'head', price: 40, level: 1, icon: '🎓', description: '+2 XP', bonuses: { xp: 2 } },
  { id: 'g_head_2', name: 'Casco de acero', kind: 'gear', slot: 'head', price: 180, level: 5, icon: '🪖', description: '+5 XP, +10 HP', bonuses: { xp: 5, hp: 10 } },
  { id: 'g_head_3', name: 'Corona de sabiduría', kind: 'gear', slot: 'head', price: 650, level: 15, icon: '👑', description: '+10 XP, +8 mana', bonuses: { xp: 10, mana: 8 } },
  { id: 'g_armor_1', name: 'Túnica humilde', kind: 'gear', slot: 'armor', price: 45, level: 1, icon: '👕', description: '+5 HP', bonuses: { hp: 5 } },
  { id: 'g_armor_2', name: 'Armadura de cuero', kind: 'gear', slot: 'armor', price: 200, level: 5, icon: '🥋', description: '+15 HP, +2 XP', bonuses: { hp: 15, xp: 2 } },
  { id: 'g_armor_3', name: 'Armadura dimensional', kind: 'gear', slot: 'armor', price: 800, level: 15, icon: '🦾', description: '+30 HP, +6 XP', bonuses: { hp: 30, xp: 6 } },
  { id: 'g_shield_1', name: 'Escudo de madera', kind: 'gear', slot: 'shield', price: 35, level: 1, icon: '🛡️', description: '+5 HP', bonuses: { hp: 5 } },
  { id: 'g_shield_2', name: 'Escudo runico', kind: 'gear', slot: 'shield', price: 220, level: 7, icon: '🔰', description: '+12 HP, +4 mana', bonuses: { hp: 12, mana: 4 } },
  { id: 'g_weapon_1', name: 'Espada de práctica', kind: 'gear', slot: 'weapon', price: 50, level: 1, icon: '🗡️', description: '+3 XP', bonuses: { xp: 3 } },
  { id: 'g_weapon_2', name: 'Bastón arcano', kind: 'gear', slot: 'weapon', price: 230, level: 6, class: 'mage', icon: '🪄', description: '+8 XP, +6 mana', bonuses: { xp: 8, mana: 6 } },
  { id: 'g_weapon_3', name: 'Hacha de guerra', kind: 'gear', slot: 'weapon', price: 240, level: 6, class: 'warrior', icon: '🪓', description: '+12 XP', bonuses: { xp: 12 } },
  { id: 'g_weapon_4', name: 'Daga afilada', kind: 'gear', slot: 'weapon', price: 240, level: 6, class: 'rogue', icon: '🔪', description: '+6 XP, +8 oro', bonuses: { xp: 6, gold: 8 } },
  { id: 'g_weapon_5', name: 'Cayado bendito', kind: 'gear', slot: 'weapon', price: 240, level: 6, class: 'cleric', icon: '🏅', description: '+6 XP, +8 mana', bonuses: { xp: 6, mana: 8 } },
  { id: 'g_weapon_6', name: 'Espada luminosa', kind: 'gear', slot: 'weapon', price: 900, level: 16, icon: '⚔️', description: '+18 XP, +10 oro', bonuses: { xp: 18, gold: 10 } },

  // Huevos
  { id: 'egg_dragon', name: 'Huevo de dragón', kind: 'egg', key: 'dragon', price: 120, icon: '🥚', description: 'Incuba un dragón.' },
  { id: 'egg_phoenix', name: 'Huevo de fénix', kind: 'egg', key: 'phoenix', price: 160, icon: '🥚', description: 'Incuba un fénix.' },
  { id: 'egg_wolf', name: 'Huevo de lobo', kind: 'egg', key: 'wolf', price: 90, icon: '🥚', description: 'Incuba un lobo.' },
  { id: 'egg_fox', name: 'Huevo de zorro', kind: 'egg', key: 'fox', price: 90, icon: '🥚', description: 'Incuba un zorro.' },
  { id: 'egg_unicorn', name: 'Huevo de unicornio', kind: 'egg', key: 'unicorn', price: 200, icon: '🥚', description: 'Incuba un unicornio.' },
  { id: 'egg_slime', name: 'Huevo de slime', kind: 'egg', key: 'slime', price: 60, icon: '🥚', description: 'Incuba un slime.' },

  // Pociones de incubación
  { id: 'pot_base', name: 'Poción base', kind: 'hatchingPotion', key: 'base', price: 30, icon: '🧪', description: 'Cría una mascota clásica.' },
  { id: 'pot_pink', name: 'Poción rosa', kind: 'hatchingPotion', key: 'pink', price: 45, icon: '🌸', description: 'Cría una mascota rosa.' },
  { id: 'pot_red', name: 'Poción roja', kind: 'hatchingPotion', key: 'red', price: 45, icon: '🔥', description: 'Cría una mascota roja.' },
  { id: 'pot_blue', name: 'Poción azul', kind: 'hatchingPotion', key: 'blue', price: 45, icon: '💧', description: 'Cría una mascota azul.' },
  { id: 'pot_green', name: 'Poción verde', kind: 'hatchingPotion', key: 'green', price: 45, icon: '🍃', description: 'Cría una mascota verde.' },
  { id: 'pot_gold', name: 'Poción dorada', kind: 'hatchingPotion', key: 'gold', price: 70, icon: '✨', description: 'Cría una mascota dorada.' },

  // Comida
  { id: 'food_apple', name: 'Manzana', kind: 'food', key: 'apple', price: 10, icon: '🍎', description: '+1 de alimentación.' },
  { id: 'food_meat', name: 'Carne', kind: 'food', key: 'meat', price: 15, icon: '🥩', description: '+2 de alimentación.' },
  { id: 'food_fish', name: 'Pescado', kind: 'food', key: 'fish', price: 15, icon: '🐟', description: '+2 de alimentación.' },
  { id: 'food_milk', name: 'Leche', kind: 'food', key: 'milk', price: 12, icon: '🥛', description: '+1 de alimentación.' },
  { id: 'food_honey', name: 'Miel', kind: 'food', key: 'honey', price: 20, icon: '🍯', description: '+3 de alimentación.' },
  { id: 'food_fruit', name: 'Fruta', kind: 'food', key: 'fruit', price: 12, icon: '🍇', description: '+1 de alimentación.' },

  // Consumibles
  { id: 'health_potion', name: 'Poción de vida', kind: 'consumable', key: 'health', price: 25, icon: '❤️', description: 'Restaura 30 HP al instante.' },
  { id: 'mana_potion', name: 'Poción de mana', kind: 'consumable', key: 'mana', price: 25, icon: '💙', description: 'Restaura 30 mana al instante.' },
];

export const itemById = (id: string) => SHOP.find((i) => i.id === id);

export const SLOT_LABELS: Record<GearSlot, string> = {
  head: 'Cabeza',
  armor: 'Armadura',
  shield: 'Escudo',
  weapon: 'Arma',
};
