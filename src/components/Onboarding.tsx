import { useState } from 'react';
import { useGame } from '../store/store';

const STEPS = [
  {
    icon: '👋',
    title: 'Bienvenido a Habit',
    body: 'Convierte tus rutinas en una aventura. Cada tarea completada te da experiencia, oro y un golpe al jefe de turno.',
    bullets: ['Sin cuentas ni servidores: tus datos viven en este navegador.', 'Dos temas oscuros y una interfaz totalmente en español.'],
  },
  {
    icon: '✅',
    title: 'Tus tareas',
    body: 'Organiza tu día en hábitos, diarias, pendientes y recompensas. Añade etiquetas, fechas límite y listas de pasos.',
    bullets: ['La barra de añadido rápido crea tareas al instante.', 'Pulsa Alt + N desde cualquier pantalla para escribir una tarea nueva.'],
  },
  {
    icon: '⚔️',
    title: 'Crece y combate',
    body: 'Sube de nivel, equípate en la tienda, incuba mascotas y entrena en el gimnasio. Cada acción debilita a los jefes.',
    bullets: ['Usa habilidades de clase y consumibles cuando los necesites.', 'El enfoque Pomodoro convierte minutos de trabajo en recompensas.'],
  },
  {
    icon: '🎯',
    title: 'Tu progreso',
    body: 'Registra tu ánimo en el diario, define metas a largo plazo y revisa el calendario y las estadísticas.',
    bullets: ['Exporta un respaldo JSON desde Ajustes para no perder nada.', 'Pulsa ? en cualquier momento para ver todos los atajos.'],
  },
];

export function Onboarding() {
  const onboarded = useGame((s) => s.settings.onboarded);
  const updateSettings = useGame((s) => s.updateSettings);
  const [step, setStep] = useState(0);

  if (onboarded) return null;
  const current = STEPS[step];
  const last = step === STEPS.length - 1;

  const finish = () => updateSettings({ onboarded: true });

  return (
    <div className="modal-backdrop onboarding" role="dialog" aria-modal="true" aria-label="Bienvenida a Habit">
      <div className="modal-card onboarding-card">
        <div className="onboarding-dots" aria-hidden="true">
          {STEPS.map((s, i) => <i key={s.title} className={i <= step ? 'on' : ''} />)}
        </div>
        <div className="onboarding-icon">{current.icon}</div>
        <h2>{current.title}</h2>
        <p className="onboarding-body">{current.body}</p>
        <ul className="onboarding-list">
          {current.bullets.map((b) => <li key={b}>{b}</li>)}
        </ul>
        <div className="row" style={{ marginTop: 18 }}>
          <button className="btn" onClick={finish}>Saltar</button>
          <div style={{ flex: 1 }} />
          {step > 0 && <button className="btn" onClick={() => setStep(step - 1)}>Atrás</button>}
          <button className="btn primary" onClick={() => (last ? finish() : setStep(step + 1))}>
            {last ? '¡Empezar!' : 'Siguiente'}
          </button>
        </div>
      </div>
    </div>
  );
}
