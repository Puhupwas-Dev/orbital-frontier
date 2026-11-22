import { expect, it } from 'vitest';
import { earnedFromFlight, readAchievements } from '../../src/game/achievements';
import { createFlight } from '../../src/game/model';

it('distinguishes repaired hull from a damage free return and skips existing awards', () => {
  const state = createFlight('survey');
  state.phase = 'complete';
  state.collected = 6;
  state.hull = 100;
  state.metrics.damageTaken = 9;
  const ids = earnedFromFlight(state, { signal: '2026-11-22' }).map(a => a.id);
  expect(ids).toContain('home');
  expect(ids).not.toContain('pristine');
  expect(ids).not.toContain('signal');
});

it('awards only graduation for practice and rejects malformed saved awards', () => {
  const state = createFlight('practice');
  state.phase = 'complete';
  state.collected = 3;
  expect(earnedFromFlight(state, {}).map(a => a.id)).toEqual(['graduate']);
  expect(readAchievements({ getItem: () => '{"home":"bad","unknown":"2026-11-22","signal":"2026-11-22"}' })).toEqual({ signal: '2026-11-22' });
});
