import { MISSIONS, type FlightState, type MissionId } from './model';
import { debriefScore } from './debrief';

export interface JournalEntry {
  date: string;
  mission: MissionId;
  seed: number;
  completed: boolean;
  score: number;
  elapsed: number;
  hull: number;
  cores: number;
  travelled: number;
  maxSpeed: number;
}

const KEY = 'orbital-frontier:journal';
const LIMIT = 20;
type JournalStorage = Pick<Storage, 'getItem' | 'setItem'>;

export function readJournal(storage?: Pick<Storage, 'getItem'>): JournalEntry[] {
  try {
    const entries: unknown = JSON.parse((storage ?? localStorage).getItem(KEY) ?? '[]');
    if (!Array.isArray(entries)) return [];
    return entries.filter((entry): entry is JournalEntry => {
      if (!entry || typeof entry !== 'object') return false;
      const e = entry as JournalEntry;
      const mission = MISSIONS.find(m => m.id === e.mission);
      return !!mission && typeof e.date === 'string' && Number.isFinite(Date.parse(e.date)) &&
        typeof e.completed === 'boolean' && Number.isInteger(e.seed) &&
        [e.score, e.elapsed, e.hull, e.cores, e.travelled, e.maxSpeed].every(n => typeof n === 'number' && Number.isFinite(n) && n >= 0) &&
        e.hull <= 100 && e.cores <= mission.cores;
    }).slice(0, LIMIT);
  } catch { return []; }
}

export function recordFlight(state: FlightState, storage?: JournalStorage, date = new Date()): JournalEntry[] {
  const previous = readJournal(storage);
  if (state.phase !== 'complete' && state.phase !== 'failed') return previous;
  const entry: JournalEntry = {
    date: date.toISOString(), mission: state.mission.id, seed: state.mission.seed,
    completed: state.phase === 'complete', score: debriefScore(state).total, elapsed: Math.round(state.elapsed),
    hull: Math.round(state.hull), cores: state.collected,
    travelled: Math.round(state.metrics.travelled), maxSpeed: Math.round(state.metrics.maxSpeed),
  };
  const entries = [entry, ...previous].slice(0, LIMIT);
  try { (storage ?? localStorage).setItem(KEY, JSON.stringify(entries)); } catch { /* The flight log is optional if storage is full. */ }
  return entries;
}

export function exportJournal(): void {
  const payload = { game: 'Orbital Frontier', version: 1, flights: readJournal() };
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'orbital-frontier-flight-log.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
