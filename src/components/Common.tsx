import type { ReactNode } from 'react';
import type { Difficulty } from '../store/types';
import { DIFFICULTY } from '../game/constants';

export function Panel({ title, subtitle, actions, children, className = '' }: {
  title?: string; subtitle?: string; actions?: ReactNode; children: ReactNode; className?: string;
}) {
  return (
    <section className={`panel ${className}`}>
      {(title || actions) && (
        <div className="panel-head">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <div className="panel-sub">{subtitle}</div>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Bar({ value, max, color, label, right }: {
  value: number; max: number; color: string; label?: string; right?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(100, Math.round((value / max) * 100))) : 0;
  return (
    <div className="bar-wrap">
      {(label || right) && <div className="bar-meta"><span>{label}</span><span>{right ?? `${value}/${max}`}</span></div>}
      <div className="bar"><div className="bar-fill" style={{ width: `${pct}%`, background: color }} /></div>
    </div>
  );
}

export function Stars({ level }: { level: Difficulty }) {
  const n = DIFFICULTY[level].stars;
  return <span className="stars" title={DIFFICULTY[level].label}>{'★'.repeat(n)}{'☆'.repeat(4 - n)}</span>;
}

export function DifficultySelect({ value, onChange }: { value: Difficulty; onChange: (d: Difficulty) => void }) {
  return (
    <div className="field">
      <label>Dificultad</label>
      <select value={value} onChange={(e) => onChange(e.target.value as Difficulty)}>
        {(Object.keys(DIFFICULTY) as Difficulty[]).map((key) => (
          <option key={key} value={key}>{DIFFICULTY[key].label} · {DIFFICULTY[key].xp} XP</option>
        ))}
      </select>
    </div>
  );
}

export function Empty({ icon, text }: { icon: string; text: string }) {
  return <div className="empty"><span className="empty-icon">{icon}</span>{text}</div>;
}
