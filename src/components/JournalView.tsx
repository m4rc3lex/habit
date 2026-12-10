import { useMemo, useState } from 'react';
import { BookOpen, CalendarDays, Flame, Plus, Trash2 } from 'lucide-react';
import { Bar, Panel } from './Common';
import { useGame } from '../store/store';
import { addDays, prettyDate, today } from '../utils/date';
import { playSound } from '../utils/audio';

const MOODS = [
  { value: 1, icon: '😖', label: 'Muy mal' },
  { value: 2, icon: '🙁', label: 'Mal' },
  { value: 3, icon: '😐', label: 'Normal' },
  { value: 4, icon: '🙂', label: 'Bien' },
  { value: 5, icon: '😄', label: 'Genial' },
];

const ENERGY = ['🪫', '🔋', '🔋', '⚡', '⚡'];

function MoodChart({ points }: { points: { date: string; mood: number }[] }) {
  const width = 620;
  const height = 120;
  const pad = 14;
  if (points.length === 0) return <div className="hint">Escribe tu primera entrada para ver la evolución de tu ánimo.</div>;
  const x = (i: number) => pad + (i * (width - pad * 2)) / Math.max(1, points.length - 1);
  const y = (mood: number) => height - pad - ((mood - 1) / 4) * (height - pad * 2);
  const coords = points.map((p, i) => `${x(i).toFixed(1)},${y(p.mood).toFixed(1)}`);
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 140, background: 'var(--panel-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
        {[1, 2, 3, 4, 5].map((m) => (
          <line key={m} x1={pad} x2={width - pad} y1={y(m)} y2={y(m)} stroke="var(--border)" strokeWidth="0.7" strokeDasharray="3 4" />
        ))}
        {points.length === 1 ? (
          <circle cx={x(0)} cy={y(points[0].mood)} r="6" fill="var(--accent-2)" />
        ) : (
          <>
            <polyline fill="none" stroke="var(--accent-2)" strokeWidth="2.5" strokeLinejoin="round" points={coords.join(' ')} />
            {points.map((p, i) => <circle key={`${p.date}-${i}`} cx={x(i)} cy={y(p.mood)} r="3.5" fill="var(--accent-2)" />)}
          </>
        )}
      </svg>
      <div className="row muted" style={{ marginTop: 8, fontSize: 10 }}>
        <span>{prettyDate(points[0].date)}</span>
        <span style={{ marginLeft: 'auto' }}>{prettyDate(points[points.length - 1].date)}</span>
      </div>
    </div>
  );
}

