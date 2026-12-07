import { useState } from 'react';
import { Bar, Panel } from './Common';
import { useGame } from '../store/store';
import { ACHIEVEMENTS } from '../game/achievements';
import { QUEST_TEMPLATES } from '../game/quests';
import { addDays, prettyDate, today } from '../utils/date';
import type { DailySnapshot } from '../store/types';

function HistoryChart({ data }: { data: DailySnapshot[] }) {
  const width = 640;
  const height = 150;
  const pad = 12;
  const series = [
    { key: 'xp' as const, color: 'var(--accent-2)', label: 'XP' },
    { key: 'hp' as const, color: 'var(--danger)', label: 'HP' },
    { key: 'gold' as const, color: 'var(--gold)', label: 'Oro' },
  ];
  const point = (i: number, value: number, max: number) => {
    const x = pad + (i * (width - pad * 2)) / Math.max(1, data.length - 1);
    const y = height - pad - (value / Math.max(1, max)) * (height - pad * 2);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 170, background: 'var(--panel-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
        {data.length < 2 ? <text x={width / 2} y={height / 2} textAnchor="middle" fill="var(--muted)" fontSize="12">Completa tareas para ver tu progreso</text> : series.map((s) => {
          const max = Math.max(1, ...data.map((d) => d[s.key]));
          return <polyline key={s.key} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" points={data.map((d, i) => point(i, d[s.key], max)).join(' ')} />;
        })}
      </svg>
      <div className="row" style={{ marginTop: 8 }}>
        {series.map((s) => <span key={s.key} className="row" style={{ gap: 5, fontSize: 11 }}><i style={{ width: 10, height: 3, background: s.color, display: 'inline-block' }} /> {s.label}</span>)}
      </div>
    </div>
  );
}

export function StatsView() {
  const history = useGame((s) => s.history);
  const tasks = useGame((s) => s.tasks);
  const quests = useGame((s) => s.quests);
  const achievements = useGame((s) => s.achievements);
  const logs = useGame((s) => s.logs);
  const settings = useGame((s) => s.settings);
  const acceptQuest = useGame((s) => s.acceptQuest);
  const abandonQuest = useGame((s) => s.abandonQuest);
  const [logFilter, setLogFilter] = useState<'all' | 'xp' | 'damage'>('all');
  const last30 = [...history].sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
  const key = today(settings.cronHour);
  const heat = Array.from({ length: 84 }, (_, i) => {
    const date = addDays(key, -(83 - i));
    const snap = history.find((h) => h.date === date);
    const level = snap ? Math.min(4, Math.ceil(snap.completed / 2)) : 0;
    return { date, level, completed: snap?.completed || 0 };
  });
  const shownLogs = logs.filter((l) => logFilter === 'all' || l.kind === logFilter).slice(0, 80);

  return (
    <>
      <Panel title="Progreso" subtitle="Evolución de experiencia, vida y oro durante los últimos 30 días.">
        <HistoryChart data={last30} />
        <h3 style={{ marginTop: 20, marginBottom: 10, color: 'var(--muted)' }}>Actividad (últimas 12 semanas)</h3>
        <div className="heatmap">
          {heat.map((c) => <span key={c.date} className="heat-cell" title={`${prettyDate(c.date)}: ${c.completed} tareas`}
            style={{ background: c.level === 0 ? 'var(--panel-3)' : `color-mix(in srgb, var(--accent-2) ${c.level * 22}%, var(--panel-3))` }} />)}
        </div>
      </Panel>

      <Panel title="Misiones personales" subtitle="Acepta una misión y cumple su objetivo para ganar recompensas extra.">
        <h3 style={{ marginBottom: 10, color: 'var(--muted)' }}>En curso</h3>
        {quests.filter((q) => !q.completedAt).length === 0 ? <div className="hint">No tienes misiones activas.</div> : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
            {quests.filter((q) => !q.completedAt).map((q) => (
              <div key={q.id} className="progress-row">
                <span className="progress-row-label">{q.title}</span>
                <Bar value={q.progress} max={q.target} color="var(--accent-2)" right={`${q.progress}/${q.target}`} />
                <button className="btn icon small" title="Abandonar" onClick={() => abandonQuest(q.id)}>✕</button>
              </div>
            ))}
          </div>
        )}
        <h3 style={{ marginBottom: 10, color: 'var(--muted)' }}>Disponibles</h3>
        <div className="grid three">
          {QUEST_TEMPLATES.map((t) => (
            <div key={t.id} className="item-card">
              <div className="item-icon">{t.icon}</div>
              <div className="item-name">{t.title}</div>
              <div className="item-desc">{t.description}</div>
              <div className="muted">Recompensa: {t.rewardGold} oro, {t.rewardXp} XP{t.rewardGem ? `, ${t.rewardGem} gema` : ''}</div>
              <button className="btn small" disabled={quests.some((q) => q.templateId === t.id && !q.completedAt)}
                onClick={() => acceptQuest(t.id)}>Aceptar</button>
            </div>
          ))}
        </div>
        {quests.filter((q) => q.completedAt).length > 0 && (
          <>
            <h3 style={{ margin: '18px 0 10px', color: 'var(--muted)' }}>Completadas</h3>
            <div className="row">{quests.filter((q) => q.completedAt).map((q) => <span key={q.id} className="tag">✔ {q.title}</span>)}</div>
          </>
        )}
      </Panel>

      <div className="grid two">
        <Panel title="Logros" subtitle={`${achievements.length} de ${ACHIEVEMENTS.length} desbloqueados.`}>
          <div className="grid three" style={{ gap: 8 }}>
            {ACHIEVEMENTS.map((a) => {
              const unlocked = achievements.includes(a.id);
              return (
                <div key={a.id} className="item-card" style={{ opacity: unlocked ? 1 : 0.45 }}>
                  <div className="item-icon">{unlocked ? a.icon : '🔒'}</div>
                  <div className="item-name">{a.name}</div>
                  <div className="item-desc">{a.description}</div>
                </div>
              );
            })}
          </div>
        </Panel>

        <Panel title="Registro" subtitle="Últimos eventos de tu aventura."
          actions={<div className="tabs" style={{ marginBottom: 0 }}>
            {(['all', 'xp', 'damage'] as const).map((f) => <button key={f} className={`tab ${logFilter === f ? 'active' : ''}`} onClick={() => setLogFilter(f)}>{f === 'all' ? 'Todo' : f === 'xp' ? 'Logros' : 'Daño'}</button>)}
          </div>}>
          {shownLogs.length === 0 ? <div className="hint">Sin eventos todavía.</div> : (
            <div className="log-list">
              {shownLogs.map((l) => <div key={l.id} className="log-row"><span className="log-date">{prettyDate(l.date)}</span><span className="log-text">{l.text}</span>{l.amount ? <span className={l.amount < 0 ? 'price' : ''}>{l.amount > 0 ? '+' : ''}{l.amount}</span> : null}</div>)}
            </div>
          )}
          <div className="hint" style={{ marginTop: 10 }}>Tareas totales: {tasks.length}</div>
        </Panel>
      </div>
    </>
  );
}
