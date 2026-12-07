import type { ClassId } from '../store/types';

export interface SkillEffect {
  xp?: number;
  gold?: number;
  hp?: number;
  mana?: number;
  shield?: number;
  goldBuff?: number;
  combo?: number;
}

export interface Skill {
  id: string;
  class: ClassId;
  name: string;
  description: string;
  mana: number;
  icon: string;
  effect: SkillEffect;
}

export const SKILLS: Skill[] = [
  // Guerrero
  { id: 'bravura', class: 'warrior', name: 'Bravura', description: '+12 XP al instante.', mana: 5, icon: '🛡️', effect: { xp: 12 } },
  { id: 'golpe_fuerte', class: 'warrior', name: 'Golpe fuerte', description: '+30 XP y +5 oro.', mana: 15, icon: '💥', effect: { xp: 30, gold: 5 } },
  { id: 'determinacion', class: 'warrior', name: 'Determinación', description: '+15 de escudo y +5 HP.', mana: 10, icon: '🧱', effect: { shield: 15, hp: 5 } },
  { id: 'furia', class: 'warrior', name: 'Furia', description: '+60 XP y +2 de combo.', mana: 25, icon: '🔥', effect: { xp: 60, combo: 2 } },
  // Mago
  { id: 'chispa', class: 'mage', name: 'Chispa', description: '+12 XP al instante.', mana: 5, icon: '⚡', effect: { xp: 12 } },
  { id: 'bola_fuego', class: 'mage', name: 'Bola de fuego', description: '+35 XP.', mana: 15, icon: '☄️', effect: { xp: 35 } },
  { id: 'canalizar', class: 'mage', name: 'Canalizar', description: '+25 mana, cuesta 4 HP.', mana: 0, icon: '🔮', effect: { mana: 25, hp: -4 } },
  { id: 'vision', class: 'mage', name: 'Visión arcana', description: '+20 oro y +15 XP.', mana: 20, icon: '👁️', effect: { gold: 20, xp: 15 } },
  // Pícaro
  { id: 'hurto', class: 'rogue', name: 'Hurto', description: '+10 oro.', mana: 5, icon: '💰', effect: { gold: 10 } },
  { id: 'sigilo', class: 'rogue', name: 'Sigilo', description: '+3 de combo y +10 XP.', mana: 10, icon: '🌑', effect: { combo: 3, xp: 10 } },
  { id: 'suerte', class: 'rogue', name: 'Suerte', description: '+35 oro.', mana: 15, icon: '🍀', effect: { gold: 35 } },
  { id: 'veneno', class: 'rogue', name: 'Veneno', description: '+40 XP.', mana: 20, icon: '🧪', effect: { xp: 40 } },
  // Clérigo
  { id: 'bendicion', class: 'cleric', name: 'Bendición', description: '+10 HP.', mana: 5, icon: '✝️', effect: { hp: 10 } },
  { id: 'curacion', class: 'cleric', name: 'Curación', description: '+30 HP.', mana: 15, icon: '💚', effect: { hp: 30 } },
  { id: 'luz', class: 'cleric', name: 'Luz', description: '+20 mana.', mana: 10, icon: '🕯️', effect: { mana: 20 } },
  { id: 'santuario', class: 'cleric', name: 'Santuario', description: '+50 HP y +20 de escudo.', mana: 25, icon: '🏛️', effect: { hp: 50, shield: 20 } },
];

export const skillsFor = (id: ClassId) => SKILLS.filter((s) => s.class === id);
