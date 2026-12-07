import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useGame } from '../store/store';
import { playSound } from '../utils/audio';
import type { FloatText, Toast } from '../store/types';

function ToastItem({ item }: { item: Toast }) {
  const dismiss = useGame((s) => s.dismissToast);
  const sound = useGame((s) => s.settings.sound);
  const volume = useGame((s) => s.settings.volume);
  useEffect(() => {
    if (item.kind === 'level' || item.kind === 'achievement') playSound('levelup', sound, volume);
    const t = window.setTimeout(() => dismiss(item.id), 4800);
    return () => window.clearTimeout(t);
  }, [item.id, item.kind, dismiss, sound, volume]);
  return (
    <div className={`toast ${item.kind}`}>
      <div style={{ flex: 1 }}>
        <div className="toast-title">{item.title}</div>
        <div className="toast-body">{item.body}</div>
      </div>
      <button className="toast-close" onClick={() => dismiss(item.id)}><X size={13} /></button>
    </div>
  );
}

function FloatItem({ item }: { item: FloatText }) {
  const clear = useGame((s) => s.clearFloat);
  const enabled = useGame((s) => s.settings.showFloats);
  useEffect(() => {
    const t = window.setTimeout(() => clear(item.id), 1250);
    return () => window.clearTimeout(t);
  }, [item.id, clear]);
  if (!enabled) return null;
  return <span className={`float-text ${item.kind}`}>{item.text}</span>;
}

export function Overlays() {
  const toasts = useGame((s) => s.toasts);
  const floats = useGame((s) => s.floats);
  const level = useGame((s) => s.profile.level);
  const prev = useRef(level);
  const [showLevel, setShowLevel] = useState(false);

  useEffect(() => {
    if (level > prev.current) {
      setShowLevel(true);
      const t = window.setTimeout(() => setShowLevel(false), 2600);
      prev.current = level;
      return () => window.clearTimeout(t);
    }
    prev.current = level;
  }, [level]);

  return (
    <>
      <div className="toast-stack">{toasts.map((t) => <ToastItem key={t.id} item={t} />)}</div>
      <div className="float-stack">{floats.map((f) => <FloatItem key={f.id} item={f} />)}</div>
      {showLevel && (
        <div className="overlay" onClick={() => setShowLevel(false)}>
          <div className="confetti">
            {Array.from({ length: 36 }, (_, i) => (
              <i key={i} style={{
                left: `${(i * 37) % 100}%`,
                animationDelay: `${(i % 7) * 0.12}s`,
                background: ['#f5c542', '#8b6cff', '#5bd68b', '#ef5966'][i % 4],
              }} />
            ))}
          </div>
          <div className="level-card">
            <div className="big">🎊</div>
            <h1>¡NIVEL {level}!</h1>
            <p className="muted">Tu personaje ha crecido. Vida y mana restauradas.</p>
          </div>
        </div>
      )}
    </>
  );
}
