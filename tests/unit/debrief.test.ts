import { expect, it } from 'vitest';
import { debriefScore, reviewFlight, scoreComponents } from '../../src/game/debrief';
import { createFlight } from '../../src/game/model';

it('explains completion bonuses and removes them from failed or practice debriefs', () => {
  const state = createFlight('survey');
  state.collected = 6;
  state.hull = 80;
  state.elapsed = 100;
  expect(scoreComponents(state)).toEqual({ recovery: 6000, preservation: 1200, extraction: 2000, total: 9200 });
  state.phase = 'failed';
  expect(debriefScore(state).total).toBe(6000);
  expect(debriefScore(createFlight('practice')).total).toBe(0);
});

it('bases a pristine grade on recorded damage and bounds flight ratios', () => {
  const state = createFlight('survey');
  state.phase = 'complete';
  state.elapsed = 100;
  state.metrics.travelled = 2000;
  expect(reviewFlight(state).grade).toBe('S');
  expect(reviewFlight(state).averageSpeed).toBe(20);
  state.metrics.damageTaken = 9;
  expect(reviewFlight(state).grade).toBe('A');
  state.metrics.boostSeconds = 1000;
  expect(reviewFlight(state).boostShare).toBe(1);
});
