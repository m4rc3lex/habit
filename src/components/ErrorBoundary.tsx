import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

function downloadBackup() {
  try {
    const raw = localStorage.getItem('habit-state-v1');
    if (!raw) return;
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `habit-respaldo-emergencia-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    /* si el almacenamiento no está disponible no se puede descargar */
  }
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Habit ha encontrado un error:', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="crash-screen">
        <div className="crash-card">
          <div className="crash-icon">🛠️</div>
          <h1>Algo ha salido mal</h1>
          <p className="hint">
            La interfaz ha encontrado un error inesperado. Tus datos siguen guardados en este navegador.
            Descarga un respaldo antes de recargar por si acaso.
          </p>
          <pre className="crash-detail">{this.state.error.message}</pre>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn primary" onClick={downloadBackup}>💾 Descargar respaldo</button>
            <button className="btn" onClick={() => window.location.reload()}>🔄 Recargar</button>
          </div>
          <p className="hint" style={{ marginTop: 12 }}>
            Si el problema se repite, importa el respaldo desde Ajustes tras recargar.
          </p>
        </div>
      </div>
    );
  }
}
