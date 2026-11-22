import { expect, it } from 'vitest';
import { createFlight, IDLE_INPUT, stepFlight } from '../../src/game/model';

it('locks boost after sustained use and releases only after sufficient cooling', () => {
  const state = createFlight('survey');
  state.asteroids = [];
  const boost = { ...IDLE_INPUT, thrust: 1, boost: true };
  for (let i = 0; i < 190; i++) stepFlight(state, boost, 1 / 60);
  expect(state.overheated).toBe(true);
  expect(state.fuel).toBeGreaterThan(0);
  stepFlight(state, boost, 1 / 60);
  expect(state.boosting).toBe(false);
  for (let i = 0; i < 240; i++) stepFlight(state, IDLE_INPUT, 1 / 60);
  expect(state.heat).toBeLessThan(25);
  stepFlight(state, boost, 1 / 60);
  expect(state.boosting).toBe(true);
});

it('keeps thermal state unchanged during pause', () => {
  const state = createFlight('deep');
  state.phase = 'paused';
  state.heat = 80;
  stepFlight(state, IDLE_INPUT, 0.05);
  expect(state.heat).toBe(80);
});
