import { expect, it } from 'vitest';
import {
  MAX_BACKUP_BYTES, PILOT_KEYS, exportPilotBackup, parsePilotBackup, restorePilotBackup,
  type PilotStorage,
} from '../../src/game/backup';
import { readCheckpoint, saveCheckpoint } from '../../src/game/checkpoint';
import { defaultBindings, BINDINGS_KEY } from '../../src/game/keybindings';
import { createFlight } from '../../src/game/model';
import { readFlightSettings } from '../../src/game/settings';

function memory() {
  const values = new Map<string, string>();
  const storage: PilotStorage = {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => { values.set(key, value); },
    removeItem: key => { values.delete(key); },
  };
  return { values, storage };
}

const date = new Date('2026-11-23T12:00:00Z');

it('exports and restores settings, records and a deterministic saved expedition', () => {
  const source = memory();
  const target = memory();
  const flight = createFlight('daily', 12345);
  flight.cores[0].collected = true;
  flight.collected = 1;
  flight.position = { x: 40, z: -100 };
  flight.elapsed = 20;
  saveCheckpoint(flight, source.storage);
  source.storage.setItem('orbital-frontier:v1', JSON.stringify({ muted: true, quality: 'low', scores: { survey: 5500 } }));
  source.storage.setItem('orbital-frontier:achievements', JSON.stringify({ signal: date.toISOString() }));
  source.storage.setItem('orbital-frontier:daily-record', JSON.stringify({ seed: 12345, score: 5000 }));
  const settings = readFlightSettings(source.storage);
  settings.livery = 'ember';
  source.storage.setItem('orbital-frontier:cockpit', JSON.stringify(settings));
  const bindings = defaultBindings();
  bindings.thrust = ['KeyI'];
  source.storage.setItem(BINDINGS_KEY, JSON.stringify(bindings));
  const backup = parsePilotBackup(exportPilotBackup(source.storage, date));
  expect(backup.summary.savedMission).toBe(flight.mission.name);
  expect(backup.summary.achievements).toBe(1);
  target.storage.setItem('unrelated-game', 'leave this value alone');
  expect(restorePilotBackup(backup.file, target.storage).ok).toBe(true);
  expect(target.storage.getItem('unrelated-game')).toBe('leave this value alone');
  expect(readCheckpoint(target.storage)?.position).toEqual(flight.position);
  expect(readCheckpoint(target.storage)?.collected).toBe(1);
  expect(readCheckpoint(target.storage)?.mission.seed).toBe(12345);
  expect(JSON.parse(target.storage.getItem(BINDINGS_KEY)!)).toEqual(bindings);
  expect(readFlightSettings(target.storage).livery).toBe('ember');
});

it('rejects oversized, foreign, incomplete and malformed profile data before writing', () => {
  const source = memory();
  const exported = exportPilotBackup(source.storage, date);
  expect(() => parsePilotBackup(' '.repeat(MAX_BACKUP_BYTES + 1))).toThrow('too large');
  expect(() => parsePilotBackup('{broken')).toThrow('valid JSON');
  for (const change of [
    (file: any) => { file.game = 'another-game'; },
    (file: any) => { file.version = 2; },
    (file: any) => { delete file.data[BINDINGS_KEY]; },
    (file: any) => { file.data['foreign-key'] = {}; },
    (file: any) => { file.data[BINDINGS_KEY].thrust = ['Escape']; },
    (file: any) => { file.data['orbital-frontier:daily-record'] = { seed: -1, score: 10 }; },
    (file: any) => { file.data['orbital-frontier:v1'].quality = 'invalid'; },
    (file: any) => { file.data['orbital-frontier:checkpoint:v1'] = { version: 1 }; },
    (file: any) => { file.data['orbital-frontier:journal'] = [{ mission: 'unknown' }]; },
  ]) {
    const file = JSON.parse(exported);
    change(file);
    expect(() => parsePilotBackup(JSON.stringify(file))).toThrow();
    const target = memory();
    expect(restorePilotBackup(file, target.storage).ok).toBe(false);
    expect(target.values.size).toBe(0);
  }
});

it('removes an old checkpoint when the imported profile has no saved flight', () => {
  const source = memory();
  const target = memory();
  saveCheckpoint(createFlight('survey'), target.storage);
  const file = parsePilotBackup(exportPilotBackup(source.storage, date)).file;
  expect(restorePilotBackup(file, target.storage).ok).toBe(true);
  expect(readCheckpoint(target.storage)).toBeNull();
});

it('recovers the complete previous profile after a write failure', () => {
  const source = memory();
  const target = memory();
  for (const key of PILOT_KEYS) target.storage.setItem(key, `previous-${key}`);
  const previous = new Map(target.values);
  let writes = 0;
  const failing: PilotStorage = {
    ...target.storage,
    setItem: (key, value) => {
      if (++writes === 3) throw new Error('quota');
      target.storage.setItem(key, value);
    },
  };
  const file = parsePilotBackup(exportPilotBackup(source.storage, date)).file;
  expect(restorePilotBackup(file, failing)).toMatchObject({ ok: false, rollbackComplete: true });
  expect(target.values).toEqual(previous);
});

it('reports storage read and rollback failures without claiming a successful restore', () => {
  const source = memory();
  const file = parsePilotBackup(exportPilotBackup(source.storage, date)).file;
  const blocked: PilotStorage = {
    getItem: () => { throw new Error('blocked'); },
    setItem: () => { throw new Error('blocked'); },
    removeItem: () => { throw new Error('blocked'); },
  };
  expect(() => exportPilotBackup(blocked)).toThrow('storage is unavailable');
  expect(restorePilotBackup(file, blocked)).toMatchObject({ ok: false, rollbackComplete: true });
  const rollbackBlocked = { ...blocked, getItem: () => null };
  expect(restorePilotBackup(file, rollbackBlocked)).toMatchObject({ ok: false, rollbackComplete: false });
});
