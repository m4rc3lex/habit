import { useState } from 'react';
import { Panel } from './Common';
import { useGame } from '../store/store';
import { SHOP, type ItemKind } from '../game/shop';
import { playSound } from '../utils/audio';

const CATEGORIES: { id: ItemKind | 'all'; label: string }[] = [
  { id: 'all', label: 'Todo' },
  { id: 'gear', label: 'Equipo' },
  { id: 'egg', label: 'Huevos' },
  { id: 'hatchingPotion', label: 'Pociones de incubación' },
  { id: 'food', label: 'Comida' },
  { id: 'consumable', label: 'Consumibles' },
];

export function ShopView() {
  const gold = useGame((s) => s.profile.gold);
  const level = useGame((s) => s.profile.level);
  const cls = useGame((s) => s.profile.class);
  const inventory = useGame((s) => s.inventory);
  const buyItem = useGame((s) => s.buyItem);
  const settings = useGame((s) => s.settings);
  const [category, setCategory] = useState<ItemKind | 'all'>('all');
  const items = SHOP.filter((i) => category === 'all' || i.kind === category);

  const owned = (id: string) => {
    const item = SHOP.find((i) => i.id === id)!;
    if (item.kind === 'gear') return inventory.gearOwned.includes(id);
    if (item.kind === 'egg') return inventory.eggs[item.key!] || 0;
    if (item.kind === 'hatchingPotion') return inventory.potions[item.key!] || 0;
    if (item.kind === 'food') return inventory.food[item.key!] || 0;
    if (item.key === 'health') return inventory.healthPotions;
    return inventory.manaPotions;
  };

  return (
    <Panel title="Tienda" subtitle={`Tu oro: ${gold} · Todo se compra con el oro ganado al completar tareas.`}>
      <div className="tabs" style={{ marginBottom: 16 }}>
        {CATEGORIES.map((c) => (
          <button key={c.id} className={`tab ${category === c.id ? 'active' : ''}`} onClick={() => setCategory(c.id)}>{c.label}</button>
        ))}
      </div>
      <div className="grid three">
        {items.map((item) => {
          const lockedLevel = level < (item.level || 1);
          const lockedClass = Boolean(item.class && item.class !== cls);
          const count = owned(item.id);
          return (
            <div key={item.id} className="item-card">
              <div className="item-icon">{item.icon}</div>
              <div className="item-name">{item.name}</div>
              <div className="item-desc">{item.description}</div>
              {(item.level || 1) > 1 && <div className="muted">Nivel {item.level}{item.class ? ` · ${item.class}` : ''}</div>}
              <div className="item-meta">
                <span className="price">🪙 {item.price}</span>
                <span className="muted">{item.kind === 'gear' ? (count ? 'Tienes' : '') : `Tienes: ${count}`}</span>
              </div>
              <button className="btn primary small" disabled={gold < item.price || lockedLevel || lockedClass || (item.kind === 'gear' && Boolean(count))}
                onClick={() => { buyItem(item.id); playSound('purchase', settings.sound, settings.volume); }}>
                {lockedLevel ? 'Nivel insuficiente' : lockedClass ? 'Otra clase' : 'Comprar'}
              </button>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
