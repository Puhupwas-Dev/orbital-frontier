import { readAchievements } from './achievements';
import { readCheckpoint, saveCheckpoint } from './checkpoint';
import { readJournal, type JournalEntry } from './journal';
import { BINDINGS_KEY, readBindings } from './keybindings';
import { readFlightSettings } from './settings';
import { readPreferences } from './storage';

export const PILOT_KEYS = [
  'orbital-frontier:v1', 'orbital-frontier:cockpit', BINDINGS_KEY,
  'orbital-frontier:achievements', 'orbital-frontier:journal',
  'orbital-frontier:daily-record', 'orbital-frontier:checkpoint:v1',
] as const;
export type PilotKey = typeof PILOT_KEYS[number];
export const MAX_BACKUP_BYTES = 128 * 1024;
export type PilotStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export interface PilotBackup {
  game: 'orbital-frontier-pilot-backup';
  version: 1;
  createdAt: string;
  data: Record<PilotKey, unknown>;
}

export interface BackupSummary {
  flights: number;
  achievements: number;
  savedMission: string | null;
  createdAt: string;
}

export interface ParsedBackup {
  file: PilotBackup;
  summary: BackupSummary;
}

export class BackupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BackupError';
  }
}

function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function sameJSON(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    return Array.isArray(a) && Array.isArray(b) && a.length === b.length &&
      a.every((value, index) => sameJSON(value, b[index]));
  }
  if (!object(a) || !object(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length &&
    keys.every(key => Object.hasOwn(b, key) && sameJSON(a[key], b[key]));
}

function finite(value: unknown, maximum: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= maximum;
}

function uint(value: unknown): value is number {
  return finite(value, 0xffffffff) && Number.isInteger(value);
}

function cleanJournal(entries: JournalEntry[]): JournalEntry[] {
  return entries.map(entry => ({
    date: entry.date, mission: entry.mission, seed: entry.seed,
    completed: entry.completed, score: entry.score, elapsed: entry.elapsed,
    hull: entry.hull, cores: entry.cores, travelled: entry.travelled, maxSpeed: entry.maxSpeed,
  }));
}

function cleanValue(key: PilotKey, value: unknown): unknown {
  const memory = { getItem: () => JSON.stringify(value) };
  switch (key) {
    case 'orbital-frontier:v1': return readPreferences(memory);
    case 'orbital-frontier:cockpit': return readFlightSettings(memory);
    case BINDINGS_KEY: return readBindings(memory);
    case 'orbital-frontier:achievements': return readAchievements(memory);
    case 'orbital-frontier:journal': {
      const entries = cleanJournal(readJournal(memory));
      if (entries.some(entry => !uint(entry.seed) || !finite(entry.score, 10000000) ||
        !finite(entry.elapsed, 86400) || !finite(entry.travelled, 10000000) ||
        !finite(entry.maxSpeed, 120) || !Number.isInteger(entry.cores))) {
        throw new BackupError('The flight journal contains an invalid measurement.');
      }
      return entries;
    }
    case 'orbital-frontier:daily-record': {
      if (value === null) return null;
      if (!object(value) || !uint(value.seed) || !finite(value.score, 10000000) || !Number.isInteger(value.score)) {
        throw new BackupError('The daily record is invalid.');
      }
      return { seed: value.seed, score: value.score };
    }
    case 'orbital-frontier:checkpoint:v1': {
      if (value === null) return null;
      const state = readCheckpoint(memory);
      if (!state || !uint(state.mission.seed)) throw new BackupError('The saved expedition is invalid.');
      let encoded = '';
      if (!saveCheckpoint(state, { setItem: (_name, data) => { encoded = data; } })) {
        throw new BackupError('The saved expedition could not be read.');
      }
      return JSON.parse(encoded);
    }
  }
}

export function parsePilotBackup(text: string): ParsedBackup {
  if (new TextEncoder().encode(text).byteLength > MAX_BACKUP_BYTES) {
    throw new BackupError('That backup is too large. The limit is 128 KB.');
  }
  let value: unknown;
  try { value = JSON.parse(text); }
  catch { throw new BackupError('Choose a valid JSON pilot backup.'); }
  if (!object(value) || value.game !== 'orbital-frontier-pilot-backup' || value.version !== 1 ||
    typeof value.createdAt !== 'string' || !Number.isFinite(Date.parse(value.createdAt)) ||
    Object.keys(value).length !== 4 || !object(value.data)) {
    throw new BackupError('This file is not a supported Orbital Frontier pilot backup.');
  }
  if (Object.keys(value.data).length !== PILOT_KEYS.length ||
    Object.keys(value.data).some(key => !PILOT_KEYS.includes(key as PilotKey))) {
    throw new BackupError('The backup contains missing or unrecognized profile data.');
  }
  const data = {} as Record<PilotKey, unknown>;
  for (const key of PILOT_KEYS) {
    if (!Object.hasOwn(value.data, key)) throw new BackupError('The backup is incomplete.');
    const clean = cleanValue(key, value.data[key]);
    if (!sameJSON(value.data[key], clean)) {
      throw new BackupError(`The backup contains invalid data in ${key.replace('orbital-frontier:', '')}.`);
    }
    data[key] = clean;
  }
  const checkpoint = readCheckpoint({ getItem: () => JSON.stringify(data['orbital-frontier:checkpoint:v1']) });
  const file: PilotBackup = { game: 'orbital-frontier-pilot-backup', version: 1, createdAt: value.createdAt, data };
  return {
    file,
    summary: {
      flights: (data['orbital-frontier:journal'] as JournalEntry[]).length,
      achievements: Object.keys(data['orbital-frontier:achievements'] as object).length,
      savedMission: checkpoint?.mission.name ?? null,
      createdAt: value.createdAt,
    },
  };
}

export function exportPilotBackup(storage?: Pick<PilotStorage, 'getItem'>, date = new Date()): string {
  const raw = new Map<PilotKey, string | null>();
  try {
    const source = storage ?? localStorage;
    for (const key of PILOT_KEYS) raw.set(key, source.getItem(key));
  }
  catch { throw new BackupError('Browser storage is unavailable. Your pilot profile could not be exported.'); }
  const memory = { getItem: (key: string) => raw.get(key as PilotKey) ?? null };
  const data = {} as Record<PilotKey, unknown>;
  data['orbital-frontier:v1'] = readPreferences(memory);
  data['orbital-frontier:cockpit'] = readFlightSettings(memory);
  data[BINDINGS_KEY] = readBindings(memory);
  data['orbital-frontier:achievements'] = readAchievements(memory);
  data['orbital-frontier:journal'] = cleanJournal(readJournal(memory));
  for (const key of ['orbital-frontier:daily-record', 'orbital-frontier:checkpoint:v1'] as const) {
    try { data[key] = JSON.parse(raw.get(key) ?? 'null'); }
    catch { throw new BackupError('A saved record is damaged. Export the flight journal separately instead.'); }
  }
  const payload: PilotBackup = {
    game: 'orbital-frontier-pilot-backup', version: 1, createdAt: date.toISOString(), data,
  };
  // Validate our own export so every downloaded file is also safe to import.
  const parsed = parsePilotBackup(JSON.stringify(payload));
  return JSON.stringify(parsed.file, null, 2);
}

export interface RestoreResult {
  ok: boolean;
  rollbackComplete: boolean;
  message: string;
}

export function restorePilotBackup(file: PilotBackup, storage?: PilotStorage): RestoreResult {
  let parsed: ParsedBackup;
  try { parsed = parsePilotBackup(JSON.stringify(file)); }
  catch (error) {
    return { ok: false, rollbackComplete: true, message: error instanceof BackupError ? error.message : 'The backup is invalid.' };
  }
  let target: PilotStorage;
  const previous = new Map<PilotKey, string | null>();
  try {
    target = storage ?? localStorage;
    for (const key of PILOT_KEYS) previous.set(key, target.getItem(key));
  }
  catch { return { ok: false, rollbackComplete: true, message: 'Browser storage is unavailable. No profile data was changed.' }; }
  const changed: PilotKey[] = [];
  try {
    for (const key of PILOT_KEYS) {
      changed.push(key);
      const value = parsed.file.data[key];
      if (value === null) target.removeItem(key);
      else target.setItem(key, JSON.stringify(value));
    }
    return { ok: true, rollbackComplete: true, message: 'Pilot backup restored.' };
  } catch {
    let rollbackComplete = true;
    for (const key of changed.reverse()) {
      try {
        const value = previous.get(key)!;
        if (value === null) target.removeItem(key);
        else target.setItem(key, value);
      } catch { rollbackComplete = false; }
    }
    return {
      ok: false, rollbackComplete,
      message: rollbackComplete ? 'Import failed. Your previous pilot profile was restored.' :
        'Import failed and browser storage also blocked recovery. Keep your backup file and retry after storage is available.',
    };
  }
}
