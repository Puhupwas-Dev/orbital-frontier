import { MISSIONS, type MissionId } from './model';

export interface Preferences { muted: boolean; quality: 'high' | 'low'; scores: Partial<Record<MissionId, number>> }
const KEY = 'orbital-frontier:v1';
const defaults = (): Preferences => ({ muted: false, quality: 'high', scores: {} });

export function readPreferences(storage?: Pick<Storage, 'getItem'>): Preferences {
  try {
    const source = storage ?? window.localStorage;
    const data: unknown = JSON.parse(source.getItem(KEY) ?? 'null');
    if (!data || typeof data !== 'object') return defaults();
    const saved = data as Record<string, unknown>;
    const scores: Preferences['scores'] = {};
    if (saved.scores && typeof saved.scores === 'object') {
      for (const mission of MISSIONS) {
        const value = (saved.scores as Record<string, unknown>)[mission.id];
        if (typeof value === 'number' && Number.isFinite(value) && value >= 0) scores[mission.id] = Math.floor(value);
      }
    }
    return { muted: saved.muted === true, quality: saved.quality === 'low' ? 'low' : 'high', scores };
  } catch { return defaults(); }
}

export function savePreferences(preferences: Preferences, storage?: Pick<Storage, 'setItem'>): void {
  try { (storage ?? window.localStorage).setItem(KEY, JSON.stringify(preferences)); } catch { /* The game still works if preferences cannot be saved. */ }
}
