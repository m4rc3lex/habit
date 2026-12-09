import { useMemo, useState } from 'react';
import {
  Archive, Check, ChevronDown, ChevronUp, CircleCheck, Clock, Flame, Minus, Pencil, Plus, RotateCcw, ShoppingBag, Trash2, X,
} from 'lucide-react';
import { useGame } from '../store/store';
import type { Difficulty, RepeatRule, Task, TaskType } from '../store/types';
import { DifficultySelect, Empty, Panel, Stars } from './Common';
import { emptyRepeat, isScheduled, prettyDate, relativeDue, today, WEEKDAYS } from '../utils/date';
import { playSound } from '../utils/audio';
import { uid } from '../utils/id';

const DAY_LABELS: Record<string, string> = {
  monday: 'L', tuesday: 'M', wednesday: 'X', thursday: 'J', friday: 'V', saturday: 'S', sunday: 'D',
};

function useSfx() {
  const settings = useGame((s) => s.settings);
  return (type: Parameters<typeof playSound>[0]) => playSound(type, settings.sound, settings.volume);
}

export function TaskComposer({ type, editing, onClose }: { type: TaskType; editing?: Task | null; onClose: () => void }) {
  const addTask = useGame((s) => s.addTask);
  const updateTask = useGame((s) => s.updateTask);
  const [text, setText] = useState(editing?.text || '');
  const [notes, setNotes] = useState(editing?.notes || '');
  const [difficulty, setDifficulty] = useState<Difficulty>(editing?.difficulty || 'easy');
  const [tags, setTags] = useState(editing?.tags.join(', ') || '');
  const [cost, setCost] = useState(editing?.cost || 10);
  const [dueDate, setDueDate] = useState(editing?.dueDate || '');
  const [everyXDays, setEveryXDays] = useState(editing?.everyXDays || 0);
  const [repeat, setRepeat] = useState<RepeatRule>(editing?.repeat || emptyRepeat());
  const [checklist, setChecklist] = useState(editing?.checklist.map((c) => c.text).join('\n') || '');

  const submit = () => {
    if (!text.trim()) return;
    const tagList = tags.split(',').map((t) => t.trim()).filter(Boolean);
    const lines = checklist.split('\n').map((l) => l.trim()).filter(Boolean);
    const payload: Partial<Task> = {
      text: text.trim(), notes: notes.trim(), difficulty, tags: tagList,
      cost: Math.max(1, cost),
      dueDate: dueDate || null,
      everyXDays: Math.max(0, everyXDays),
      repeat,
      checklist: lines.map((line, i) => ({
        id: editing?.checklist[i]?.id || uid(),
        text: line,
        done: editing?.checklist[i]?.done || false,
      })),
    };
    if (editing) updateTask(editing.id, payload);
    else addTask({ type, ...payload, text: text.trim() });
    onClose();
  };

  return (
    <Panel title={editing ? 'Editar tarea' : `Nueva ${type === 'habit' ? 'hábito' : type === 'daily' ? 'diaria' : type === 'todo' ? 'pendiente' : 'recompensa'}`}
      actions={<button className="btn icon" onClick={onClose}><X size={15} /></button>}>
      <div className="form-grid">
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label>Nombre</label>
          <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder="¿Qué quieres conseguir?" />
        </div>
        <div className="field" style={{ gridColumn: '1 / -1' }}>
          <label>Notas</label>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Detalles opcionales" />
        </div>
        <DifficultySelect value={difficulty} onChange={setDifficulty} />
        <div className="field"><label>Etiquetas (separadas por coma)</label><input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="salud, mente" /></div>
        {type === 'reward' && <div className="field"><label>Coste en oro</label><input type="number" min="1" value={cost} onChange={(e) => setCost(Number(e.target.value))} /></div>}
        {type === 'todo' && <div className="field"><label>Fecha límite</label><input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} /></div>}
        {type === 'daily' && (
          <>
            <div className="field">
              <label>Cada X días (0 = usar días de la semana)</label>
              <input type="number" min="0" value={everyXDays} onChange={(e) => setEveryXDays(Number(e.target.value))} />
            </div>
            {everyXDays === 0 && (
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label>Días de la semana</label>
                <div className="check-grid">
                  {WEEKDAYS.slice(1).concat(WEEKDAYS[0]).map((day) => (
                    <button key={day} type="button" className={`day-toggle ${repeat[day] ? 'on' : ''}`}
                      onClick={() => setRepeat({ ...repeat, [day]: !repeat[day] })}>
                      {DAY_LABELS[day]}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="field" style={{ gridColumn: '1 / -1' }}>
              <label>Lista de pasos (uno por línea)</label>
              <textarea value={checklist} onChange={(e) => setChecklist(e.target.value)} placeholder="Paso 1&#10;Paso 2" />
            </div>
          </>
        )}
      </div>
      <div className="row" style={{ marginTop: 14 }}>
        <button className="btn primary" onClick={submit} disabled={!text.trim()}>{editing ? 'Guardar' : 'Crear'}</button>
        <button className="btn" onClick={onClose}>Cancelar</button>
      </div>
    </Panel>
  );
}

function TaskTools({ task, onEdit }: { task: Task; onEdit: (t: Task) => void }) {
  const toggleArchive = useGame((s) => s.toggleArchive);
  const deleteTask = useGame((s) => s.deleteTask);
  const moveTask = useGame((s) => s.moveTask);
  return (
    <>
      <button className="btn icon small" title="Subir" onClick={() => moveTask(task.id, -1)}><ChevronUp size={13} /></button>
      <button className="btn icon small" title="Bajar" onClick={() => moveTask(task.id, 1)}><ChevronDown size={13} /></button>
      <button className="btn icon small" title="Editar" onClick={() => onEdit(task)}><Pencil size={13} /></button>
      <button className="btn icon small" title={task.archived ? 'Restaurar' : 'Archivar'} onClick={() => toggleArchive(task.id)}><Archive size={13} /></button>
      <button className="btn icon small danger" title="Eliminar" onClick={() => { if (confirm(`¿Eliminar "${task.text}"?`)) deleteTask(task.id); }}><Trash2 size={13} /></button>
    </>
  );
}

function FilterRow({ showArchived, setShowArchived, query, setQuery }: {
  showArchived: boolean;
  setShowArchived: (v: boolean) => void;
  query: string;
  setQuery: (v: string) => void;
}) {
  return (
    <div className="row">
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="🔍 Buscar…" style={{ maxWidth: 170 }} />
      <span className="muted">{showArchived ? 'Mostrando archivadas' : 'Mostrando activas'}</span>
      <button className="btn small" onClick={() => setShowArchived(!showArchived)}>
        {showArchived ? 'Ver activas' : 'Ver archivadas'}
      </button>
    </div>
  );
}

function matches(task: Task, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return task.text.toLowerCase().includes(q)
    || task.notes.toLowerCase().includes(q)
    || task.tags.some((tag) => tag.toLowerCase().includes(q));
}

export function QuickAdd() {
  const addTask = useGame((s) => s.addTask);
  const [text, setText] = useState('');
  const [type, setType] = useState<TaskType>('todo');
  const submit = () => {
    if (!text.trim()) return;
    addTask({ type, text: text.trim(), difficulty: type === 'reward' ? 'trivial' : 'easy', cost: 10 });
    setText('');
  };
  return (
    <div className="quick-add">
      <span className="quick-add-icon">⚡</span>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Añadir rápido una tarea…"
        onKeyDown={(e) => { if (e.key === 'Enter') submit(); }} />
      <select value={type} onChange={(e) => setType(e.target.value as TaskType)}>
        <option value="todo">Pendiente</option>
        <option value="habit">Hábito</option>
        <option value="daily">Diaria</option>
        <option value="reward">Recompensa</option>
      </select>
      <button className="btn primary small" onClick={submit} disabled={!text.trim()}>Añadir</button>
    </div>
  );
}

export function HabitsView() {
  const tasks = useGame((s) => s.tasks);
  const scoreHabit = useGame((s) => s.scoreHabit);
  const sfx = useSfx();
  const [compose, setCompose] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [query, setQuery] = useState('');
  const list = tasks.filter((t) => t.type === 'habit' && t.archived === showArchived && matches(t, query));

  return (
    <>
      <Panel title="Hábitos" subtitle="Acciones que puedes repetir. El botón negativo resta vida: úsalo para malos hábitos."
        actions={<><FilterRow showArchived={showArchived} setShowArchived={setShowArchived} query={query} setQuery={setQuery} /><button className="btn primary" onClick={() => { setEditing(null); setCompose(true); }}><Plus size={14} /> Nuevo hábito</button></>}>
        {list.length === 0 ? <Empty icon="🔁" text="Todavía no hay hábitos aquí." /> : (
          <div className="task-list">
            {list.map((t) => (
              <div key={t.id} className={`task-card ${t.archived ? 'done' : ''}`}>
                <Stars level={t.difficulty} />
                <div className="task-main">
                  <div className="task-title">{t.text}</div>
                  {t.notes && <div className="task-notes">{t.notes}</div>}
                  <div className="row" style={{ marginTop: 6 }}>
                    {t.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
                    <span className="muted">+{t.up} · −{t.down}</span>
                  </div>
                </div>
                <div className="task-actions">
                  <button className="btn success small" title="Hábito positivo" onClick={() => { scoreHabit(t.id, 'up'); sfx('complete'); }}><Plus size={13} /></button>
                  <button className="btn danger small" title="Hábito negativo" onClick={() => { scoreHabit(t.id, 'down'); sfx('damage'); }}><Minus size={13} /></button>
                  <TaskTools task={t} onEdit={(task) => { setEditing(task); setCompose(true); }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
      {compose && <TaskComposer type="habit" editing={editing} onClose={() => setCompose(false)} />}
    </>
  );
}

export function DailiesView() {
  const tasks = useGame((s) => s.tasks);
  const settings = useGame((s) => s.settings);
  const completeDaily = useGame((s) => s.completeDaily);
  const uncompleteDaily = useGame((s) => s.uncompleteDaily);
  const toggleChecklist = useGame((s) => s.toggleChecklist);
  const sfx = useSfx();
  const [compose, setCompose] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [query, setQuery] = useState('');
  const key = today(settings.cronHour);
  const list = tasks.filter((t) => t.type === 'daily' && t.archived === showArchived && matches(t, query));

  return (
    <>
      <Panel title="Diarias" subtitle="Tareas que se reintejan cada día. Si fallas, pierdes vida al amanecer."
        actions={<><FilterRow showArchived={showArchived} setShowArchived={setShowArchived} query={query} setQuery={setQuery} /><button className="btn primary" onClick={() => { setEditing(null); setCompose(true); }}><Plus size={14} /> Nueva diaria</button></>}>
        {list.length === 0 ? <Empty icon="📆" text="Todavía no hay diarias aquí." /> : (
          <div className="task-list">
            {list.map((t) => {
              const scheduled = isScheduled(t, key);
              const done = t.completedDates.includes(key);
              const doneSteps = t.checklist.filter((c) => c.done).length;
              return (
                <div key={t.id} className={`task-card ${done ? 'done' : ''} ${!scheduled ? 'off' : ''}`}>
                  <Stars level={t.difficulty} />
                  <div className="task-main">
                    <div className="task-title">{t.text}</div>
                    {t.notes && <div className="task-notes">{t.notes}</div>}
                    <div className="row" style={{ marginTop: 6 }}>
                      {t.streak > 0 && <span className="streak"><Flame size={12} /> {t.streak} días</span>}
                      {scheduled ? <span className="tag" style={{ color: 'var(--success)' }}>Activa hoy</span> : <span className="muted">No toca hoy</span>}
                      {t.everyXDays > 0 && <span className="muted">Cada {t.everyXDays} días</span>}
                      {t.checklist.length > 0 && <span className="muted">{doneSteps}/{t.checklist.length} pasos</span>}
                      {t.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
                    </div>
                    {t.checklist.length > 0 && (
                      <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {t.checklist.map((c) => (
                          <label key={c.id} className="row" style={{ fontSize: 11, gap: 6 }}>
                            <input type="checkbox" checked={c.done} onChange={() => toggleChecklist(t.id, c.id)} />
                            <span style={{ textDecoration: c.done ? 'line-through' : 'none' }}>{c.text}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="task-actions">
                    <button className={`btn small ${done ? '' : 'success'}`} disabled={!scheduled}
                      title={done ? 'Desmarcar' : 'Completar diaria'}
                      onClick={() => { if (done) uncompleteDaily(t.id); else { completeDaily(t.id); sfx('complete'); } }}>
                      {done ? <RotateCcw size={13} /> : <Check size={13} />} {done ? 'Hecha' : 'Hacer'}
                    </button>
                    <TaskTools task={t} onEdit={(task) => { setEditing(task); setCompose(true); }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
      {compose && <TaskComposer type="daily" editing={editing} onClose={() => setCompose(false)} />}
    </>
  );
}

export function TodosView() {
  const tasks = useGame((s) => s.tasks);
  const completeTodo = useGame((s) => s.completeTodo);
  const uncompleteTodo = useGame((s) => s.uncompleteTodo);
  const sfx = useSfx();
  const [compose, setCompose] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'active' | 'done' | 'all'>('active');
  const list = useMemo(() => tasks
    .filter((t) => t.type === 'todo' && t.archived === showArchived && matches(t, query))
    .filter((t) => filter === 'all' || (filter === 'done' ? t.completed : !t.completed))
    .sort((a, b) => (a.dueDate || '9999').localeCompare(b.dueDate || '9999'))
    , [tasks, filter, showArchived, query]);

  return (
    <>
      <Panel title="Pendientes" subtitle="Tareas de una sola vez. Completa una para ganar experiencia y oro."
        actions={<><FilterRow showArchived={showArchived} setShowArchived={setShowArchived} query={query} setQuery={setQuery} /><button className="btn primary" onClick={() => { setEditing(null); setCompose(true); }}><Plus size={14} /> Nuevo pendiente</button></>}>
        <div className="tabs" style={{ marginBottom: 14 }}>
          {(['active', 'done', 'all'] as const).map((f) => (
            <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
              {f === 'active' ? 'Pendientes' : f === 'done' ? 'Completados' : 'Todos'}
            </button>
          ))}
        </div>
        {list.length === 0 ? <Empty icon="✅" text="No hay tareas en esta lista." /> : (
          <div className="task-list">
            {list.map((t) => {
              const due = relativeDue(t.dueDate);
              return (
                <div key={t.id} className={`task-card ${t.completed ? 'done' : ''}`}>
                  <Stars level={t.difficulty} />
                  <div className="task-main">
                    <div className="task-title">{t.text}</div>
                    {t.notes && <div className="task-notes">{t.notes}</div>}
                    <div className="row" style={{ marginTop: 6 }}>
                      <span className={`tag ${due.tone}`}><Clock size={10} /> {prettyDate(t.dueDate)} {due.text && `· ${due.text}`}</span>
                      {t.tags.map((tag) => <span key={tag} className="tag">#{tag}</span>)}
                    </div>
                  </div>
                  <div className="task-actions">
                    <button className={`btn small ${t.completed ? '' : 'success'}`}
                      onClick={() => { if (t.completed) uncompleteTodo(t.id); else { completeTodo(t.id); sfx('complete'); } }}>
                      {t.completed ? <RotateCcw size={13} /> : <CircleCheck size={13} />} {t.completed ? 'Reabrir' : 'Completar'}
                    </button>
                    <TaskTools task={t} onEdit={(task) => { setEditing(task); setCompose(true); }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
      {compose && <TaskComposer type="todo" editing={editing} onClose={() => setCompose(false)} />}
    </>
  );
}

export function RewardsView() {
  const tasks = useGame((s) => s.tasks);
  const gold = useGame((s) => s.profile.gold);
  const buyReward = useGame((s) => s.buyReward);
  const sfx = useSfx();
  const [compose, setCompose] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [query, setQuery] = useState('');
  const list = tasks.filter((t) => t.type === 'reward' && t.archived === showArchived && matches(t, query));

  return (
    <>
      <Panel title="Recompensas" subtitle="Define premios reales y cómpralos con el oro que ganes."
        actions={<><FilterRow showArchived={showArchived} setShowArchived={setShowArchived} query={query} setQuery={setQuery} /><button className="btn primary" onClick={() => { setEditing(null); setCompose(true); }}><Plus size={14} /> Nueva recompensa</button></>}>
        {list.length === 0 ? <Empty icon="🎁" text="Crea tu primera recompensa." /> : (
          <div className="task-list">
            {list.map((t) => (
              <div key={t.id} className={`task-card ${t.archived ? 'done' : ''}`}>
                <span style={{ fontSize: 24 }}>🎁</span>
                <div className="task-main">
                  <div className="task-title">{t.text}</div>
                  {t.notes && <div className="task-notes">{t.notes}</div>}
                  <div className="muted" style={{ marginTop: 6 }}>Canjeada {t.purchaseCount} veces</div>
                </div>
                <div className="task-actions">
                  <span className="price"><ShoppingBag size={12} /> {t.cost}</span>
                  <button className="btn primary small" disabled={gold < t.cost || t.archived}
                    onClick={() => { buyReward(t.id); sfx('purchase'); }}>Canjear</button>
                  <TaskTools task={t} onEdit={(task) => { setEditing(task); setCompose(true); }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>
      {compose && <TaskComposer type="reward" editing={editing} onClose={() => setCompose(false)} />}
    </>
  );
}
