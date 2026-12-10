import { useState } from 'react';
import { Bar, Panel } from './Common';
import { useGame } from '../store/store';
import { ACHIEVEMENTS, CATEGORY_LABELS, type AchievementCategory } from '../game/achievements';
import { QUEST_TEMPLATES } from '../game/quests';
import { buildReport, delta, previousReport } from '../game/report';
import { addDays, prettyDate, today } from '../utils/date';
import type { DailySnapshot, PersistedState } from '../store/types';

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
    return { x, y, text: `${x.toFixed(1)},${y.toFixed(1)}` };
  };
  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 170, background: 'var(--panel-2)', border: '1px solid var(--border)', borderRadius: 'var(--radius)' }}>
        {data.length === 0 ? <text x={width / 2} y={height / 2} textAnchor="middle" fill="var(--muted)" fontSize="12">Completa tareas para ver tu progreso</text> : series.map((s) => {
          const max = Math.max(1, ...data.map((d) => d[s.key]));
          if (data.length === 1) {
            const p = point(0, data[0][s.key], max);
            return <circle key={s.key} cx={p.x} cy={p.y} r="6" fill={s.color} />;
          }
          const pts = data.map((d, i) => point(i, d[s.key], max));
          const last = pts[pts.length - 1];
          return <g key={s.key}>
            <polyline fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" points={pts.map((p) => p.text).join(' ')} />
            <circle cx={last.x} cy={last.y} r="4" fill={s.color} />
          </g>;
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
  const profile = useGame((s) => s.profile);
  const gym = useGame((s) => s.gym);
  const boss = useGame((s) => s.boss);
  const journal = useGame((s) => s.journal);
  const goals = useGame((s) => s.goals);
  const inventory = useGame((s) => s.inventory);
  const acceptQuest = useGame((s) => s.acceptQuest);
  const abandonQuest = useGame((s) => s.abandonQuest);
  const [logFilter, setLogFilter] = useState<'all' | 'xp' | 'damage'>('all');
  const [achCategory, setAchCategory] = useState<AchievementCategory | 'all'>('all');
  const [reportDays, setReportDays] = useState<7 | 30>(7);
  const key = today(settings.cronHour);

  const activity = new Map<string, number>();
  const bump = (date: string) => activity.set(date, (activity.get(date) || 0) + 1);
  logs.filter((l) => ['xp', 'damage', 'achievement', 'purchase'].includes(l.kind)).forEach((l) => bump(l.date));
  tasks.forEach((t) => t.history.filter((h) => h.text !== 'Recompensa comprada').forEach((h) => bump(h.date)));
  gym.sessions.forEach((s) => bump(s.date));

  const todayLogs = logs.filter((l) => l.date === key);
  const xpToday = todayLogs.filter((l) => l.kind === 'xp').reduce((n, l) => n + (l.amount || 0), 0);
  const goldToday = tasks.reduce((n, t) => n + t.history.filter((h) => h.date === key).reduce((m, h) => m + h.gold, 0), 0);
  const actionsToday = tasks.reduce((n, t) => n + t.history.filter((h) => h.date === key && h.text !== 'Recompensa comprada').length, 0);
  const completedTotal = tasks.reduce((n, t) => n + (t.type === 'todo' ? (t.completed ? 1 : 0) : t.completedDates.length), 0);

  const last30 = [...history].sort((a, b) => a.date.localeCompare(b.date)).slice(-30);
  const chartData = last30.map((d) => ({ ...d }));
  const existing = chartData.find((d) => d.date === key);
  if (existing) {
    existing.xp = Math.max(existing.xp, xpToday);
    existing.gold = Math.max(existing.gold, goldToday);
    existing.hp = profile.hp;
  } else {
    chartData.push({ date: key, xp: xpToday, hp: profile.hp, gold: goldToday, completed: actionsToday, perfect: false });
  }
  const heat = Array.from({ length: 84 }, (_, i) => {
    const date = addDays(key, -(83 - i));
    const count = activity.get(date) || 0;
    return { date, level: Math.min(4, Math.ceil(count / 2)), count };
  });
  const shownLogs = logs.filter((l) => logFilter === 'all' || l.kind === logFilter).slice(0, 80);
  const tagRows = (() => {
    const map = new Map<string, { actions: number; xp: number }>();
    tasks.forEach((t) => t.history.forEach((h) => {
      if (h.text === 'Recompensa comprada' || h.xp <= 0) return;
      const tags = t.tags.length > 0 ? t.tags : ['sin etiqueta'];
      tags.forEach((tag) => {
        const cur = map.get(tag) || { actions: 0, xp: 0 };
        cur.actions += 1;
        cur.xp += h.xp;
        map.set(tag, cur);
      });
    }));
    return [...map.entries()].map(([tag, v]) => ({ tag, ...v })).sort((a, b) => b.xp - a.xp).slice(0, 10);
  })();
  const maxTagXp = Math.max(1, ...tagRows.map((r) => r.xp));
  const snapshot = { version: 7, profile, tasks, inventory, history, logs, quests, goals, achievements, settings, gym, boss, journal } as PersistedState;
  const report = buildReport(snapshot, reportDays, key);
  const prev = previousReport(snapshot, reportDays, key);
  const reportMetrics: { label: string; value: string; cur: number; before: number; icon: string }[] = [
    { label: 'XP', value: `${report.xp}`, cur: report.xp, before: prev.xp, icon: '⭐' },
    { label: 'Acciones', value: `${report.actions}`, cur: report.actions, before: prev.actions, icon: '✅' },
    { label: 'Oro', value: `${report.gold}`, cur: report.gold, before: prev.gold, icon: '🪙' },
    { label: 'Gimnasio', value: `${report.gymSessions}`, cur: report.gymSessions, before: prev.gymSessions, icon: '🏋️' },
    { label: 'Enfoque', value: `${report.focusMinutes} min`, cur: report.focusMinutes, before: prev.focusMinutes, icon: '⏱️' },
    { label: 'Daño a jefes', value: `${report.bossDamage}`, cur: report.bossDamage, before: prev.bossDamage, icon: '⚔️' },
    { label: 'Días activos', value: `${report.activeDays}/${reportDays}`, cur: report.activeDays, before: prev.activeDays, icon: '📅' },
    { label: 'Días perfectos', value: `${report.perfectDays}`, cur: report.perfectDays, before: prev.perfectDays, icon: '🌟' },
  ];

  return (
    <>
      <Panel title="Informe de progreso" subtitle={`Compara tus últimos ${reportDays} días con el periodo anterior.`}
        actions={<div className="tabs" style={{ marginBottom: 0 }}>
          <button className={`tab ${reportDays === 7 ? 'active' : ''}`} onClick={() => setReportDays(7)}>7 días</button>
          <button className={`tab ${reportDays === 30 ? 'active' : ''}`} onClick={() => setReportDays(30)}>30 días</button>
        </div>}>
        <div className="stat-grid">
          {reportMetrics.map((m) => {
            const d = delta(m.cur, m.before);
            const tone = d === null ? 'muted' : d > 0 ? 'var(--success)' : d < 0 ? 'var(--danger)' : 'var(--muted)';
            return (
              <div key={m.label} className="stat-box">
                <div className="stat-box-label">{m.icon} {m.label}</div>
                <div className="stat-box-value">{m.value}</div>
                <div style={{ fontSize: 10, color: tone, marginTop: 4 }}>
                  {d === null ? 'Sin datos previos' : d === 0 ? 'Igual que antes' : `${d > 0 ? '▲' : '▼'} ${Math.abs(d)}% vs. periodo anterior`}
                </div>
              </div>
            );
          })}
        </div>
        <div className="hint" style={{ marginTop: 12 }}>
          Periodo actual: {prettyDate(addDays(key, -(reportDays - 1)))} — {prettyDate(key)}.
        </div>
      </Panel>

      <Panel title="Resumen en vivo" subtitle="Estos números se actualizan al completar cualquier tarea o sesión.">
        <div className="stat-grid">
          <div className="stat-box"><div className="stat-box-label">XP hoy</div><div className="stat-box-value">⭐ {xpToday}</div></div>
          <div className="stat-box"><div className="stat-box-label">Oro hoy</div><div className="stat-box-value" style={{ color: 'var(--gold)' }}>🪙 {goldToday}</div></div>
          <div className="stat-box"><div className="stat-box-label">Acciones hoy</div><div className="stat-box-value">✅ {actionsToday}</div></div>
          <div className="stat-box"><div className="stat-box-label">Tareas completadas</div><div className="stat-box-value">{completedTotal}</div></div>
          <div className="stat-box"><div className="stat-box-label">Sesiones de gym</div><div className="stat-box-value">🏋️ {gym.sessions.length}</div></div>
          <div className="stat-box"><div className="stat-box-label">Nivel actual</div><div className="stat-box-value">{profile.level}</div></div>
        </div>
      </Panel>

      <Panel title="Progreso" subtitle="Evolución de experiencia, vida y oro durante los últimos 30 días.">
        <HistoryChart data={chartData} />
        <h3 style={{ marginTop: 20, marginBottom: 10, color: 'var(--muted)' }}>Actividad (últimas 12 semanas)</h3>
        <div className="heatmap">
          {heat.map((c) => <span key={c.date} className="heat-cell" title={`${prettyDate(c.date)}: ${c.count} acciones`}
            style={{ background: c.level === 0 ? 'var(--panel-3)' : `color-mix(in srgb, var(--accent-2) ${c.level * 22}%, var(--panel-3))` }} />)}
        </div>
      </Panel>

      <div className="grid two">
        <Panel title="Etiquetas" subtitle="XP acumulado por etiqueta: descubre dónde pones tu esfuerzo.">
          {tagRows.length === 0 ? <div className="hint">Añade etiquetas a tus tareas para ver este desglose.</div> : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {tagRows.map((r) => (
                <div key={r.tag} className="progress-row">
                  <span className="progress-row-label">#{r.tag}</span>
                  <Bar value={r.xp} max={maxTagXp} color="var(--accent-2)" right={`${r.xp} XP · ${r.actions}`} />
                </div>
              ))}
            </div>
          )}
        </Panel>
        <Panel title="Composición de tus tareas" subtitle="Cuántas tareas tienes de cada tipo.">
          <div className="stat-grid">
            {(['habit', 'daily', 'todo', 'reward'] as const).map((type) => {
              const labels = { habit: 'Hábitos', daily: 'Diarias', todo: 'Pendientes', reward: 'Recompensas' };
              const icons = { habit: '🔁', daily: '📆', todo: '✅', reward: '🎁' };
              const total = tasks.filter((t) => t.type === type).length;
              const archived = tasks.filter((t) => t.type === type && t.archived).length;
              return (
                <div key={type} className="stat-box">
                  <div className="stat-box-label">{icons[type]} {labels[type]}</div>
                  <div className="stat-box-value">{total}</div>
                  <div className="muted" style={{ fontSize: 10 }}>{archived} archivadas</div>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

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
        <Panel title="Logros" subtitle={`${achievements.length} de ${ACHIEVEMENTS.length} desbloqueados.`}
          actions={<div className="tabs" style={{ marginBottom: 0 }}>
            <button className={`tab ${achCategory === 'all' ? 'active' : ''}`} onClick={() => setAchCategory('all')}>Todos</button>
            {(Object.keys(CATEGORY_LABELS) as AchievementCategory[]).map((c) => (
              <button key={c} className={`tab ${achCategory === c ? 'active' : ''}`} onClick={() => setAchCategory(c)}>{CATEGORY_LABELS[c]}</button>
            ))}
          </div>}>
          <div className="grid three" style={{ gap: 8 }}>
            {ACHIEVEMENTS.filter((a) => achCategory === 'all' || a.category === achCategory).map((a) => {
              const unlocked = achievements.includes(a.id);
              const p = a.progress?.(snapshot);
              return (
                <div key={a.id} className="item-card" style={{ opacity: unlocked ? 1 : 0.6, borderColor: unlocked ? 'var(--gold)' : undefined }}>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <div className="item-icon">{unlocked ? a.icon : '🔒'}</div>
                    <span className="tag">{CATEGORY_LABELS[a.category]}</span>
                  </div>
                  <div className="item-name">{a.name}</div>
                  <div className="item-desc">{a.description}</div>
                  {p && !unlocked && <Bar value={p.current} max={p.target} color="var(--accent-2)" right={`${p.current}/${p.target}`} />}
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
