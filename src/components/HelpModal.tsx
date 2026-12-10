import { X } from 'lucide-react';
import { SHORTCUTS } from '../game/shortcuts';

export function HelpModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Ayuda y atajos" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Ayuda y atajos</h2>
          <button className="btn icon" onClick={onClose} aria-label="Cerrar ayuda"><X size={15} /></button>
        </div>
        <p className="hint" style={{ marginTop: 0 }}>
          Todo se guarda en tu navegador. Nada sale de este dispositivo.
        </p>
        <div className="shortcut-grid">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="shortcut-row"><kbd>{s.keys}</kbd><span>{s.action}</span></div>
          ))}
        </div>
        <div className="help-tips">
          <div>💡 Completa tareas para ganar XP, oro y dañar al jefe actual.</div>
          <div>💾 Exporta un respaldo desde <strong>Ajustes → Datos y respaldos</strong> de vez en cuando.</div>
          <div>📖 La guía rápida de Ajustes resume el flujo completo en cinco pasos.</div>
        </div>
      </div>
    </div>
  );
}
