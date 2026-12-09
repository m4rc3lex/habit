import { Bomb, Heart, Shield, Swords } from 'lucide-react';
import { Bar, Panel } from './Common';
import { useGame } from '../store/store';
import { BOSSES, bossProgressPct } from '../game/bosses';
import { prettyDate } from '../utils/date';
import { playSound } from '../utils/audio';

export function AdventureView() {
  const boss = useGame((s) => s.boss);
  const profile = useGame((s) => s.profile);
  const consumables = useGame((s) => s.inventory.consumables);
  const settings = useGame((s) => s.settings);
  const useConsumable = useGame((s) => s.useConsumable);
  const active = boss.active;
  const bombs = consumables.bossBomb || 0;
  const pct = bossProgressPct(active);
  const defeated = new Set(boss.defeated);
  const eternal = boss.defeated.filter((id) => id.startsWith('boss_eternal')).length;

  return (
    <>
      <Panel title="Jefe actual" subtitle="Completar tareas, hábitos, pendientes, habilidades y sesiones de gimnasio inflige daño igual al XP obtenido.">
        {active ? (
          <div className="boss-stage">
            <div className="boss-avatar">{active.icon}</div>
            <div className="boss-info">
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <div>
                  <h2 style={{ fontSize: 20 }}>{active.name}</h2>
                  <div className="muted">Jefe de nivel {active.tier} · apareció el {prettyDate(active.startedAt)}</div>
                </div>
                <span className="tag" style={{ color: 'var(--danger)' }}>👹 Nivel {active.tier}</span>
              </div>
              <p className="hint" style={{ margin: '10px 0' }}>{active.description}</p>
              <Bar value={active.hp} max={active.maxHp} color="var(--danger)" label="❤️ Vida del jefe" right={`${active.hp}/${active.maxHp} · ${pct}%`} />
              <div className="stat-grid" style={{ marginTop: 14 }}>
                <div className="stat-box"><div className="stat-box-label">Ataque diario</div><div className="stat-box-value">⚔️ {active.attack}</div></div>
                <div className="stat-box"><div className="stat-box-label">Recompensa</div><div className="stat-box-value">🪙 {active.rewardGold}</div></div>
                <div className="stat-box"><div className="stat-box-label">Experiencia</div><div className="stat-box-value">⭐ {active.rewardXp}</div></div>
                <div className="stat-box"><div className="stat-box-label">Gemas</div><div className="stat-box-value">💎 {active.rewardGems}</div></div>
              </div>
              <div className="row" style={{ marginTop: 14 }}>
                <button className="btn danger small" disabled={bombs < 1}
                  onClick={() => { useConsumable('bossBomb'); playSound('damage', settings.sound, settings.volume); }}>
                  <Bomb size={14} /> Bomba de jefe ({bombs})
                </button>
                <span className="muted">Daño total infligido: {boss.totalDamage.toLocaleString('es-ES')}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="hint">No hay ningún jefe activo. Completa tareas para invocar al siguiente.</div>
        )}
      </Panel>

      <div className="grid three">
        <Panel title="Tu héroe" subtitle="El jefe contraataca cada amanecer.">
          <Bar value={profile.hp} max={profile.maxHp} color="var(--danger)" label="❤️ Vida" />
          <div style={{ marginTop: 10 }}><Bar value={profile.shield} max={Math.max(1, profile.shield, 50)} color="var(--mana)" label="🛡️ Escudo" right={`${profile.shield}`} /></div>
          <div className="hint" style={{ marginTop: 10 }}>Si tu vida llega a 0, pierdes parte del XP y el combo. Mantén tus diarias al día y usa pociones.</div>
        </Panel>
        <Panel title="Cómo luchar" subtitle="No hay botón de ataque: tu constancia es el arma.">
          <ul className="tip-list">
            <li><Swords size={14} /> Cada tarea completada hace daño según su XP.</li>
            <li><Heart size={14} /> Las habilidades también golpean al jefe.</li>
            <li><Shield size={14} /> El escudo absorbe el ataque diario del jefe.</li>
            <li><Bomb size={14} /> Las bombas de jefe hacen 250 de daño instantáneo.</li>
          </ul>
        </Panel>
        <Panel title="Progreso" subtitle="Jefes derrotados y daño acumulado.">
          <div className="stat-grid">
            <div className="stat-box"><div className="stat-box-label">Derrotados</div><div className="stat-box-value">{boss.defeated.length}</div></div>
            <div className="stat-box"><div className="stat-box-label">Eternos</div><div className="stat-box-value">🌀 {eternal}</div></div>
            <div className="stat-box"><div className="stat-box-label">Daño total</div><div className="stat-box-value">{boss.totalDamage.toLocaleString('es-ES')}</div></div>
            <div className="stat-box"><div className="stat-box-label">Siguiente</div><div className="stat-box-value">{active?.name || '—'}</div></div>
          </div>
        </Panel>
      </div>

      <Panel title="Bestiario" subtitle="Los jefes derrotados quedan registrados en tu leyenda. Tras el último aparece el modo eterno.">
        <div className="grid three">
          {BOSSES.map((b) => {
            const done = defeated.has(b.id);
            return (
              <div key={b.id} className="item-card" style={{ opacity: done ? 1 : 0.55, borderColor: done ? 'var(--gold)' : undefined }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <div className="item-icon">{done ? b.icon : '❓'}</div>
                  <span className="tag">{done ? '✔ Derrotado' : `Nivel ${b.tier}`}</span>
                </div>
                <div className="item-name">{done ? b.name : 'Jefe desconocido'}</div>
                <div className="item-desc">{done ? b.description : 'Sigue avanzando para revelar su identidad.'}</div>
                <div className="muted">❤️ {b.hp} HP · ⚔️ {b.attack} · 🪙 {b.rewardGold} · 💎 {b.rewardGems}</div>
              </div>
            );
          })}
        </div>
        {eternal > 0 && (
          <div className="hint" style={{ marginTop: 12 }}>
            Has derrotado {eternal} jefe(s) eterno(s). El vacío sigue generando enemigos cada vez más fuertes.
          </div>
        )}
      </Panel>

      <Panel title="Registro de combate" subtitle="Últimos golpes y ataques recibidos.">
        {boss.log.length === 0 ? <div className="hint">Todavía no has golpeado a ningún jefe.</div> : (
          <div className="log-list">
            {[...boss.log].reverse().slice(0, 40).map((l) => (
              <div key={l.id} className="log-row">
                <span className="log-date">{prettyDate(l.date)}</span>
                <span className="log-text">{l.text}</span>
                <span className="price">−{l.amount}</span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </>
  );
}
