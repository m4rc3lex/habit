export type Difficulty = 'trivial' | 'easy' | 'medium' | 'hard';
export type TaskType = 'habit' | 'daily' | 'todo' | 'reward';
export type ClassId = 'warrior' | 'mage' | 'rogue' | 'cleric';
export type ThemeId = 'pixel' | 'modern';
export type GearSlot = 'head' | 'armor' | 'shield' | 'weapon';

export interface RepeatRule {
  monday: boolean;
  tuesday: boolean;
  wednesday: boolean;
  thursday: boolean;
  friday: boolean;
  saturday: boolean;
  sunday: boolean;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface HistoryEntry {
  date: string;
  xp: number;
  gold: number;
  hp: number;
  text: string;
}

export interface Task {
  id: string;
  type: TaskType;
  text: string;
  notes: string;
  difficulty: Difficulty;
  tags: string[];
  createdAt: number;
  archived: boolean;
  up: number;
  down: number;
  repeat: RepeatRule;
  everyXDays: number;
  startDate: string;
  checklist: ChecklistItem[];
  streak: number;
  completedDates: string[];
  dueDate: string | null;
  completed: boolean;
  completedAt: number | null;
  cost: number;
  purchaseCount: number;
  history: HistoryEntry[];
}

export interface Profile {
  name: string;
  class: ClassId;
  level: number;
  xp: number;
  hp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  gold: number;
  gems: number;
  perfectStreak: number;
  bestPerfectStreak: number;
  combo: number;
  bestCombo: number;
  criticalStreak: number;
  shield: number;
  goldBuffTasks: number;
  lastCron: string;
  lastLogin: string;
  createdAt: number;
}

export interface PetState {
  egg: string;
  potion: string;
  fed: number;
}

export interface Inventory {
  eggs: Record<string, number>;
  potions: Record<string, number>;
  food: Record<string, number>;
  healthPotions: number;
  manaPotions: number;
  gearOwned: string[];
  equipped: Record<GearSlot, string | null>;
  pets: PetState[];
  mounts: string[];
  activePet: number | null;
  activeMount: string | null;
}

export interface LogEntry {
  id: string;
  date: string;
  time: number;
  text: string;
  kind: 'xp' | 'gold' | 'damage' | 'level' | 'achievement' | 'system' | 'purchase';
  amount?: number;
}

export interface DailySnapshot {
  date: string;
  xp: number;
  hp: number;
  gold: number;
  completed: number;
  perfect: boolean;
}

export interface Quest {
  id: string;
  templateId: string;
  title: string;
  description: string;
  goalType: 'dailies' | 'habits' | 'todos' | 'levels' | 'days';
  target: number;
  progress: number;
  rewardGold: number;
  rewardXp: number;
  rewardGem: number;
  startedAt: string;
  completedAt: string | null;
}

export interface Settings {
  theme: ThemeId;
  sound: boolean;
  volume: number;
  animations: boolean;
  cronHour: number;
  showFloats: boolean;
  density: 'comfortable' | 'compact';
}

export interface Toast {
  id: string;
  title: string;
  body: string;
  kind: 'info' | 'success' | 'damage' | 'level' | 'achievement';
}

export interface FloatText {
  id: string;
  text: string;
  kind: 'xp' | 'gold' | 'damage' | 'heal' | 'mana';
}

export interface PersistedState {
  version: number;
  profile: Profile;
  tasks: Task[];
  inventory: Inventory;
  history: DailySnapshot[];
  logs: LogEntry[];
  quests: Quest[];
  achievements: string[];
  settings: Settings;
}
