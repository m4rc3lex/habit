import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Panel } from './Common';
import { useGame } from '../store/store';
import { addDays, dateKey, isScheduled, parseKey, prettyDate, today } from '../utils/date';
import type { Task } from '../store/types';

const WEEK_LABELS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

function monthStart(key: string): string {
  return `${key.slice(0, 7)}-01`;
}

function shiftMonth(key: string, delta: number): string {
  const d = parseKey(monthStart(key));
  return dateKey(new Date(d.getFullYear(), d.getMonth() + delta, 1));
}

function monthLabel(key: string): string {
  return parseKey(monthStart(key)).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
}

function buildCells(cursor: string): (string | null)[] {
  const first = parseKey(monthStart(cursor));
  const year = first.getFullYear();
  const month = first.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells: (string | null)[] = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) cells.push(dateKey(new Date(year, month, day)));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function dayTasks(tasks: Task[], date: string) {
  const dailies = tasks.filter((t) => t.type === 'daily' && !t.archived && isScheduled(t, date));
  const todosDue = tasks.filter((t) => t.type === 'todo' && t.dueDate === date);
  const todosDone = tasks.filter((t) => t.type === 'todo' && t.completedAt && dateKey(t.completedAt) === date);
  return { dailies, todosDue, todosDone };
}

