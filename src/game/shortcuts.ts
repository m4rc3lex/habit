export interface ShortcutInfo {
  keys: string;
  action: string;
}

export const SHORTCUTS: ShortcutInfo[] = [
  { keys: 'Alt + 1', action: 'Tareas' },
  { keys: 'Alt + 2', action: 'Personaje' },
  { keys: 'Alt + 3', action: 'Aventura' },
  { keys: 'Alt + 4', action: 'Enfoque' },
  { keys: 'Alt + 5', action: 'Calendario' },
  { keys: 'Alt + 6', action: 'Tienda' },
  { keys: 'Alt + 7', action: 'Mascotas' },
  { keys: 'Alt + 8', action: 'Gimnasio' },
  { keys: 'Alt + 9', action: 'Estadísticas' },
  { keys: 'Alt + 0', action: 'Ajustes' },
  { keys: 'Alt + D', action: 'Diario' },
  { keys: 'Alt + G', action: 'Metas' },
  { keys: 'Alt + N', action: 'Añadir rápido' },
  { keys: '?', action: 'Ayuda y atajos' },
  { keys: 'Esc', action: 'Cerrar ventanas' },
];
