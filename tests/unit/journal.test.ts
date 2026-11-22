import { expect, it } from 'vitest';
import { recordFlight, readJournal } from '../../src/game/journal';
import { createFlight } from '../../src/game/model';

it('records only finished flights and retains the twenty most recent debriefs', () => {
  let data = '[]';
  const storage = { getItem: () => data, setItem: (_: string, value: string) => { data = value; } };
  const state = createFlight('survey');
  expect(recordFlight(state, storage)).toEqual([]);
  state.phase = 'failed';
  for (let day = 1; day <= 25; day++) recordFlight(state, storage, new Date(`2026-11-${String(day).padStart(2, '0')}T12:00:00Z`));
  const log = readJournal(storage);
  expect(log).toHaveLength(20);
  expect(log[0].date).toContain('2026-11-25');
  expect(log[19].date).toContain('2026-11-06');
});

it('discards malformed records rather than rendering unknown or invalid data', () => {
  expect(readJournal({ getItem: () => '[{"mission":"fake","date":"2026-11-22"}]' })).toEqual([]);
  expect(readJournal({ getItem: () => 'null' })).toEqual([]);
  expect(readJournal({ getItem: () => { throw new Error('blocked'); } })).toEqual([]);
});