export function CalendarView() {
  const tasks = useGame((s) => s.tasks);
  const gym = useGame((s) => s.gym);
  const logs = useGame((s) => s.logs);
  const settings = useGame((s) => s.settings);
  const boss = useGame((s) => s.boss);
  const key = today(settings.cronHour);
  const [cursor, setCursor] = useState(monthStart(key));
  const [selected, setSelected] = useState(key);
  const cells = useMemo(() => buildCells(cursor), [cursor]);

  const activity = useMemo(() => {
    const map = new Map<string, number>();
    const bump = (date: string) => map.set(date, (map.get(date) || 0) + 1);
    tasks.forEach((t) => t.history.filter((h) => h.text !== 'Recompensa comprada').forEach((h) => bump(h.date)));
    gym.sessions.forEach((s) => bump(s.date));
    logs.forEach((l) => { if (['xp', 'damage', 'achievement', 'purchase'].includes(l.kind)) bump(l.date); });
    return map;
  }, [tasks, gym.sessions, logs]);

  const details = dayTasks(tasks, selected);
  const selectedLogs = logs.filter((l) => l.date === selected).slice(0, 40);
  const selectedGym = gym.sessions.filter((s) => s.date === selected);
  const selectedBoss = boss.log.filter((l) => l.date === selected);
  const dayActions = activity.get(selected) || 0;

  return (
    <>
      <Panel title="Calendario" subtitle="Vista mensual de tu actividad: diarias, pendientes, gimnasio y eventos."
        actions={<div className="row">
          <button className="btn icon small" onClick={() => setCursor(shiftMonth(cursor, -1))}><ChevronLeft size={14} /></button>
          <button className="btn small" onClick={() => { setCursor(monthStart(key)); setSelected(key); }}>Hoy</button>
          <button className="btn icon small" onClick={() => setCursor(shiftMonth(cursor, 1))}><ChevronRight size={14} /></button>
        </div>}>
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 12 }}>
          <h2 style={{ textTransform: 'capitalize' }}>{monthLabel(cursor)}</h2>
          <span className="muted">{activity.size} días con actividad registrada</span>
        </div>
        <div className="calendar-grid">
          {WEEK_LABELS.map((d) => <div key={d} className="calendar-weekday">{d}</div>)}
          {cells.map((date, i) => {
            if (!date) return <div key={`empty-${i}`} className="calendar-cell empty" />;
            const count = activity.get(date) || 0;
            const level = Math.min(4, Math.ceil(count / 2));
            const { dailies, todosDue } = dayTasks(tasks, date);
            const pendingDailies = dailies.filter((t) => !t.completedDates.includes(date)).length;
            const isToday = date === key;
            const isSelected = date === selected;
            const isFuture = date > key;
            return (
              <button key={date} className={`calendar-cell ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''} ${isFuture ? 'future' : ''}`}
                onClick={() => setSelected(date)} title={`${prettyDate(date)} · ${count} acciones`}>
                <span className="calendar-day">{Number(date.slice(8))}</span>
                <span className="calendar-dots">
                  {level > 0 && <i style={{ background: `color-mix(in srgb, var(--accent-2) ${25 + level * 18}%, var(--panel-3))` }} />}
                  {todosDue.length > 0 && <i className="due" />}
                  {!isFuture && pendingDailies > 0 && <i className="pending" />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="row" style={{ marginTop: 10, fontSize: 10 }}>
          <span className="muted"><i className="legend-dot activity" /> Actividad</span>
          <span className="muted"><i className="legend-dot due" /> Pendiente con fecha</span>
          <span className="muted"><i className="legend-dot pending" /> Diaria sin completar</span>
        </div>
      </Panel>

      <div className="grid two">
        <Panel title={prettyDate(selected)} subtitle={`${dayActions} acciones registradas ese día.`}>
          <h3 style={{ marginBottom: 8, color: 'var(--muted)' }}>Diarias programadas</h3>
          {details.dailies.length === 0 ? <div className="hint">No había diarias programadas.</div> : (
            <div className="calendar-list">
              {details.dailies.map((t) => {
                const done = t.completedDates.includes(selected);
                return (
                  <div key={t.id} className="calendar-row">
                    <span>{done ? '✅' : selected < key ? '❌' : '⏳'}</span>
                    <span className="calendar-row-text">{t.text}</span>
                    <span className={`tag ${done ? '' : selected < key ? 'late' : ''}`}>{done ? 'Hecha' : selected < key ? 'Fallada' : 'Pendiente'}</span>
                  </div>
                );
              })}
            </div>
          )}
          <h3 style={{ margin: '14px 0 8px', color: 'var(--muted)' }}>Pendientes</h3>
          {details.todosDue.length === 0 && details.todosDone.length === 0 ? <div className="hint">Sin pendientes para este día.</div> : (
            <div className="calendar-list">
              {details.todosDue.map((t) => (
                <div key={t.id} className="calendar-row"><span>{t.completed ? '✅' : '📌'}</span><span className="calendar-row-text">{t.text}</span><span className="tag">{t.completed ? 'Completado' : 'Con fecha'}</span></div>
              ))}
              {details.todosDone.filter((t) => !details.todosDue.includes(t)).map((t) => (
                <div key={t.id} className="calendar-row"><span>✅</span><span className="calendar-row-text">{t.text}</span><span className="tag">Completado</span></div>
              ))}
            </div>
          )}
          <h3 style={{ margin: '14px 0 8px', color: 'var(--muted)' }}>Gimnasio</h3>
          {selectedGym.length === 0 ? <div className="hint">Sin sesiones de gimnasio.</div> : (
            <div className="calendar-list">
              {selectedGym.map((s) => <div key={s.id} className="calendar-row"><span>🏋️</span><span className="calendar-row-text">{s.routineName}</span><span className="tag">{s.totalXp} XP</span></div>)}
            </div>
          )}
        </Panel>

        <Panel title="Registro del día" subtitle="Eventos, combate y compras.">
          {selectedLogs.length === 0 && selectedBoss.length === 0 ? <div className="hint">Sin eventos ese día.</div> : (
            <div className="log-list">
              {[...selectedLogs, ...selectedBoss.map((b) => ({ id: b.id, date: b.date, text: b.text, kind: 'damage' as const, amount: -b.amount }))].map((l) => (
                <div key={l.id} className="log-row">
                  <span className="log-date">{prettyDate(l.date)}</span>
                  <span className="log-text">{l.text}</span>
                  {l.amount ? <span className={l.amount < 0 ? 'price' : ''}>{l.amount > 0 ? '+' : ''}{l.amount}</span> : null}
                </div>
              ))}
            </div>
          )}
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn small" onClick={() => setSelected(addDays(selected, -1))}>← Día anterior</button>
            <button className="btn small" onClick={() => setSelected(addDays(selected, 1))}>Día siguiente →</button>
          </div>
        </Panel>
      </div>
    </>
  );
}
