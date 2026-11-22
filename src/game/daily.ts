export function dailySeed(date = new Date()): number {
  const day = date.getUTCFullYear() * 10000 + (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
  return Math.imul(day, 2654435761) >>> 0;
}

export function dailyLabel(date = new Date()): string {
  return `${date.toISOString().slice(0, 10)} · resets at 00:00 UTC`;
}

const KEY = 'orbital-frontier:daily-record';

export function readDailyRecord(seed: number, storage?: Pick<Storage, 'getItem'>): number {
  try {
    const record = JSON.parse((storage ?? localStorage).getItem(KEY) ?? 'null');
    return record?.seed === seed && Number.isSafeInteger(record?.score) && record.score >= 0 ? record.score : 0;
  } catch { return 0; }
}

export function saveDailyRecord(seed: number, score: number): void {
  if (!Number.isSafeInteger(score) || score < 0) return;
  try { localStorage.setItem(KEY, JSON.stringify({ seed, score })); } catch { /* Offline play remains available. */ }
}
