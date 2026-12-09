export const EGG_NAMES: Record<string, string> = {
  dragon: 'Dragón',
  phoenix: 'Fénix',
  wolf: 'Lobo',
  fox: 'Zorro',
  unicorn: 'Unicornio',
  slime: 'Slime',
  tiger: 'Tigre',
  turtle: 'Tortuga',
  owl: 'Búho',
  cat: 'Gato',
  lion: 'León',
  bear: 'Oso',
  rabbit: 'Conejo',
  penguin: 'Pingüino',
  dolphin: 'Delfín',
  snake: 'Serpiente',
  iceDragon: 'Dragón de hielo',
  deer: 'Ciervo',
  griffin: 'Grifo',
  cosmic: 'Cósmico',
  panda: 'Panda',
};

export const POTION_NAMES: Record<string, string> = {
  base: '',
  pink: 'Rosa',
  red: 'Roja',
  blue: 'Azul',
  green: 'Verde',
  gold: 'Dorada',
  purple: 'Violeta',
  white: 'Plateada',
  orange: 'Naranja',
  cyan: 'Cian',
  rainbow: 'Arcoíris',
  aurora: 'Aurora',
  obsidian: 'Obsidiana',
};

export const POTION_COLORS: Record<string, string> = {
  base: '#b9a37a',
  pink: '#ff8fb1',
  red: '#e74c3c',
  blue: '#5b8def',
  green: '#4fbf7a',
  gold: '#f5c542',
  purple: '#b06bff',
  white: '#e8eefc',
  orange: '#ff9f43',
  cyan: '#4fd1c5',
  rainbow: 'linear-gradient(90deg,#ff5f6d,#ffc371,#4fd1c5,#8b6cff)',
  aurora: 'linear-gradient(135deg,#5bd68b,#4fd1c5,#8b6cff)',
  obsidian: '#2b2b3a',
};

export const FOOD_VALUE: Record<string, number> = {
  apple: 1,
  meat: 2,
  fish: 2,
  milk: 1,
  honey: 3,
  fruit: 1,
  protein: 4,
  cake: 5,
  carrot: 2,
  cheese: 3,
  cookie: 4,
  salad: 2,
};

export const FOOD_NAMES: Record<string, string> = {
  apple: 'Manzana',
  meat: 'Carne',
  fish: 'Pescado',
  milk: 'Leche',
  honey: 'Miel',
  fruit: 'Fruta',
  protein: 'Barrita proteica',
  cake: 'Pastel real',
  carrot: 'Zanahoria',
  cheese: 'Queso',
  cookie: 'Galleta',
  salad: 'Ensalada',
};

export function petName(egg: string, potion: string): string {
  const color = POTION_NAMES[potion] || 'Bebé';
  const animal = EGG_NAMES[egg] || 'Mascota';
  return color ? `${color} ${animal.toLowerCase()}` : animal;
}

export const MOUNTS: { id: string; egg: string; name: string; icon: string }[] = [
  { id: 'mount_dragon', egg: 'dragon', name: 'Dragón', icon: '🐉' },
  { id: 'mount_phoenix', egg: 'phoenix', name: 'Fénix', icon: '🦅' },
  { id: 'mount_wolf', egg: 'wolf', name: 'Lobo', icon: '🐺' },
  { id: 'mount_fox', egg: 'fox', name: 'Zorro', icon: '🦊' },
  { id: 'mount_unicorn', egg: 'unicorn', name: 'Unicornio', icon: '🦄' },
  { id: 'mount_slime', egg: 'slime', name: 'Slime', icon: '🟢' },
  { id: 'mount_tiger', egg: 'tiger', name: 'Tigre', icon: '🐯' },
  { id: 'mount_turtle', egg: 'turtle', name: 'Tortuga', icon: '🐢' },
  { id: 'mount_owl', egg: 'owl', name: 'Búho', icon: '🦉' },
  { id: 'mount_cat', egg: 'cat', name: 'Gato', icon: '🐈' },
  { id: 'mount_lion', egg: 'lion', name: 'León', icon: '🦁' },
  { id: 'mount_bear', egg: 'bear', name: 'Oso', icon: '🐻' },
  { id: 'mount_rabbit', egg: 'rabbit', name: 'Conejo', icon: '🐇' },
  { id: 'mount_penguin', egg: 'penguin', name: 'Pingüino', icon: '🐧' },
  { id: 'mount_dolphin', egg: 'dolphin', name: 'Delfín', icon: '🐬' },
  { id: 'mount_snake', egg: 'snake', name: 'Serpiente', icon: '🐍' },
  { id: 'mount_iceDragon', egg: 'iceDragon', name: 'Dragón de hielo', icon: '🐲' },
  { id: 'mount_deer', egg: 'deer', name: 'Ciervo', icon: '🦌' },
  { id: 'mount_griffin', egg: 'griffin', name: 'Grifo', icon: '🦅' },
  { id: 'mount_cosmic', egg: 'cosmic', name: 'Cósmico', icon: '🌌' },
  { id: 'mount_panda', egg: 'panda', name: 'Panda', icon: '🐼' },
];

export const EGG_EMOJI: Record<string, string> = {
  dragon: '🐉', phoenix: '🔥', wolf: '🐺', fox: '🦊', unicorn: '🦄', slime: '🟢',
  tiger: '🐯', turtle: '🐢', owl: '🦉', cat: '🐈', lion: '🦁', bear: '🐻',
  rabbit: '🐇', penguin: '🐧', dolphin: '🐬', snake: '🐍', iceDragon: '🐲', deer: '🦌',
  griffin: '🦅', cosmic: '🌌', panda: '🐼',
};
