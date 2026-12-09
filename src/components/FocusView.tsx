import { useEffect, useState } from 'react';
import { Coffee, Pause, Play, RotateCcw, Timer } from 'lucide-react';
import { Bar, Panel } from './Common';
import { useGame } from '../store/store';
import { focusMinutesOn, focusSessionsOn, totalFocusMinutes } from '../game/challenge';
import { today } from '../utils/date';
import { playSound } from '../utils/audio';

const FOCUS_PRESETS = [15, 25, 45, 60];
const BREAK_PRESETS = [5, 10];

function fmt(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function FocusView() {
  const settings = useGame((s) => s.settings);
  const tasks = useGame((s) => s.tasks);
  const logs = useGame((s) => s.logs);
  const history = useGame((s) => s.history);
  const gym = useGame((s) => s.gym);
  const awardFocus = useGame((s) => s.awardFocus);
  const [focusMin, setFocusMin] = useState(25);
  const [breakMin, setBreakMin] = useState(5);
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [seconds, setSeconds] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [taskId, setTaskId] = useState('');
  const [rounds, setRounds] = useState(0);
  const date = today(settings.cronHour);
  const state = { ...useGame.getState(), tasks, logs, history, gym };
  const minutesToday = focusMinutesOn(state, date);
  const sessionsToday = focusSessionsOn(state, date);
  const totalMinutes = totalFocusMinutes(state);
  const selected = tasks.find((t) => t.id === taskId);

  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, [running]);

  useEffect(() => {
    if (seconds !== 0) return;
    setRunning(false);
    if (mode === 'focus') {
      awardFocus(focusMin);
      setRounds((r) => r + 1);
      playSound('levelup', settings.sound, settings.volume);
      setMode('break');
      setSeconds(breakMin * 60);
    } else {
      playSound('complete', settings.sound, settings.volume);
      setMode('focus');
      setSeconds(focusMin * 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds]);

  const chooseFocus = (m: number) => {
    setFocusMin(m);
    setMode('focus');
    setRunning(false);
    setSeconds(m * 60);
  };
  const chooseBreak = (m: number) => {
    setBreakMin(m);
    if (mode === 'break') {
      setRunning(false);
      setSeconds(m * 60);
    }
  };
  const reset = () => {
    setRunning(false);
    setMode('focus');
    setSeconds(focusMin * 60);
  };

  const total = mode === 'focus' ? focusMin * 60 : breakMin * 60;
  const progress = total > 0 ? Math.max(0, Math.min(1, 1 - seconds / total)) : 0;
  const circumference = 2 * Math.PI * 54;

  return (
    <>
      <Panel title="Temporizador de enfoque" subtitle="Trabaja en bloques y gana XP y oro por cada bloque completado. El temporizador no se guarda al recargar, pero las recompensas sí.">
        <div className="focus-layout">
          <div className="focus-clock">
            <svg viewBox="0 0 140 140" className="focus-ring">
              <circle cx="70" cy="70" r="54" fill="none" stroke="var(--panel-3)" strokeWidth="10" />
              <circle cx="70" cy="70" r="54" fill="none" stroke={mode === 'focus' ? 'var(--accent-2)' : 'var(--success)'}
                strokeWidth="10" strokeLinecap="round" strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - progress)} transform="rotate(-90 70 70)" />
            </svg>
            <div className="focus-time">
              <div className="focus-kicker">{mode === 'focus' ? <><Timer size={13} /> Enfoque</> : <><Coffee size={13} /> Descanso</>}</div>
              <div className="focus-digits">{fmt(seconds)}</div>
              <div className="muted">{mode === 'focus' ? `${focusMin} min` : `${breakMin} min`} · ronda {rounds + 1}</div>
            </div>
          </div>
          <div className="focus-controls">
            <div className="field">
              <label>Tarea en la que te enfocas (opcional)</label>
              <select value={taskId} onChange={(e) => setTaskId(e.target.value)}>
                <option value="">Sin tarea concreta</option>
                {tasks.filter((t) => !t.archived && !t.completed).map((t) => <option key={t.id} value={t.id}>{t.text}</option>)}
              </select>
              {selected && <span className="hint">Enfocado en: {selected.text}. Márcala como completada cuando termines.</span>}
            </div>
            <div className="field">
              <label>Duración del enfoque</label>
              <div className="row">
                {FOCUS_PRESETS.map((m) => <button key={m} className={`btn small ${focusMin === m && mode === 'focus' ? 'magic' : ''}`} onClick={() => chooseFocus(m)}>{m} min</button>)}
              </div>
            </div>
            <div className="field">
              <label>Descanso</label>
              <div className="row">
                {BREAK_PRESETS.map((m) => <button key={m} className={`btn small ${breakMin === m && mode === 'break' ? 'success' : ''}`} onClick={() => chooseBreak(m)}>{m} min</button>)}
              </div>
            </div>
            <div className="row" style={{ marginTop: 4 }}>
              <button className="btn primary" onClick={() => setRunning((r) => !r)}>
                {running ? <Pause size={14} /> : <Play size={14} />} {running ? 'Pausar' : 'Iniciar'}
              </button>
              <button className="btn" onClick={reset}><RotateCcw size={14} /> Reiniciar</button>
              <span className="muted">{mode === 'focus' ? 'Al terminar ganarás recompensas.' : 'Descansa y vuelve con más fuerza.'}</span>
            </div>
          </div>
        </div>
      </Panel>

      <div className="grid three">
        <Panel title="Hoy" subtitle="Minutos de enfoque acumulados hoy.">
          <div className="stat-grid">
            <div className="stat-box"><div className="stat-box-label">Minutos</div><div className="stat-box-value">⏱️ {minutesToday}</div></div>
            <div className="stat-box"><div className="stat-box-label">Sesiones</div><div className="stat-box-value">✅ {sessionsToday}</div></div>
            <div className="stat-box"><div className="stat-box-label">Rondas locales</div><div className="stat-box-value">{rounds}</div></div>
          </div>
          <div style={{ marginTop: 12 }}><Bar value={minutesToday} max={120} color="var(--accent-2)" label="Meta diaria" right={`${minutesToday}/120 min`} /></div>
        </Panel>
        <Panel title="Totales" subtitle="Tu historial completo de enfoque.">
          <div className="stat-grid">
            <div className="stat-box"><div className="stat-box-label">Minutos totales</div><div className="stat-box-value">⏱️ {totalMinutes}</div></div>
            <div className="stat-box"><div className="stat-box-label">Equivalente</div><div className="stat-box-value">{Math.floor(totalMinutes / 60)} h {totalMinutes % 60} min</div></div>
          </div>
          <div className="hint" style={{ marginTop: 10 }}>Cada minuto completado otorga 2 XP y 0,5 de oro, además de dañar al jefe actual.</div>
        </Panel>
        <Panel title="Consejos" subtitle="Para que el enfoque funcione.">
          <ul className="tip-list">
            <li><Timer size={14} /> Elige una sola tarea por bloque.</li>
            <li><Coffee size={14} /> Respeta los descansos: son parte del método.</li>
            <li><Play size={14} /> Empieza con bloques de 15 minutos si te cuesta arrancar.</li>
          </ul>
        </Panel>
      </div>
    </>
  );
}
