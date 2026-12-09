import type { Settings } from '../store/types';

export function notificationsSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function notificationPermission(): NotificationPermission | 'unsupported' {
  if (!notificationsSupported()) return 'unsupported';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!notificationsSupported()) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  try {
    const result = await Notification.requestPermission();
    return result === 'granted';
  } catch {
    return false;
  }
}

export function showNotification(title: string, body: string, tag = 'habit'): void {
  if (!notificationsSupported() || Notification.permission !== 'granted') return;
  try {
    new Notification(title, { body, tag, icon: '/favicon.svg' });
  } catch {
    /* algunos navegadores exigen service worker; se ignora */
  }
}

/** Lanza un recordatorio como máximo una vez al día a la hora configurada. */
export function maybeDailyReminder(settings: Settings, pending: number, challengeTitle: string, key: string): void {
  if (!settings.notify || !notificationsSupported() || Notification.permission !== 'granted') return;
  const now = new Date();
  if (now.getHours() !== settings.notifyHour) return;
  const storageKey = `habit-reminder-${key}`;
  try {
    if (localStorage.getItem(storageKey)) return;
    localStorage.setItem(storageKey, '1');
  } catch {
    return;
  }
  const body = pending > 0
    ? `Te quedan ${pending} diaria(s) por completar. Desafío de hoy: ${challengeTitle}.`
    : `Todo al día. Desafío de hoy: ${challengeTitle}.`;
  showNotification('Habit · Tu día en juego', body, 'habit-daily');
}