export function JournalView() {
  const journal = useGame((s) => s.journal);
  const settings = useGame((s) => s.settings);
  const addJournalEntry = useGame((s) => s.addJournalEntry);
  const deleteJournalEntry = useGame((s) => s.deleteJournalEntry);
  const [mood, setMood] = useState(3);
  const [energy, setEnergy] = useState(3);
  const [text, setText] = useState('');
  const [tags, setTags] = useState('');
  const [date, setDate] = useState(today(settings.cronHour));
  const [filter, setFilter] = useState('');

  const sorted = useMemo(() => [...journal].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt), [journal]);
  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((e) => e.text.toLowerCase().includes(q) || e.tags.some((t) => t.toLowerCase().includes(q)));
  }, [sorted, filter]);

  const stats = useMemo(() => {
    const key = today(settings.cronHour);
    const last30 = journal.filter((e) => e.date >= addDays(key, -29));
    const avg = last30.length > 0 ? last30.reduce((n, e) => n + e.mood, 0) / last30.length : 0;
    const avgEnergy = last30.length > 0 ? last30.reduce((n, e) => n + e.energy, 0) / last30.length : 0;
    const days = new Set(journal.map((e) => e.date));
    let streak = 0;
    let cursor = key;
    if (!days.has(cursor)) cursor = addDays(cursor, -1);
    while (days.has(cursor)) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    const moodPoints = last30
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((e) => ({ date: e.date, mood: e.mood }));
    return { avg, avgEnergy, days: days.size, streak, moodPoints };
  }, [journal, settings.cronHour]);

  const save = () => {
    if (!text.trim()) return;
    addJournalEntry({ mood, energy, text, tags: tags.split(',').map((t) => t.trim()).filter(Boolean), date });
    setText('');
    setTags('');
    setMood(3);
    setEnergy(3);
    setDate(today(settings.cronHour));
    playSound('complete', settings.sound, settings.volume);
  };

  return (
    <>
      <Panel title="Nueva entrada" subtitle="Registra cómo te sientes. La primera entrada de cada día otorga +10 XP y +2 de oro.">
        <div className="journal-form">
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>Estado de ánimo</label>
            <div className="row">
              {MOODS.map((m) => (
                <button key={m.value} className={`mood-btn ${mood === m.value ? 'active' : ''}`} title={m.label}
                  onClick={() => setMood(m.value)}>
                  <span>{m.icon}</span><small>{m.label}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>Energía</label>
            <div className="row">
              {[1, 2, 3, 4, 5].map((v) => (
                <button key={v} className={`energy-btn ${energy === v ? 'active' : ''}`} onClick={() => setEnergy(v)}>
                  <span>{ENERGY[v - 1]}</span>{v}
                </button>
              ))}
            </div>
          </div>
          <div className="field" style={{ gridColumn: '1 / -1' }}>
            <label>¿Qué ha pasado hoy?</label>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Escribe una reflexión breve, un logro o algo que quieras recordar…" />
          </div>
          <div className="field">
            <label>Etiquetas</label>
            <input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="trabajo, salud" />
          </div>
          <div className="field">
            <label>Fecha</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div className="field" style={{ justifyContent: 'flex-end' }}>
            <button className="btn primary" disabled={!text.trim()} onClick={save}><Plus size={14} /> Guardar entrada</button>
          </div>
        </div>
      </Panel>

      <div className="grid three">
        <Panel title="Bienestar" subtitle="Promedio de los últimos 30 días.">
          <div className="stat-grid">
            <div className="stat-box"><div className="stat-box-label">Ánimo medio</div><div className="stat-box-value">{stats.avg > 0 ? stats.avg.toFixed(1) : '—'} / 5</div></div>
            <div className="stat-box"><div className="stat-box-label">Energía media</div><div className="stat-box-value">{stats.avgEnergy > 0 ? stats.avgEnergy.toFixed(1) : '—'} / 5</div></div>
            <div className="stat-box"><div className="stat-box-label">Entradas</div><div className="stat-box-value"><BookOpen size={14} /> {journal.length}</div></div>
            <div className="stat-box"><div className="stat-box-label">Días escritos</div><div className="stat-box-value"><CalendarDays size={14} /> {stats.days}</div></div>
          </div>
          <div style={{ marginTop: 12 }}><Bar value={stats.avg} max={5} color="var(--accent-2)" label="Ánimo" right={`${stats.avg.toFixed(1)}/5`} /></div>
        </Panel>
        <Panel title="Racha de diario" subtitle="Días consecutivos con al menos una entrada.">
          <div className="stat-box"><div className="stat-box-label">Racha actual</div><div className="stat-box-value"><Flame size={14} /> {stats.streak} días</div></div>
          <div className="hint" style={{ marginTop: 10 }}>Escribe aunque sea una línea al día: el hábito de reflexionar también cuenta.</div>
        </Panel>
        <Panel title="Ánimo · últimos 30 días" subtitle="Cada punto es un día con entrada.">
          <MoodChart points={stats.moodPoints} />
        </Panel>
      </div>

      <Panel title="Entradas" subtitle={`${filtered.length} de ${journal.length} entradas.`}
        actions={<input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="🔍 Buscar…" style={{ maxWidth: 180 }} />}>
        {filtered.length === 0 ? <div className="hint">Todavía no hay entradas. Empieza con una línea sobre tu día.</div> : (
          <div className="journal-list">
            {filtered.map((e) => (
              <div key={e.id} className="journal-entry">
                <div className="journal-side">
                  <div className="journal-mood">{MOODS[e.mood - 1]?.icon}</div>
                  <div className="journal-date">{prettyDate(e.date)}</div>
                </div>
                <div className="journal-main">
                  <div className="row" style={{ gap: 8 }}>
                    <span className="tag">⚡ {e.energy}/5</span>
                    {e.tags.map((t) => <span key={t} className="tag">#{t}</span>)}
                  </div>
                  <p className="journal-text">{e.text}</p>
                </div>
                <button className="btn icon small danger" title="Eliminar entrada"
                  onClick={() => { if (confirm('¿Eliminar esta entrada del diario?')) deleteJournalEntry(e.id); }}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
