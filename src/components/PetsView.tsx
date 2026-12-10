import { useState } from 'react';
import { Panel } from './Common';
import { useGame } from '../store/store';
import { SHOP } from '../game/shop';
import { EGG_NAMES, FOOD_NAMES, FOOD_VALUE, MOUNTS, POTION_COLORS, POTION_NAMES, petName } from '../game/pets';
import { playSound } from '../utils/audio';

const eggs = SHOP.filter((i) => i.kind === 'egg');
const potions = SHOP.filter((i) => i.kind === 'hatchingPotion');
const foods = SHOP.filter((i) => i.kind === 'food');

export function PetsView() {
  const inventory = useGame((s) => s.inventory);
  const settings = useGame((s) => s.settings);
  const hatch = useGame((s) => s.hatch);
  const feedPet = useGame((s) => s.feedPet);
  const selectPet = useGame((s) => s.selectPet);
  const selectMount = useGame((s) => s.selectMount);
  const [egg, setEgg] = useState(eggs[0].key!);
  const [potion, setPotion] = useState(potions[0].key!);
  const sfx = (type: Parameters<typeof playSound>[0]) => playSound(type, settings.sound, settings.volume);

  return (
    <>
      <Panel title="Incubadora" subtitle="Compra huevos y pociones en la tienda, y combínalos para obtener una mascota.">
        <div className="grid two">
          <div className="field">
            <label>Huevo</label>
            <select value={egg} onChange={(e) => setEgg(e.target.value)}>
              {eggs.map((i) => <option key={i.id} value={i.key} disabled={!inventory.eggs[i.key!]}>{EGG_NAMES[i.key!]} ({inventory.eggs[i.key!] || 0})</option>)}
            </select>
          </div>
          <div className="field">
            <label>Poción</label>
            <select value={potion} onChange={(e) => setPotion(e.target.value)}>
              {potions.map((i) => <option key={i.id} value={i.key} disabled={!inventory.potions[i.key!]}>{POTION_NAMES[i.key!] || 'Base'} ({inventory.potions[i.key!] || 0})</option>)}
            </select>
          </div>
        </div>
        <button className="btn primary" disabled={!inventory.eggs[egg] || !inventory.potions[potion]}
          onClick={() => { hatch(egg, potion); sfx('hatch'); }}>🥚 Incubar</button>
      </Panel>

      <Panel title="Mis mascotas" subtitle="Alimenta a tu mascota hasta 10 para desbloquear su montura. La mascota activa otorga +5 XP por acción.">
        <div className="hint" style={{ marginBottom: 10 }}>
          {inventory.activePet !== null && inventory.pets[inventory.activePet]
            ? `Compañera activa: ${petName(inventory.pets[inventory.activePet].egg, inventory.pets[inventory.activePet].potion)} · +5 XP por acción.`
            : 'Ninguna mascota te acompaña ahora mismo.'}
        </div>
        {inventory.pets.length === 0 ? <div className="hint">Aún no tienes mascotas.</div> : (
          <div className="grid three">
            {inventory.pets.map((pet, index) => (
              <div key={`${pet.egg}-${pet.potion}`} className="pet-card">
                <div className="row">
                  <span style={{ width: 12, height: 12, borderRadius: 3, background: POTION_COLORS[pet.potion] }} />
                  <strong style={{ fontSize: 12 }}>{petName(pet.egg, pet.potion)}</strong>
                </div>
                <div className="bar"><div className="bar-fill" style={{ width: `${pet.fed * 10}%`, background: 'var(--success)' }} /></div>
                <div className="muted">Alimentación: {pet.fed}/10</div>
                <div className="row">
                  <button className={`btn small ${inventory.activePet === index ? 'success' : ''}`} onClick={() => selectPet(inventory.activePet === index ? null : index)}>
                    {inventory.activePet === index ? 'Siguiéndote' : 'Seguirme'}
                  </button>
                </div>
                <div className="row">
                  {foods.map((f) => (
                    <button key={f.id} className="btn small" disabled={!inventory.food[f.key!] || pet.fed >= 10}
                      title={`${FOOD_NAMES[f.key!]} · +${FOOD_VALUE[f.key!]}`}
                      onClick={() => { feedPet(index, f.key!); sfx('complete'); }}>
                      {f.icon} {inventory.food[f.key!] || 0}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </Panel>

      <Panel title="Monturas" subtitle="Se desbloquean al alimentar completamente una mascota de esa especie. La montura activa otorga +5 oro por acción.">
        <div className="grid three">
          {MOUNTS.map((m) => {
            const unlocked = inventory.mounts.includes(m.id);
            return (
              <div key={m.id} className="item-card">
                <div className="item-icon">{m.icon}</div>
                <div className="item-name">{m.name}</div>
                <div className="item-desc">{unlocked ? 'Desbloqueada' : 'Alimenta una mascota de esta especie hasta 10.'}</div>
                <button className={`btn small ${inventory.activeMount === m.id ? 'success' : ''}`} disabled={!unlocked}
                  onClick={() => selectMount(inventory.activeMount === m.id ? null : m.id)}>
                  {inventory.activeMount === m.id ? 'Montada' : 'Montar'}
                </button>
              </div>
            );
          })}
        </div>
      </Panel>
    </>
  );
}
