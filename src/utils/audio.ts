export type SoundType = 'click' | 'complete' | 'levelup' | 'damage' | 'purchase' | 'achievement' | 'hatch' | 'cron';

let ctx: AudioContext | null = null;

function context(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || (window as any).webkitAudioContext;
  if (!Ctor) return null;
  if (!ctx) ctx = new Ctor();
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

type Note = [frequency: number, duration: number, offset: number];

const PATTERNS: Record<SoundType, Note[]> = {
  click: [[380, 0.05, 0]],
  complete: [[523, 0.09, 0], [659, 0.09, 0.08], [784, 0.14, 0.16]],
  levelup: [[392, 0.1, 0], [523, 0.1, 0.1], [659, 0.1, 0.2], [784, 0.1, 0.3], [1046, 0.25, 0.4]],
  damage: [[220, 0.16, 0], [150, 0.22, 0.1]],
  purchase: [[660, 0.07, 0], [880, 0.12, 0.07]],
  achievement: [[587, 0.1, 0], [784, 0.1, 0.1], [988, 0.2, 0.2]],
  hatch: [[300, 0.08, 0], [420, 0.08, 0.08], [560, 0.08, 0.16], [700, 0.2, 0.24]],
  cron: [[330, 0.12, 0], [277, 0.12, 0.12], [220, 0.2, 0.24]],
};

export function playSound(type: SoundType, enabled: boolean, volume = 0.5): void {
  if (!enabled || volume <= 0) return;
  const ac = context();
  if (!ac) return;
  const now = ac.currentTime;
  PATTERNS[type].forEach(([freq, duration, offset]) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type === 'damage' ? 'sawtooth' : 'square';
    osc.frequency.setValueAtTime(freq, now + offset);
    const peak = Math.max(0.001, volume * 0.18);
    gain.gain.setValueAtTime(0, now + offset);
    gain.gain.linearRampToValueAtTime(peak, now + offset + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + duration);
    osc.connect(gain).connect(ac.destination);
    osc.start(now + offset);
    osc.stop(now + offset + duration + 0.02);
  });
}
