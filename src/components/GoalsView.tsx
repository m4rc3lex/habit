import { useState } from 'react';
import { Check, Plus, Target, Trash2 } from 'lucide-react';
import { useGame } from '../store/store';
import { GOAL_METRICS, goalPercent, goalProgress, metricInfo } from '../game/goals';
import type { Goal, GoalMetric } from '../store/types';
import { Bar, Empty, Panel } from './Common';
import { diffDays, prettyDate, today } from '../utils/date';

const DEFAULT_REWARDS = { xp: 100, gold: 50, gems: 1 };

export function GoalsView() {
  const state = useGame((s) => s);
  const addGoal = useGame((s) => s.addGoal);
  const claimGoal = useGame((s) => s.claimGoal);
  const deleteGoal = useGame((s) => s.deleteGoal);
  const key = today(state.settings.cronHour);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [metric, setMetric] = useState<GoalMetric>('actions');
  const [target, setTarget] = useState(GOAL_METRICS[0].preset);
  const [deadline, setDeadline] = useState('');
  const [rewardXp, setRewardXp] = useState(DEFAULT_REWARDS.xp);
  const [rewardGold, setRewardGold] = useState(DEFAULT_REWARDS.gold);
  const [rewardGems, setRewardGems] = useState(DEFAULT_REWARDS.gems);

  const changeMetric = (next: GoalMetric) => {
    setMetric(next);
    setTarget(metricInfo(next).preset);
  };

  const reset = () => {
    setTitle('');
    setNotes('');
    setMetric('actions');
    setTarget(GOAL_METRICS[0].preset);
    setDeadline('');
    setRewardXp(DEFAULT_REWARDS.xp);
    setRewardGold(DEFAULT_REWARDS.gold);
    setRewardGems(DEFAULT_REWARDS.gems);
  };

  const submit = () => {
    if (!title.trim()) return;
    addGoal({ title, notes, metric, target, deadline: deadline || null, rewardXp, rewardGold, rewardGems });
    reset();
    setOpen(false);
  };

  const active = state.goals.filter((g) => !g.claimedAt);
  const claimed = state.goals.filter((g) => g.claimedAt);

  const card = (goal: Goal) => {
    const info = metricInfo(goal.metric);
    const current = goalProgress(state, goal, key);
    const percent = goalPercent(current, goal.target);
    const done = Boolean(goal.claimedAt);
    const late = Boolean(goal.deadline && !done && diffDays(goal.deadline, key) > 0);
    return (
      <div key={goal.id} className={`goal-card ${done ? 'claimed' : ''}`}>
        <div className="goal-top">
          <span className="goal-icon">{info.icon}</span>
          <div className="goal-main">
            <div className="goal-title">{goal.title}</div>
            {goal.notes && <div className="task-notes">{goal.notes}</div>}
            <div className="row" style={{ marginTop: 7 }}>
              <span className="tag">{info.label}</span>
              {goal.deadline && (
                <span className={`tag ${late ? 'late' : ''}`}>📅 {prettyDate(goal.deadline)}{late ? ' · vencida' : ''}</span>
              )}
              {done && <span className="tag" style={{ color: 'var(--success)' }}>✅ Cumplida</span>}
            </div>
          </div>
          <div className="goal-rewards">
            <span>+{goal.rewardXp} XP</span>
            <span>+{goal.rewardGold} oro</span>
            {goal.rewardGems > 0 && <span>+{goal.rewardGems} gemas</span>}
          </div>
        </div>
        <Bar value={Math.min(current, goal.target)} max={goal.target}
          color={done ? 'var(--success)' : 'var(--accent-2)'}
          label={`${current} / ${goal.target} ${info.unit}`} right={`${percent}%`} />
        <div className="row goal-actions">
          {done ? (
            <span className="hint">Recompensa reclamada. ¡Buen trabajo!</span>
          ) : (
            <button className="btn primary small" disabled={current < goal.target} onClick={() => claimGoal(goal.id)}>
              <Check size={13} /> Reclamar recompensa
            </button>
          )}
          <button className="btn icon small danger" title="Eliminar meta"
            onClick={() => { if (confirm(`¿Eliminar la meta "${goal.title}"?`)) deleteGoal(goal.id); }}>
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <Panel title="Tus metas" subtitle="Objetivos a medio y largo plazo que se miden solos con tu actividad diaria."
        actions={<button className="btn primary" onClick={() => setOpen(!open)}><Plus size={14} /> Nueva meta</button>}>
        {open && (
          <div className="goal-form">
            <div className="form-grid">
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label>¿Qué quieres conseguir?</label>
                <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ejemplo: entrenar 12 veces este mes" />
              </div>
              <div className="field">
                <label>Se mide con</label>
                <select value={metric} onChange={(e) => changeMetric(e.target.value as GoalMetric)}>
                  {GOAL_METRICS.map((m) => <option key={m.id} value={m.id}>{m.icon} {m.label}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Objetivo ({metricInfo(metric).unit})</label>
                <input type="number" min="1" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
              </div>
              <div className="field">
                <label>Fecha límite (opcional)</label>
                <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
              </div>
              <div className="field" style={{ gridColumn: '1 / -1' }}>
                <label>Notas</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="¿Por qué esta meta te importa?" />
              </div>
            </div>
            <div className="hint" style={{ marginBottom: 10 }}>{metricInfo(metric).hint}</div>
            <div className="goal-form-rewards">
              <div className="field"><label>Recompensa XP</label><input type="number" min="0" value={rewardXp} onChange={(e) => setRewardXp(Number(e.target.value))} /></div>
              <div className="field"><label>Recompensa oro</label><input type="number" min="0" value={rewardGold} onChange={(e) => setRewardGold(Number(e.target.value))} /></div>
              <div className="field"><label>Recompensa gemas</label><input type="number" min="0" value={rewardGems} onChange={(e) => setRewardGems(Number(e.target.value))} /></div>
            </div>
            <div className="row">
              <button className="btn primary" onClick={submit} disabled={!title.trim()}>Crear meta</button>
              <button className="btn" onClick={() => { reset(); setOpen(false); }}>Cancelar</button>
            </div>
          </div>
        )}

        {state.goals.length === 0 ? (
          <Empty icon="🎯" text="Crea tu primera meta: el progreso se calculará automáticamente." />
        ) : (
          <div className="goal-list">
            {active.length > 0 && <div className="goal-section-label"><Target size={13} /> En curso ({active.length})</div>}
            {active.map(card)}
            {claimed.length > 0 && <div className="goal-section-label" style={{ marginTop: 8 }}><Check size={13} /> Cumplidas ({claimed.length})</div>}
            {claimed.slice(0, 10).map(card)}
          </div>
        )}
      </Panel>
    </>
  );
}
