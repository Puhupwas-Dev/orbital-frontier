import type { FlightState } from './model';

export interface Achievement {
  id: string;
  title: string;
  description: string;
  qualifies: (state: FlightState) => boolean;
}

export const ACHIEVEMENTS: readonly Achievement[] = [
  { id: 'graduate', title: 'Flight graduate', description: 'Finish a flight school expedition.', qualifies: s => !!s.mission.practice && s.phase === 'complete' },
  { id: 'signal', title: 'First signal', description: 'Recover a core in a scored expedition.', qualifies: s => !s.mission.practice && s.collected > 0 },
  { id: 'home', title: 'Welcome home', description: 'Complete a scored expedition.', qualifies: s => !s.mission.practice && s.phase === 'complete' },
  { id: 'pristine', title: 'Pristine return', description: 'Finish without taking hull damage.', qualifies: s => !s.mission.practice && s.phase === 'complete' && s.metrics.damageTaken === 0 },
  { id: 'fast', title: 'Hundred club', description: 'Reach 100 m/s in a scored expedition.', qualifies: s => !s.mission.practice && s.metrics.maxSpeed >= 100 },
  { id: 'efficient', title: 'Quiet engines', description: 'Complete a scored mission without boost.', qualifies: s => !s.mission.practice && s.phase === 'complete' && s.metrics.boostSeconds === 0 },
  { id: 'deep', title: 'Belt navigator', description: 'Complete The outer belt.', qualifies: s => s.mission.id === 'deep' && s.phase === 'complete' },
  { id: 'daily', title: 'Daily explorer', description: 'Complete a daily sector.', qualifies: s => s.mission.id === 'daily' && s.phase === 'complete' },
];

const KEY = 'orbital-frontier:achievements';
export type EarnedAchievements = Record<string, string>;

export function readAchievements(storage?: Pick<Storage, 'getItem'>): EarnedAchievements {
  const result: EarnedAchievements = {};
  try {
    const saved = JSON.parse((storage ?? localStorage).getItem(KEY) ?? '{}');
    for (const achievement of ACHIEVEMENTS) {
      const date = saved?.[achievement.id];
      if (typeof date === 'string' && Number.isFinite(Date.parse(date))) result[achievement.id] = date;
    }
  } catch { /* Use a fresh profile if storage is unavailable. */ }
  return result;
}

export function earnedFromFlight(state: FlightState, existing: EarnedAchievements): Achievement[] {
  return ACHIEVEMENTS.filter(achievement => !existing[achievement.id] && achievement.qualifies(state));
}

export function unlockAchievements(state: FlightState): Achievement[] {
  const existing = readAchievements();
  const unlocked = earnedFromFlight(state, existing);
  for (const achievement of unlocked) existing[achievement.id] = new Date().toISOString();
  try { localStorage.setItem(KEY, JSON.stringify(existing)); } catch { /* Achievement saves are best-effort. */ }
  return unlocked;
}
