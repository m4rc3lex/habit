import { useState } from 'react';
import { Panel } from './Common';
import { useGame } from '../store/store';
import { RARITY_COLORS, RARITY_LABELS, SETS, SHOP, type ItemKind } from '../game/shop';
import type { Rarity } from '../store/types';
import { playSound } from '../utils/audio';

const CATEGORIES: { id: ItemKind | 'all'; label: string }[] = [
  { id: 'all', label: 'Todo' },
  { id: 'gear', label: 'Equipo' },
  { id: 'egg', label: 'Huevos' },
  { id: 'hatchingPotion', label: 'Incubación' },
  { id: 'food', label: 'Comida' },
  { id: 'consumable', label: 'Consumibles' },
];

export function ShopView() {
  const gold = useGame((s) => s.profile.gold);
  const gems = useGame((s) => s.profile.gems);
  const level = useGame((s) => s.profile.level);
  const cls = useGame((s) => s.profile.class);
  const inventory = useGame((s) => s.inventory);
  const buyItem = useGame((s) => s.buyItem);
  const settings = useGame((s) => s.settings);
  const [category, setCategory] = useState<ItemKind | 'all'>('all');
  const [rarity, setRarity] = useState<Rarity | 'all'>('all');
  const [currency, setCurrency] = useState<'all' | 'gold' | 'gems'>('all');
  const [onlyClass, setOnlyClass] = useState(false);
  const items = SHOP.filter((i) =>
    (category === 'all' || i.kind === category)
    && (rarity === 'all' || i.rarity === rarity)
    && (currency === 'all' || (i.currency || 'gold') === currency)
    && (!onlyClass || !i.class || i.class === cls));

  const owned = (id: string) => {
    const item = SHOP.find((i) => i.id === id)!;
    if (item.kind === 'gear') return inventory.gearOwned.includes(id);
    if (item.kind === 'egg') return inventory.eggs[item.key!] || 0;
    if (item.kind === 'hatchingPotion') return inventory.potions[item.key!] || 0;
    if (item.kind === 'food') return inventory.food[item.key!] || 0;
    return inventory.consumables[item.key!] || 0;
  };

  return (
    <>
      <Panel title="Tienda" subtitle={`Tu oro: ${gold} · Tus gemas: ${gems} · Compra equipo, mascotas, comida y consumibles.`}>
        <div className="tabs" style={{ marginBottom: 10 }}>
          {CATEGORIES.map((c) => (
            <button key={c.id} className={`tab ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}>{c.label}</button>
          ))}
        </div>
        <div className="row" style={{ marginBottom: 10 }}>
          <span className="muted">Rareza:</span>
          <button className={`tab ${rarity === 'all' ? 'active' : ''}`} onClick={() => setRarity('all')}>Todas</button>
          {(Object.keys(RARITY_LABELS) as Rarity[]).map((r) => (
            <button key={r} className={`tab ${rarity === r ? 'active' : ''}`} onClick={() => setRarity(r)}>{RARITY_LABELS[r]}</button>
          ))}
        </div>
        <div className="row" style={{ marginBottom: 16 }}>
          <span className="muted">Moneda:</span>
          <button className={`tab ${currency === 'all' ? 'active' : ''}`} onClick={() => setCurrency('all')}>Todas</button>
          <button className={`tab ${currency === 'gold' ? 'active' : ''}`} onClick={() => setCurrency('gold')}>🪙 Oro</button>
          <button className={`tab ${currency === 'gems' ? 'active' : ''}`} onClick={() => setCurrency('gems')}>💎 Gemas</button>
          <label className="row muted" style={{ fontSize: 11, gap: 5 }}>
            <input type="checkbox" checked={onlyClass} onChange={(e) => setOnlyClass(e.target.checked)} /> Solo mi clase
          </label>
        </div>
        <div className="grid three">
          {items.map((item) => {
            const lockedLevel = level < (item.level || 1);
            const lockedClass = Boolean(item.class && item.class !== cls);
            const count = owned(item.id);
            const itemCurrency = item.currency || 'gold';
            const canAfford = itemCurrency === 'gems' ? gems >= item.price : gold >= item.price;
            return (
              <div key={item.id} className="item-card" style={{ borderColor: RARITY_COLORS[item.rarity] }}>
                <div className="row" style={{ justifyContent: 'space-between' }}>
                  <span className="item-icon">{item.icon}</span>
                  <span className="tag" style={{ color: RARITY_COLORS[item.rarity], border: `1px solid ${RARITY_COLORS[item.rarity]}` }}>{RARITY_LABELS[item.rarity]}</span>
                </div>
                <div className="item-name">{item.name}</div>
                <div className="item-desc">{item.description}</div>
                {(item.level || 1) > 1 && <div className="muted">Nivel {item.level}{item.class ? ` · ${item.class}` : ''}</div>}
                {item.set && <div className="muted">🔗 {SETS.find((s) => s.id === item.set)?.name}</div>}
                <div className="item-meta">
                  <span className="price">{itemCurrency === 'gems' ? '💎' : '🪙'} {item.price}</span>
                  <span className="muted">{item.kind === 'gear' ? (count ? '✔ Tienes' : '') : `Tienes: ${count}`}</span>
                </div>
                <button className="btn primary small" disabled={!canAfford || lockedLevel || lockedClass || (item.kind === 'gear' && Boolean(count))}
                  onClick={() => { buyItem(item.id); playSound('purchase', settings.sound, settings.volume); }}>
                  {lockedLevel ? 'Nivel insuficiente' : lockedClass ? 'Otra clase' : 'Comprar'}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title="Conjuntos" subtitle="Equipa todas las piezas de un conjunto para recibir un bonus adicional.">
        <div className="grid three">
          {SETS.map((set) => {
            const have = set.items.filter((id) => inventory.gearOwned.includes(id)).length;
            const equipped = set.items.filter((id) => Object.values(inventory.equipped).includes(id)).length;
            const complete = equipped === set.items.length;
            return (
              <div key={set.id} className="item-card" style={{ borderColor: complete ? 'var(--success)' : undefined }}>
                <div className="item-name">{set.name}</div>
                <div className="item-desc">{set.items.map((id) => SHOP.find((i) => i.id === id)?.icon).join(' ')}</div>
                <div className="muted">Piezas: {have}/{set.items.length} · Equipadas: {equipped}/{set.items.length}</div>
                <div className="muted">Bonus: +{set.bonus.xp || 0} XP, +{set.bonus.gold || 0} oro, +{set.bonus.hp || 0} HP, +{set.bonus.mana || 0} mana</div>
                <button className={`btn small ${complete ? 'success' : ''}`} disabled={complete}>{complete ? 'Activo' : 'Incompleto'}</button>
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}
