import type { TeaLogRecord } from '../types/tea';

export function getLocalDateString(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getLocalTimeString(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function formatLongDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-ZA', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return dateStr;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
  });
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function formatCupCount(cups: number): string {
  return Number.isInteger(cups) ? String(cups) : cups.toFixed(1);
}

/**
 * Only logs with status === 'consumed' contribute to consumption statistics.
 */
export function getConsumedLogs(logs: TeaLogRecord[]): TeaLogRecord[] {
  return logs.filter((log) => log.status === 'consumed');
}

export function sumCups(logs: TeaLogRecord[]): number {
  const total = logs.reduce((acc, log) => acc + (Number(log.cups) || 0), 0);
  return Math.round(total * 10) / 10;
}

export function getDailySeries(
  consumedLogs: TeaLogRecord[],
  daysCount: number
): { date: string; label: string; cups: number }[] {
  const today = new Date();
  const map = new Map<string, number>();

  for (const log of consumedLogs) {
    map.set(log.date, (map.get(log.date) || 0) + (Number(log.cups) || 0));
  }

  const series: { date: string; label: string; cups: number }[] = [];
  for (let i = daysCount - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = getLocalDateString(d);
    const label =
      daysCount <= 7
        ? d.toLocaleDateString('en-ZA', { weekday: 'short' })
        : d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short' });
    series.push({
      date: key,
      label,
      cups: Math.round((map.get(key) || 0) * 10) / 10,
    });
  }
  return series;
}

export function getTopTeas(
  consumedLogs: TeaLogRecord[]
): { teaId: string; teaName: string; cups: number; sessions: number }[] {
  const map = new Map<string, { teaId: string; teaName: string; cups: number; sessions: number }>();
  for (const log of consumedLogs) {
    const key = log.isOtherTea ? `other:${log.teaName.toLowerCase()}` : log.teaId;
    const prev = map.get(key) || { teaId: log.teaId, teaName: log.teaName, cups: 0, sessions: 0 };
    prev.cups = Math.round((prev.cups + (Number(log.cups) || 0)) * 10) / 10;
    prev.sessions += 1;
    map.set(key, prev);
  }
  return Array.from(map.values()).sort((a, b) => b.cups - a.cups);
}

export function getMostConsistentWeekdays(
  consumedLogs: TeaLogRecord[]
): { day: string; cups: number; activeDays: number }[] {
  const names = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const stats = names.map((day) => ({
    day,
    cups: 0,
    dates: new Set<string>(),
  }));

  for (const log of consumedLogs) {
    const [y, m, d] = log.date.split('-').map(Number);
    if (!y || !m || !d) continue;
    const idx = new Date(y, m - 1, d).getDay();
    stats[idx].cups += Number(log.cups) || 0;
    stats[idx].dates.add(log.date);
  }

  return stats
    .map((s) => ({
      day: s.day,
      cups: Math.round(s.cups * 10) / 10,
      activeDays: s.dates.size,
    }))
    .sort((a, b) => b.activeDays - a.activeDays || b.cups - a.cups);
}

export function calculateStreak(consumedLogs: TeaLogRecord[]): number {
  const activeDates = new Set(consumedLogs.map((l) => l.date));
  if (activeDates.size === 0) return 0;

  let streak = 0;
  const cursor = new Date();
  // Allow streak to remain active if user hasn't logged yet today
  if (!activeDates.has(getLocalDateString(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  while (activeDates.has(getLocalDateString(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
