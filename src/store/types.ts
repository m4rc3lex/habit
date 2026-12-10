export type Difficulty = 'trivial' | 'easy' | 'medium' | 'hard';
export type TaskType = 'habit' | 'daily' | 'todo' | 'reward';
export type ClassId = 'warrior' | 'mage' | 'rogue' | 'cleric';
export type ThemeId = 'pixel' | 'modern';
export type GearSlot = 'head' | 'armor' | 'shield' | 'weapon';
export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export type MuscleId =
  | 'chest' | 'back' | 'shoulders' | 'biceps' | 'triceps' | 'abs'
  | 'quads' | 'hamstrings' | 'glutes' | 'calves' | 'forearms' | 'traps';

export interface MuscleState {
  xp: number;
  level: number;
  volume: number;
  sessions: number;
  lastTrained: string | null;
}

export interface GymExercise {
  id: string;
  name: string;
  muscle: MuscleId;
  sets: number;
  reps: number;
  weight: number;
}

export interface GymRoutine {
  id: string;
  name: string;
  notes: string;
  days: number[];
  exercises: GymExercise[];
  active: boolean;
  linkedTaskId: string | null;
  createdAt: number;
}

export interface GymSessionEntry {
  exerciseId: string;
  name: string;
  muscle: MuscleId;
  sets: number;
  setsDone: number;
  done: boolean;
  reps: number;
  weight: number;
}

export interface GymSession {
  id: string;
  routineId: string;
  routineName: string;
  date: string;
  duration: number;
  entries: GymSessionEntry[];
  xpByMuscle: Partial<Record<MuscleId, number>>;
  totalXp: number;
  note: string;
  completedAt: number;
}

export interface GymState {
  muscles: Record<MuscleId, MuscleState>;
  routines: GymRoutine[];
  sessions: GymSession[];
  activeSession: GymSession | null;
  sessionStartedAt: number | null;
}

export interface BossInstance {
  templateId: string;
  name: string;
  icon: string;
  description: string;
  tier: number;
  hp: number;
  maxHp: number;
  attack: number;
  rewardGold: number;
  rewardXp: number;
  rewardGems: number;
  titleId?: string;
  startedAt: string;
}

export interface BossLogEntry {
  id: string;
  date: string;
  amount: number;
  text: string;
}

export interface BossState {
  active: BossInstance | null;
  defeated: string[];
  totalDamage: number;
  log: BossLogEntry[];
}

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

export interface AvatarStyle {
  skin: string;
  hair: string;
  outfit: string | null;
}

export interface Profile {
  name: string;
  title: string | null;
  avatar: AvatarStyle;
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
  xpBoostTasks: number;
  streakShield: number;
  critBoost: number;
  challengeClaimed: string | null;
  challengeStreak: number;
  bestChallengeStreak: number;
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
  consumables: Record<string, number>;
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
  notify: boolean;
  notifyHour: number;
  vacation: boolean;
  lastBackup: number | null;
  onboarded: boolean;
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

export interface JournalEntry {
  id: string;
  date: string;
  mood: number;
  energy: number;
  text: string;
  tags: string[];
  createdAt: number;
}

export type GoalMetric =
  | 'actions' | 'xp' | 'gym' | 'focus' | 'journal' | 'perfect' | 'boss' | 'level';

export interface Goal {
  id: string;
  title: string;
  notes: string;
  metric: GoalMetric;
  target: number;
  startDate: string;
  deadline: string | null;
  baseline: number;
  claimedAt: number | null;
  rewardXp: number;
  rewardGold: number;
  rewardGems: number;
  createdAt: number;
}

export interface PersistedState {
  version: number;
  profile: Profile;
  tasks: Task[];
  inventory: Inventory;
  history: DailySnapshot[];
  logs: LogEntry[];
  quests: Quest[];
  goals: Goal[];
  achievements: string[];
  settings: Settings;
  gym: GymState;
  boss: BossState;
  journal: JournalEntry[];
}
