import { expect, it } from 'vitest';
import { createFlight, IDLE_INPUT, stepFlight } from '../../src/game/model';

it('leaves an unneeded kit in place, then repairs once without exceeding full hull', () => {
  const state = createFlight('survey');
  state.asteroids = [];
  state.supplies = [{ ...state.position, id: 0, kind: 'repair', collected: false }];
  stepFlight(state, IDLE_INPUT, 1 / 60);
  expect(state.supplies[0].collected).toBe(false);
  state.hull = 90;
  expect(stepFlight(state, IDLE_INPUT, 1 / 60)).toContainEqual({ type: 'supply', kind: 'repair', id: 0 });
  expect(state.hull).toBe(100);
  state.hull = 80;
  stepFlight(state, IDLE_INPUT, 1 / 60);
  expect(state.hull).toBe(80);
});

it('recovers reserve cells along a swept movement segment', () => {
  const state = createFlight('survey');
  state.asteroids = [];
  state.fuel = 10;
  state.supplies = [{ ...state.position, id: 0, kind: 'reserve', collected: false }];
  stepFlight(state, { ...IDLE_INPUT, thrust: 1 }, 1 / 60);
  expect(state.fuel).toBeGreaterThan(55);
  expect(state.supplies[0].collected).toBe(true);
});
