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
];
