/** Turkey is UTC+3 all year. */
export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;
const OFFSET_MS = 3 * HOUR_MS;

/** "2026-12-29" for the Istanbul day of this moment. */
export function istanbulDay(ms: number): string {
  return new Date(ms + OFFSET_MS).toISOString().slice(0, 10);
}

export function istanbulDayStart(day: string): number {
  return Date.parse(`${day}T00:00:00+03:00`);
}
