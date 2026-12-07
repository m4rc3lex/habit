import { useState } from 'react';
import { Check, Dumbbell, Pencil, Play, Plus, Trash2, X } from 'lucide-react';
import { Bar, Panel } from './Common';
import { useGame } from '../store/store';
import {
  MUSCLES, MUSCLE_IDS, MUSCLE_NAMES, muscleScore, scoreColor, weaknessRanking, xpForNextMuscleLevel,
} from '../game/gym';
import type { GymExercise, GymRoutine, MuscleId } from '../store/types';
import { prettyDate, today } from '../utils/date';
import { uid } from '../utils/id';
import { playSound } from '../utils/audio';

const DAY_LABELS = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

type Tab = 'diagram' | 'routines' | 'train' | 'history';

interface RoutineForm {
  name: string;
  notes: string;
  days: number[];
  exercises: GymExercise[];
  linkedTaskId: string;
}

const emptyForm = (): RoutineForm => ({ name: '', notes: '', days: [1, 3, 5], exercises: [], linkedTaskId: '' });

function BodyDiagram({ selected, onSelect, date }: { selected: MuscleId | null; onSelect: (id: MuscleId) => void; date: string }) {
  const gym = useGame((s) => s.gym);
  const zones: { id: MuscleId; side: 'front' | 'back'; d: string }[] = [
    { id: 'shoulders', side: 'front', d: 'M60 54 Q70 48 80 56 L76 72 L58 68 Z M120 56 Q130 48 140 54 L142 68 L124 72 Z' },
    { id: 'chest', side: 'front', d: 'M78 62 Q100 56 122 62 L120 90 Q100 96 80 90 Z' },
    { id: 'biceps', side: 'front', d: 'M56 72 L70 76 L64 108 L50 104 Z M130 76 L144 72 L150 104 L136 108 Z' },
    { id: 'forearms', side: 'front', d: 'M50 106 L64 110 L58 150 L46 146 Z M136 110 L150 106 L154 146 L142 150 Z' },
    { id: 'abs', side: 'front', d: 'M88 96 L112 96 L110 138 L90 138 Z' },
    { id: 'quads', side: 'front', d: 'M80 140 L98 140 L94 200 L78 198 Z M102 140 L120 140 L122 198 L106 200 Z' },
    { id: 'traps', side: 'back', d: 'M84 42 L100 56 L116 42 L120 62 L100 70 L80 62 Z' },
    { id: 'shoulders', side: 'back', d: 'M60 54 Q70 48 80 56 L76 72 L58 68 Z M120 56 Q130 48 140 54 L142 68 L124 72 Z' },
    { id: 'back', side: 'back', d: 'M80 64 Q100 58 120 64 L118 110 Q100 118 82 110 Z' },
    { id: 'triceps', side: 'back', d: 'M56 72 L70 76 L64 110 L50 106 Z M130 76 L144 72 L150 106 L136 110 Z' },
    { id: 'forearms', side: 'back', d: 'M50 108 L64 112 L58 150 L46 146 Z M136 112 L150 108 L154 146 L142 150 Z' },
    { id: 'glutes', side: 'back', d: 'M80 112 L120 112 L118 142 L82 142 Z' },
    { id: 'hamstrings', side: 'back', d: 'M80 144 L98 144 L94 196 L78 194 Z M102 144 L120 144 L122 194 L106 196 Z' },
    { id: 'calves', side: 'back', d: 'M78 198 L94 200 L92 244 L80 242 Z M106 200 L122 198 L120 242 L108 244 Z' },
  ];
  const silhouette = 'M100 8 A16 16 0 1 1 100 40 A16 16 0 1 1 100 8 Z M92 40 L108 40 L112 54 L140 54 L156 120 L142 124 L128 78 L124 130 L120 250 L104 250 L100 150 L96 250 L80 250 L76 130 L72 78 L58 124 L44 120 L60 54 L88 54 Z';

  const view = (side: 'front' | 'back') => (
    <svg viewBox="0 0 200 260" style={{ width: 'min(46%, 260px)', background: 'var(--panel-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
      <path d={silhouette} fill="var(--panel-3)" stroke="var(--border)" strokeWidth="1.5" opacity="0.55" />
      {zones.filter((z) => z.side === side).map((z) => {
        const score = muscleScore(gym.muscles[z.id], date);
        return (
          <path key={`${side}-${z.id}`} d={z.d} fill={scoreColor(score)}
            stroke={selected === z.id ? 'var(--text)' : 'rgba(0,0,0,0.35)'} strokeWidth={selected === z.id ? 2.5 : 1}
            opacity="0.92" style={{ cursor: 'pointer' }}
            onClick={() => onSelect(z.id)}>
            <title>{MUSCLE_NAMES[z.id]} · fuerza {score}/100</title>
          </path>
        );
      })}
    </svg>
  );

  return <div className="row" style={{ justifyContent: 'space-around', gap: 12 }}>{view('front')}{view('back')}</div>;
}

function MuscleDetail({ id }: { id: MuscleId | null }) {
  const gym = useGame((s) => s.gym);
  const date = today(useGame((s) => s.settings.cronHour));
  if (!id) return <div className="hint">Pulsa una zona del esquema para ver sus estadísticas.</div>;
  const m = gym.muscles[id];
  const score = muscleScore(m, date);
  return (
    <div className="stat-box">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <strong style={{ fontSize: 13 }}>{MUSCLE_NAMES[id]}</strong>
        <span className="tag" style={{ color: scoreColor(score) }}>Fuerza {score}/100</span>
      </div>
      <div style={{ marginTop: 10 }}><Bar value={score} max={100} color={scoreColor(score)} label="Acondicionamiento" /></div>
      <div className="stat-grid" style={{ marginTop: 12 }}>
        <div className="stat-box"><div className="stat-box-label">Nivel</div><div className="stat-box-value">{m.level}</div></div>
        <div className="stat-box"><div className="stat-box-label">XP</div><div className="stat-box-value">{m.xp}/{xpForNextMuscleLevel(m.level)}</div></div>
        <div className="stat-box"><div className="stat-box-label">Volumen</div><div className="stat-box-value">{m.volume}</div></div>
        <div className="stat-box"><div className="stat-box-label">Sesiones</div><div className="stat-box-value">{m.sessions}</div></div>
      </div>
      <div className="hint" style={{ marginTop: 10 }}>Último entrenamiento: {m.lastTrained ? prettyDate(m.lastTrained) : 'Nunca'}</div>
    </div>
  );
}

function RoutineComposer({ editing, onClose }: { editing?: GymRoutine | null; onClose: () => void }) {
  const addRoutine = useGame((s) => s.addRoutine);
  const updateRoutine = useGame((s) => s.updateRoutine);
  const tasks = useGame((s) => s.tasks);
  const [form, setForm] = useState<RoutineForm>(editing
    ? { name: editing.name, notes: editing.notes, days: [...editing.days], exercises: editing.exercises.map((e) => ({ ...e })), linkedTaskId: editing.linkedTaskId || '' }
    : emptyForm());

  const setExercise = (index: number, patch: Partial<GymExercise>) => {
    setForm({ ...form, exercises: form.exercises.map((e, i) => (i === index ? { ...e, ...patch } : e)) });
  };

  const save = () => {
    if (!form.name.trim() || form.exercises.length === 0) return;
    const payload = {
      name: form.name.trim(), notes: form.notes.trim(), days: form.days,
      exercises: form.exercises, active: true, linkedTaskId: form.linkedTaskId || null,
    };
    if (editing) updateRoutine(editing.id, payload);
    else addRoutine(payload);
    onClose();
  };

  return (
    <Panel title={editing ? 'Editar rutina' : 'Nueva rutina'} actions={<button className="btn icon" onClick={onClose}><X size={15} /></button>}>
      <div className="form-grid">
        <div className="field"><label>Nombre</label><input autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Pecho y tríceps" /></div>
        <div className="field"><label>Notas</label><input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Objetivo de la sesión" /></div>
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label>Días de la semana</label>
          <div className="check-grid">
            {DAY_LABELS.map((label, day) => (
              <button key={day} type="button" className={`day-toggle ${form.days.includes(day) ? 'on' : ''}`}
                onClick={() => setForm({ ...form, days: form.days.includes(day) ? form.days.filter((d) => d !== day) : [...form.days, day] })}>{label}</button>
            ))}
          </div>
        </div>
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label>Vincular a tarea (opcional)</label>
          <select value={form.linkedTaskId} onChange={(e) => setForm({ ...form, linkedTaskId: e.target.value })}>
            <option value="">Ninguna</option>
            {tasks.filter((t) => !t.archived).map((t) => <option key={t.id} value={t.id}>{t.text}</option>)}
          </select>
        </div>
      </div>
      <h3 style={{ margin: '16px 0 10px', color: 'var(--muted)' }}>Ejercicios</h3>
      {form.exercises.map((ex, i) => (
        <div key={ex.id} className="row" style={{ marginBottom: 8 }}>
          <select value={ex.muscle} onChange={(e) => setExercise(i, { muscle: e.target.value as MuscleId })} style={{ maxWidth: 130 }}>
            {MUSCLES.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
          <input value={ex.name} onChange={(e) => setExercise(i, { name: e.target.value })} placeholder="Ejercicio" style={{ flex: 2, minWidth: 120 }} />
          <input type="number" min="1" value={ex.sets} onChange={(e) => setExercise(i, { sets: Number(e.target.value) })} title="Series" style={{ width: 70 }} />
          <input type="number" min="1" value={ex.reps} onChange={(e) => setExercise(i, { reps: Number(e.target.value) })} title="Repeticiones" style={{ width: 70 }} />
          <input type="number" min="0" value={ex.weight} onChange={(e) => setExercise(i, { weight: Number(e.target.value) })} title="Peso (kg)" style={{ width: 80 }} />
          <button className="btn icon small danger" onClick={() => setForm({ ...form, exercises: form.exercises.filter((_, j) => j !== i) })}><Trash2 size={13} /></button>
        </div>
      ))}
      <button className="btn small" onClick={() => setForm({
        ...form,
        exercises: [...form.exercises, { id: uid(), name: '', muscle: 'chest', sets: 3, reps: 10, weight: 0 }],
      })}><Plus size={13} /> Añadir ejercicio</button>
      <div className="row" style={{ marginTop: 16 }}>
        <button className="btn primary" disabled={!form.name.trim() || form.exercises.length === 0} onClick={save}>Guardar</button>
        <button className="btn" onClick={onClose}>Cancelar</button>
      </div>
    </Panel>
  );
}

function HistoryChart({ muscle }: { muscle: MuscleId }) {
  const sessions = useGame((s) => s.gym.sessions);
  const data = sessions.filter((s) => s.xpByMuscle[muscle] !== undefined);
  const width = 600;
  const height = 130;
  const max = Math.max(1, ...data.map((s) => s.xpByMuscle[muscle] || 0));
  let accumulated = 0;
  const points = data.map((s, i) => {
    accumulated += s.xpByMuscle[muscle] || 0;
    const x = 12 + (i * (width - 24)) / Math.max(1, data.length - 1);
    const y = height - 12 - (accumulated / Math.max(1, data.length * max)) * (height - 24);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  });
  return (
    <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 150, background: 'var(--panel-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
      {points.length < 2
        ? <text x={width / 2} y={height / 2} textAnchor="middle" fill="var(--muted)" fontSize="12">Sin datos para este músculo</text>
        : <polyline fill="none" stroke={scoreColor(70)} strokeWidth="2.5" strokeLinejoin="round" points={points.join(' ')} />}
    </svg>
  );
}

export function GymView() {
  const gym = useGame((s) => s.gym);
  const tasks = useGame((s) => s.tasks);
  const settings = useGame((s) => s.settings);
  const startSession = useGame((s) => s.startSession);
  const setExerciseDone = useGame((s) => s.setExerciseDone);
  const completeAllExercises = useGame((s) => s.completeAllExercises);
  const finishSession = useGame((s) => s.finishSession);
  const cancelSession = useGame((s) => s.cancelSession);
  const deleteRoutine = useGame((s) => s.deleteRoutine);
  const updateRoutine = useGame((s) => s.updateRoutine);
  const [tab, setTab] = useState<Tab>('diagram');
  const [selected, setSelected] = useState<MuscleId | null>(null);
  const [editing, setEditing] = useState<GymRoutine | null>(null);
  const [composing, setComposing] = useState(false);
  const [note, setNote] = useState('');
  const [chartMuscle, setChartMuscle] = useState<MuscleId>('chest');
  const date = today(settings.cronHour);
  const weak = weaknessRanking(gym, date).slice(0, 3);
  const sfx = (type: Parameters<typeof playSound>[0]) => playSound(type, settings.sound, settings.volume);
  const active = gym.activeSession;
  const doneCount = active?.entries.filter((e) => e.done).length || 0;

  return (
    <>
      <div className="tabs">
        {([
          ['diagram', '🧍 Esquema'], ['routines', '📋 Rutinas'], ['train', '💪 Entrenar'], ['history', '📈 Historial'],
        ] as [Tab, string][]).map(([id, label]) => (
          <button key={id} className={`tab ${tab === id ? 'active' : ''}`} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === 'diagram' && (
        <>
          <Panel title="Mapa muscular" subtitle="Rojo = zona débil, verde = zona fuerte. Pulsa una zona para ver sus estadísticas.">
            <BodyDiagram selected={selected} onSelect={setSelected} date={date} />
            <div style={{ marginTop: 16 }}><MuscleDetail id={selected} /></div>
          </Panel>
          <Panel title="Zonas a reforzar" subtitle="Ordenadas de menor a mayor acondicionamiento.">
            <div className="grid three">
              {weak.map((w) => (
                <button key={w.id} className="item-card" onClick={() => { setSelected(w.id); setTab('diagram'); }}>
                  <div className="item-name">{w.name}</div>
                  <Bar value={w.score} max={100} color={scoreColor(w.score)} />
                  <div className="muted">Fuerza {w.score}/100 · Nivel {gym.muscles[w.id].level}</div>
                </button>
              ))}
            </div>
          </Panel>
        </>
      )}

      {tab === 'routines' && (
        <>
          <Panel title="Mis rutinas" subtitle="Crea rutinas por músculo y selecciónalas para entrenar."
            actions={<button className="btn primary" onClick={() => { setEditing(null); setComposing(true); }}><Plus size={14} /> Nueva rutina</button>}>
            {gym.routines.length === 0 ? <div className="empty"><span className="empty-icon">🏋️</span>Crea tu primera rutina.</div> : (
              <div className="grid two">
                {gym.routines.map((r) => (
                  <div key={r.id} className="item-card">
                    <div className="row" style={{ justifyContent: 'space-between' }}>
                      <strong style={{ fontSize: 13 }}>{r.name}</strong>
                      <span className="tag">{r.exercises.length} ejercicios</span>
                    </div>
                    <div className="item-desc">{r.notes || 'Sin notas'}</div>
                    <div className="muted">Días: {r.days.length ? r.days.map((d) => DAY_LABELS[d]).join(' ') : '—'}</div>
                    <div className="muted">Músculos: {[...new Set(r.exercises.map((e) => MUSCLE_NAMES[e.muscle]))].join(', ')}</div>
                    {r.linkedTaskId && <div className="muted">🔗 {tasks.find((t) => t.id === r.linkedTaskId)?.text || 'Tarea vinculada'}</div>}
                    <div className="row">
                      <button className="btn magic small" disabled={Boolean(active)} onClick={() => { startSession(r.id); setTab('train'); sfx('click'); }}><Play size={13} /> Entrenar</button>
                      <button className="btn small" onClick={() => updateRoutine(r.id, { active: !r.active })}>{r.active ? 'Activa' : 'Pausada'}</button>
                      <button className="btn icon small" onClick={() => { setEditing(r); setComposing(true); }}><Pencil size={13} /></button>
                      <button className="btn icon small danger" onClick={() => { if (confirm(`¿Eliminar "${r.name}"?`)) deleteRoutine(r.id); }}><Trash2 size={13} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Panel>
          {composing && <RoutineComposer editing={editing} onClose={() => setComposing(false)} />}
        </>
      )}

      {tab === 'train' && (
        <Panel title="Entrenamiento" subtitle="Marca cada serie completada. Al terminar, tus músculos suben de estadística.">
          {active ? (
            <>
              <div className="row" style={{ marginBottom: 14 }}>
                <strong>{active.routineName}</strong>
                <span className="muted">{prettyDate(active.date)}</span>
                <span className="muted">{doneCount}/{active.entries.length} ejercicios</span>
                <button className="btn success small" onClick={() => { completeAllExercises(); sfx('complete'); }}><Check size={13} /> Completar todo</button>
              </div>
              <div className="task-list">
                {active.entries.map((e) => (
                  <div key={e.exerciseId} className="task-card">
                    <span style={{ fontSize: 22 }}>💪</span>
                    <div className="task-main">
                      <div className="task-title">{e.name}</div>
                      <div className="muted">{MUSCLE_NAMES[e.muscle]} · {e.sets} series × {e.reps} reps · {e.weight} kg</div>
                    </div>
                    <button className={`btn small ${e.done ? 'success' : ''}`} onClick={() => setExerciseDone(e.exerciseId, !e.done)}>
                      {e.done ? <Check size={13} /> : null} {e.done ? 'Hecho' : 'Marcar hecho'}
                    </button>
                  </div>
                ))}
              </div>
              <div className="field" style={{ maxWidth: 400, marginTop: 16 }}><label>Nota de la sesión</label><input value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="¿Cómo te fue?" /></div>
              <div className="row" style={{ marginTop: 12 }}>
                <button className="btn primary" onClick={() => { finishSession(note); setNote(''); sfx('levelup'); }}>Finalizar sesión</button>
                <button className="btn danger" onClick={cancelSession}>Cancelar</button>
              </div>
            </>
          ) : (
            <>
              <div className="hint" style={{ marginBottom: 14 }}>No hay ninguna sesión en curso. Elige una rutina:</div>
              {gym.routines.filter((r) => r.active).length === 0 ? <div className="empty">No tienes rutinas activas.</div> : (
                <div className="grid three">
                  {gym.routines.filter((r) => r.active).map((r) => (
                    <div key={r.id} className="item-card">
                      <div className="item-name">{r.name}</div>
                      <div className="item-desc">{r.exercises.length} ejercicios · {r.days.map((d) => DAY_LABELS[d]).join(' ')}</div>
                      <button className="btn magic small" onClick={() => { startSession(r.id); sfx('click'); }}>Empezar</button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </Panel>
      )}

      {tab === 'history' && (
        <>
          <Panel title="Evolución muscular" subtitle="XP acumulada por músculo a lo largo de tus sesiones.">
            <div className="field" style={{ maxWidth: 260 }}>
              <label>Músculo</label>
              <select value={chartMuscle} onChange={(e) => setChartMuscle(e.target.value as MuscleId)}>
                {MUSCLE_IDS.map((id) => <option key={id} value={id}>{MUSCLE_NAMES[id]}</option>)}
              </select>
            </div>
            <HistoryChart muscle={chartMuscle} />
          </Panel>
          <Panel title="Sesiones" subtitle={`${gym.sessions.length} entrenamientos registrados.`}>
            {gym.sessions.length === 0 ? <div className="hint">Todavía no hay sesiones.</div> : (
              <div className="log-list">
                {[...gym.sessions].reverse().slice(0, 40).map((s) => (
                  <div key={s.id} className="log-row">
                    <span className="log-date">{prettyDate(s.date)}</span>
                    <span className="log-text"><strong>{s.routineName}</strong> · {Object.entries(s.xpByMuscle).map(([id, xp]) => `${MUSCLE_NAMES[id as MuscleId]} +${xp}`).join(', ')}{s.note ? ` · ${s.note}` : ''}</span>
                    <span>{s.totalXp} XP</span>
                  </div>
                ))}
              </div>
            )}
          </Panel>
        </>
      )}
    </>
  );
}
