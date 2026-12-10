import { useEffect, useRef, useState } from 'react';
import { Bell, Download, Keyboard } from 'lucide-react';
import { Panel } from './Common';
import { useGame } from '../store/store';
import type { Settings } from '../store/types';
import {
  notificationPermission, notificationsSupported, requestNotificationPermission, showNotification,
} from '../utils/notify';

export function SettingsView() {
  const settings = useGame((s) => s.settings);
  const profile = useGame((s) => s.profile);
  const updateSettings = useGame((s) => s.updateSettings);
  const setProfileName = useGame((s) => s.setProfileName);
  const exportData = useGame((s) => s.exportData);
  const importData = useGame((s) => s.importData);
  const resetAll = useGame((s) => s.resetAll);
  const pushToast = useGame((s) => s.pushToast);
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(profile.name);
  const [permission, setPermission] = useState(notificationPermission());
  const [installEvent, setInstallEvent] = useState<(Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }) | null>(null);
  const [installed, setInstalled] = useState(() => window.matchMedia?.('(display-mode: standalone)')?.matches ?? false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> });
    };
    const onInstalled = () => { setInstalled(true); setInstallEvent(null); };
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const install = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    await installEvent.userChoice;
    setInstallEvent(null);
  };

  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habit-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toggle('lastBackup', Date.now());
    pushToast('💾 Respaldo descargado', 'Guarda ese JSON en un lugar seguro.', 'success');
  };

  const upload = async (file: File) => {
    const text = await file.text();
    const ok = importData(text);
    pushToast(ok ? '✅ Datos importados' : '❌ Archivo no válido', ok ? 'Tu partida ha sido restaurada.' : 'El JSON no parece un respaldo de Habit.', ok ? 'success' : 'damage');
  };

  const toggle = (key: keyof Settings, value: Settings[keyof Settings]) => updateSettings({ [key]: value } as Partial<Settings>);

  return (
    <>
      <Panel title="Guía rápida" subtitle="Todo lo esencial en cinco pasos.">
        <ol className="guide-list">
          <li><strong>Tareas</strong>: completa hábitos, diarias y pendientes para ganar XP, oro y dañar al jefe.</li>
          <li><strong>Personaje y tienda</strong>: sube de nivel, equípate y compra mascotas, consumibles y objetos míticos con oro o gemas.</li>
          <li><strong>Aventura</strong>: cada acción golpea al jefe actual; derrótalos para conseguir títulos y gemas.</li>
          <li><strong>Gimnasio y enfoque</strong>: entrena rutinas y trabaja por bloques para ganar recompensas extra.</li>
          <li><strong>Diario, calendario y estadísticas</strong>: revisa tu progreso y exporta un respaldo de vez en cuando.</li>
        </ol>
      </Panel>

      <Panel title="Perfil" subtitle="Tu nombre aparece en la barra lateral y en el avatar.">
        <div className="field" style={{ maxWidth: 340 }}>
          <label>Nombre del héroe</label>
          <input value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setProfileName(name)} onKeyDown={(e) => { if (e.key === 'Enter') setProfileName(name); }} />
        </div>
      </Panel>

      <Panel title="Apariencia" subtitle="Puedes cambiar de tema cuando quieras; se guarda automáticamente.">
        <div className="grid two">
          <button className={`btn ${settings.theme === 'pixel' ? 'magic' : ''}`} onClick={() => toggle('theme', 'pixel')}>👾 Retro pixel-art</button>
          <button className={`btn ${settings.theme === 'modern' ? 'magic' : ''}`} onClick={() => toggle('theme', 'modern')}>✨ Moderno minimalista</button>
        </div>
        <div className="field" style={{ maxWidth: 260, marginTop: 14 }}>
          <label>Densidad de la interfaz</label>
          <select value={settings.density} onChange={(e) => toggle('density', e.target.value as Settings['density'])}>
            <option value="comfortable">Cómoda</option>
            <option value="compact">Compacta</option>
          </select>
        </div>
      </Panel>

      <Panel title="Sonido y juego" subtitle="Toda la experiencia se ajusta a tus preferencias.">
        <div className="grid two">
          <label className="row" style={{ fontSize: 12 }}><input type="checkbox" checked={settings.sound} onChange={(e) => toggle('sound', e.target.checked)} /> Sonidos</label>
          <label className="row" style={{ fontSize: 12 }}><input type="checkbox" checked={settings.animations} onChange={(e) => toggle('animations', e.target.checked)} /> Animaciones</label>
          <label className="row" style={{ fontSize: 12 }}><input type="checkbox" checked={settings.showFloats} onChange={(e) => toggle('showFloats', e.target.checked)} /> Números flotantes</label>
          <label className="row" style={{ fontSize: 12 }}><input type="checkbox" checked={settings.vacation} onChange={(e) => toggle('vacation', e.target.checked)} /> 🌴 Modo descanso</label>
        </div>
        <div className="hint" style={{ marginTop: 8 }}>
          El modo descanso pausa el daño de las diarias y los ataques del jefe. Úsalo si vas a estar fuera unos días.
        </div>
        <div className="field" style={{ maxWidth: 300, marginTop: 12 }}>
          <label>Volumen ({Math.round(settings.volume * 100)}%)</label>
          <input type="range" min="0" max="1" step="0.05" value={settings.volume} onChange={(e) => toggle('volume', Number(e.target.value))} />
        </div>
        <div className="field" style={{ maxWidth: 300 }}>
          <label>Hora del reinicio diario ({settings.cronHour}:00)</label>
          <input type="range" min="0" max="23" step="1" value={settings.cronHour} onChange={(e) => toggle('cronHour', Number(e.target.value))} />
          <span className="hint">Las diarias se evalúan y se cobra el daño a esta hora.</span>
        </div>
      </Panel>

      <Panel title="Aplicación instalable" subtitle="Habit funciona como app de escritorio o móvil, incluso sin conexión, gracias a su service worker.">
        <div className="row">
          <button className="btn primary" disabled={!installEvent || installed} onClick={() => void install()}>
            <Download size={14} /> {installed ? 'Ya instalada' : installEvent ? 'Instalar Habit' : 'Instalación no disponible'}
          </button>
          <span className="hint">
            {installed
              ? 'Estás usando la app instalada.'
              : installEvent
                ? 'El navegador permite instalarla ahora mismo.'
                : 'Usa el menú del navegador → «Instalar aplicación» si no aparece el botón.'}
          </span>
        </div>
        <div className="hint" style={{ marginTop: 10 }}>
          Al abrirla desde el icono se oculta la barra del navegador y tus datos siguen guardándose en este dispositivo.
        </div>
      </Panel>

      <Panel title="Recordatorios" subtitle="Avisos del navegador para no perder tu racha. Solo funcionan con la app abierta y el permiso concedido.">
        <div className="grid two">
          <label className="row" style={{ fontSize: 12 }}>
            <input type="checkbox" checked={settings.notify} disabled={!notificationsSupported()}
              onChange={async (e) => {
                const checked = e.target.checked;
                if (checked) {
                  const granted = await requestNotificationPermission();
                  setPermission(notificationPermission());
                  if (!granted) {
                    pushToast('Permiso denegado', 'Actívalo en los ajustes del navegador para recibir avisos.', 'damage');
                    return;
                  }
                }
                toggle('notify', checked);
              }} />
            <Bell size={14} /> Recordatorio diario
          </label>
          <div className="field" style={{ maxWidth: 300 }}>
            <label>Hora del aviso ({settings.notifyHour}:00)</label>
            <input type="range" min="0" max="23" step="1" value={settings.notifyHour} onChange={(e) => toggle('notifyHour', Number(e.target.value))} />
          </div>
        </div>
        <div className="row" style={{ marginTop: 12 }}>
          <button className="btn small" disabled={!notificationsSupported() || permission !== 'granted'}
            onClick={() => showNotification('Habit · Prueba', 'Si ves este mensaje, los recordatorios funcionan.', 'habit-test')}>
            Probar notificación
          </button>
          <span className="hint">
            {!notificationsSupported() ? 'Tu navegador no admite notificaciones.' : permission === 'granted' ? 'Permiso concedido.' : permission === 'denied' ? 'Permiso bloqueado en el navegador.' : 'Aún no has concedido permiso.'}
          </span>
        </div>
      </Panel>

      <Panel title="Atajos de teclado" subtitle="Navega sin soltar el teclado.">
        <div className="shortcut-grid">
          {[
            ['Alt + 1', 'Tareas'], ['Alt + 2', 'Personaje'], ['Alt + 3', 'Aventura'], ['Alt + 4', 'Enfoque'],
            ['Alt + 5', 'Calendario'], ['Alt + 6', 'Tienda'], ['Alt + 7', 'Mascotas'], ['Alt + 8', 'Gimnasio'],
            ['Alt + 9', 'Estadísticas'], ['Alt + 0', 'Ajustes'], ['Alt + D', 'Diario'], ['Alt + N', 'Añadir rápido'],
          ].map(([keys, action]) => (
            <div key={keys} className="shortcut-row"><kbd>{keys}</kbd><span>{action}</span></div>
          ))}
        </div>
        <div className="hint" style={{ marginTop: 10 }}><Keyboard size={12} /> Los atajos se ignoran mientras escribes en un campo de texto.</div>
      </Panel>

      <Panel title="Datos y respaldos" subtitle="Todo se guarda en el navegador. Exporta un JSON para no perder tu progreso.">
        <div className="row">
          <button className="btn primary" onClick={download}>💾 Exportar JSON</button>
          <button className="btn" onClick={() => fileRef.current?.click()}>📂 Importar JSON</button>
          <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: 'none' }}
            onChange={(e) => { const f = e.target.files?.[0]; if (f) void upload(f); e.target.value = ''; }} />
          <button className="btn danger" onClick={() => {
            if (confirm('¿Reiniciar toda la partida? Se borrarán tareas, personaje e historial.')) {
              if (confirm('Última confirmación: esta acción no se puede deshacer.')) resetAll();
            }
          }}>🗑️ Reiniciar partida</button>
        </div>
        <div className="hint" style={{ marginTop: 12 }}>
          Los datos viven en <code>localStorage</code> con la clave <code>habit-state-v1</code>. Si borras los datos del navegador, usa tu respaldo JSON para restaurarlos.
        </div>
        <div className="hint" style={{ marginTop: 8 }}>
          {settings.lastBackup
            ? `Último respaldo: hace ${Math.max(0, Math.floor((Date.now() - settings.lastBackup) / 86400000))} día(s).`
            : 'Todavía no has descargado ningún respaldo.'}
          {(!settings.lastBackup || Date.now() - settings.lastBackup > 30 * 86400000) && (
            <span style={{ color: 'var(--gold)' }}> Se recomienda exportar uno cada mes.</span>
          )}
        </div>
      </Panel>
    </>
  );
}
