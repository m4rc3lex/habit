import { useGame } from '../store/store';
import { CLASSES } from '../game/constants';
import { itemById } from '../game/shop';
import { EGG_EMOJI, MOUNTS, petName } from '../game/pets';

const SPRITE = [
  '....oooooo......',
  '...ohhhhhho.....',
  '..ohhhhhhhho....',
  '..ohssssssho....',
  '..ohseesseho....',
  '..ohssssssho....',
  '..ohhssshho.....',
  '...oossssoo.....',
  '..oooccccoo.....',
  '..oaccccccao....',
  '..oaccccccao....',
  '..oaccccccao....',
  '..oossssssoo....',
  '..ooppppppoo....',
  '..ooppppppoo....',
  '..oopp..ppoo....',
  '...oo....oo.....',
  '..obb....bboo...',
  '..obb....bboo...',
  '...oo....oo.....',
];

const PALETTE: Record<string, string> = {
  o: '#141025',
  h: '#3d2c22',
  s: '#f2c49a',
  e: '#1a1030',
  p: '#3d356b',
  b: '#241d40',
};

export function Avatar({ size = 8 }: { size?: number }) {
  const profile = useGame((s) => s.profile);
  const inventory = useGame((s) => s.inventory);
  const head = inventory.equipped.head ? itemById(inventory.equipped.head) : null;
  const armor = inventory.equipped.armor ? itemById(inventory.equipped.armor) : null;
  const weapon = inventory.equipped.weapon ? itemById(inventory.equipped.weapon) : null;
  const shield = inventory.equipped.shield ? itemById(inventory.equipped.shield) : null;
  const mount = MOUNTS.find((m) => m.id === inventory.activeMount);
  const pet = inventory.activePet !== null ? inventory.pets[inventory.activePet] : null;
  const classColor = CLASSES[profile.class].color;
  const skin = profile.avatar?.skin || '#f2c49a';
  const hair = profile.avatar?.hair || '#3d2c22';
  const outfit = profile.avatar?.outfit || classColor;

  const colorFor = (ch: string) => {
    if (ch === 'h') return head ? '#d9b63f' : hair;
    if (ch === 's') return skin;
    if (ch === 'c') return outfit;
    if (ch === 'a') return armor ? '#9b7bff' : outfit;
    return PALETTE[ch];
  };

  return (
    <div className="row" style={{ gap: 14, justifyContent: 'center' }}>
      {shield && <span style={{ fontSize: size * 2.2 }}>{shield.icon}</span>}
      <div style={{ position: 'relative', lineHeight: 0 }}>
        {mount && <span className="avatar-mount" style={{ position: 'absolute', left: -size * 1.6, bottom: -size * 0.5 }}>{mount.icon}</span>}
        <svg
          className="avatar-frame"
          width={16 * size}
          height={20 * size}
          viewBox="0 0 16 20"
          role="img"
          aria-label={`Avatar de ${profile.name}`}
        >
          {SPRITE.flatMap((row, y) => row.padEnd(16, '.').split('').map((ch, x) => {
            const fill = colorFor(ch);
            return fill
              ? <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />
              : null;
          }))}
        </svg>
        {pet && <span className="avatar-pet" style={{ position: 'absolute', right: -size * 1.5, bottom: -size * 0.5 }} title={petName(pet.egg, pet.potion)}>{EGG_EMOJI[pet.egg] || '🐾'}</span>}
      </div>
      {weapon && <span style={{ fontSize: size * 2.2 }}>{weapon.icon}</span>}
    </div>
  );
}
