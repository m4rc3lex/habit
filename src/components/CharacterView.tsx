import { Avatar } from './Avatar';
import { Bar, Panel } from './Common';
import { useGame, gearBonuses } from '../store/store';
import { CLASSES, DIFFICULTY, levelProgress, xpToNext } from '../game/constants';
import { skillsFor } from '../game/skills';
import { itemById, SHOP, SLOT_LABELS } from '../game/shop';
import { TITLES, titleById, unlockedTitles } from '../game/titles';
import type { ClassId, GearSlot } from '../store/types';
import { playSound } from '../utils/audio';

const SLOTS: GearSlot[] = ['head', 'armor', 'shield', 'weapon'];

export function CharacterView() {
  const profile = useGame((s) => s.profile);
  const inventory = useGame((s) => s.inventory);
  const settings = useGame((s) => s.settings);
  const setClass = useGame((s) => s.setClass);
  const setTitle = useGame((s) => s.setTitle);
  const setAvatar = useGame((s) => s.setAvatar);
  const useSkill = useGame((s) => s.useSkill);
  const useConsumable = useGame((s) => s.useConsumable);
  const equipGear = useGame((s) => s.equipGear);
  const bonuses = gearBonuses(inventory);
  const skills = skillsFor(profile.class);
  const snapshot = useGame.getState();
  const unlocked = unlockedTitles(snapshot);
  const currentTitle = titleById(profile.title);
  const sfx = () => playSound('purchase', settings.sound, settings.volume);

  return (
    <>
      <div className="grid two">
        <Panel title={`${profile.name} · Nivel ${profile.level}`} subtitle={CLASSES[profile.class].tagline}>
          <div className="avatar-stage"><Avatar size={8} /></div>
          <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Bar value={profile.hp} max={profile.maxHp} color="var(--danger)" label="❤️ Vida" />
            <Bar value={profile.mana} max={profile.maxMana} color="var(--mana)" label="💧 Mana" />
            <Bar value={profile.xp} max={xpToNext(profile.level)} color="var(--accent-2)" label="⭐ Experiencia" right={`${levelProgress(profile.level, profile.xp)}%`} />
          </div>
          <div className="stat-grid" style={{ marginTop: 16 }}>
            <div className="stat-box"><div className="stat-box-label">Oro</div><div className="stat-box-value" style={{ color: 'var(--gold)' }}>{profile.gold}</div></div>
            <div className="stat-box"><div className="stat-box-label">Gemas</div><div className="stat-box-value">💎 {profile.gems}</div></div>
            <div className="stat-box"><div className="stat-box-label">Combo</div><div className="stat-box-value">⚡ {profile.combo}</div></div>
            <div className="stat-box"><div className="stat-box-label">Escudo</div><div className="stat-box-value">🛡️ {profile.shield}</div></div>
            <div className="stat-box"><div className="stat-box-label">Racha perfecta</div><div className="stat-box-value">🔥 {profile.perfectStreak}</div></div>
            <div className="stat-box"><div className="stat-box-label">Mejor racha</div><div className="stat-box-value">🏆 {profile.bestPerfectStreak}</div></div>
          </div>
        </Panel>

        <Panel title="Clase" subtitle="Cambiar de clase conserva tu progreso y desbloquea otras habilidades.">
          <div className="grid two" style={{ gap: 8 }}>
            {(Object.keys(CLASSES) as ClassId[]).map((id) => (
              <button key={id} className={`btn ${profile.class === id ? 'magic' : ''}`} onClick={() => setClass(id)}>
                <span>{CLASSES[id].emoji}</span><span>{CLASSES[id].name}</span>
              </button>
            ))}
          </div>
          <div className="hint" style={{ marginTop: 12 }}>
            Bonos activos: +{bonuses.xp || 0} XP · +{bonuses.gold || 0} oro · +{bonuses.hp || 0} HP · +{bonuses.mana || 0} mana (equipo, mascota y montura)
          </div>
          <div className="hint" style={{ marginTop: 12 }}>
            Dificultades: {(Object.keys(DIFFICULTY) as (keyof typeof DIFFICULTY)[]).map((d) => `${DIFFICULTY[d].label} ${DIFFICULTY[d].xp} XP`).join(' · ')}
          </div>
          <h3 style={{ marginTop: 16, marginBottom: 8, color: 'var(--muted)' }}>Título</h3>
          <div className="field" style={{ maxWidth: 320 }}>
            <select value={profile.title || ''} onChange={(e) => setTitle(e.target.value || null)}>
              {unlocked.map((t) => <option key={t.id} value={t.id}>{t.icon} {t.name}</option>)}
            </select>
            <span className="hint">{currentTitle?.description || 'Elige un título ganado con tus hazañas.'}</span>
          </div>
          <h3 style={{ marginTop: 16, marginBottom: 8, color: 'var(--muted)' }}>Consumibles</h3>
          <div className="grid three" style={{ gap: 8 }}>
            {SHOP.filter((i) => i.kind === 'consumable').map((item) => {
              const count = inventory.consumables[item.key!] || 0;
              const disabled = count < 1
                || (item.key === 'health' && profile.hp >= profile.maxHp)
                || (item.key === 'mana' && profile.mana >= profile.maxMana)
                || (item.key === 'revive' && profile.hp >= profile.maxHp);
              return (
                <button key={item.id} className="btn small" disabled={disabled}
                  title={item.description} onClick={() => { useConsumable(item.key!); sfx(); }}>
                  {item.icon} {item.name} ({count})
                </button>
              );
            })}
          </div>
        </Panel>
      </div>

      <Panel title="Apariencia del avatar" subtitle="Personaliza los colores de tu héroe. Se guardan automáticamente.">
        <div className="grid three">
          <div className="field">
            <label>Color de piel</label>
            <input type="color" value={profile.avatar?.skin || '#f2c49a'} onChange={(e) => setAvatar({ skin: e.target.value })} />
          </div>
          <div className="field">
            <label>Color de pelo</label>
            <input type="color" value={profile.avatar?.hair || '#3d2c22'} onChange={(e) => setAvatar({ hair: e.target.value })} />
          </div>
          <div className="field">
            <label>Color de ropa</label>
            <input type="color" value={profile.avatar?.outfit || CLASSES[profile.class].color} onChange={(e) => setAvatar({ outfit: e.target.value })} />
          </div>
        </div>
        <div className="row" style={{ marginTop: 10 }}>
          <button className="btn small" onClick={() => setAvatar({ skin: '#f2c49a', hair: '#3d2c22', outfit: null })}>Restablecer</button>
          <span className="hint">El color de ropa solo se ve cuando no llevas armadura equipada.</span>
        </div>
      </Panel>

      <Panel title="Títulos" subtitle={`Has desbloqueado ${unlocked.length} de ${TITLES.length}. Cada hazaña deja huella en tu leyenda.`}>
        <div className="grid three" style={{ gap: 8 }}>
          {TITLES.map((t) => {
            const has = unlocked.some((u) => u.id === t.id);
            const active = profile.title === t.id;
            return (
              <div key={t.id} className="item-card" style={{ opacity: has ? 1 : 0.45, borderColor: active ? 'var(--gold)' : undefined }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <div className="item-icon">{has ? t.icon : '🔒'}</div>
                  <span className="tag">{active ? 'Equipado' : has ? 'Disponible' : 'Bloqueado'}</span>
                </div>
                <div className="item-name">{t.name}</div>
                <div className="item-desc">{t.description}</div>
                <button className={`btn small ${active ? 'success' : ''}`} disabled={!has || active}
                  onClick={() => { setTitle(t.id); sfx(); }}>{active ? 'En uso' : 'Equipar'}</button>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title={`Habilidades de ${CLASSES[profile.class].name}`} subtitle="Cada habilidad consume mana. La mana se recupera con tareas y al amanecer.">
        <div className="grid three">
          {skills.map((skill) => (
            <div key={skill.id} className="skill-card">
              <div className="row"><span style={{ fontSize: 22 }}>{skill.icon}</span><strong style={{ fontSize: 12 }}>{skill.name}</strong></div>
              <div className="item-desc">{skill.description}</div>
              <div className="item-meta">
                <span className="price">💧 {skill.mana} mana</span>
                <button className="btn magic small" disabled={profile.mana < skill.mana}
                  onClick={() => { useSkill(skill.id); playSound('achievement', settings.sound, settings.volume); }}>Usar</button>
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Equipo" subtitle="El equipo se compra en la tienda y mejora tus atributos.">
        <div className="equip-grid">
          {SLOTS.map((slot) => {
            const item = inventory.equipped[slot] ? itemById(inventory.equipped[slot]!) : null;
            return (
              <div key={slot} className="equip-slot">
                <div className="equip-slot-label">{SLOT_LABELS[slot]}</div>
                <div className="equip-slot-value">{item ? `${item.icon} ${item.name}` : 'Vacío'}</div>
                {item && <button className="btn small" onClick={() => equipGear(slot, null)}>Retirar</button>}
              </div>
            );
          })}
        </div>
        <h3 style={{ marginTop: 18, marginBottom: 10, color: 'var(--muted)' }}>Tu armario</h3>
        {inventory.gearOwned.length === 0 ? <div className="hint">Aún no tienes equipo. Visita la tienda.</div> : (
          <div className="grid three">
            {inventory.gearOwned.map((id) => {
              const item = itemById(id)!;
              const equipped = inventory.equipped[item.slot!] === id;
              return (
                <div key={id} className="item-card">
                  <div className="item-icon">{item.icon}</div>
                  <div className="item-name">{item.name}</div>
                  <div className="item-desc">{item.description}</div>
                  <button className={`btn small ${equipped ? 'success' : ''}`} onClick={() => equipGear(item.slot!, equipped ? null : id)}>
                    {equipped ? 'Equipado' : 'Equipar'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </Panel>
    </>
  );
}
