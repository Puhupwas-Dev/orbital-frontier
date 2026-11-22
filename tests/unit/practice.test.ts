import { expect, it } from 'vitest';
import { calculateScore, createFlight, IDLE_INPUT, stepFlight, WORLD_RADIUS } from '../../src/game/model';

it('keeps flight school open without damage or competitive scores', () => {
  const state = createFlight('practice');
  state.elapsed = 1000;
  state.position.x = WORLD_RADIUS + 1;
  stepFlight(state, IDLE_INPUT, 0.05);
  expect(state.elapsed).toBeGreaterThan(1000);
  expect(state.hull).toBe(100);
  expect(state.phase).toBe('flying');
  expect(calculateScore(state)).toBe(0);
});

it('still requires recovery and a careful dock in flight school', () => {
  const state = createFlight('practice');
  state.cores.forEach(core => { core.collected = true; });
  state.collected = state.cores.length;
  state.position = { x: 0, z: 0 };
  expect(stepFlight(state, { ...IDLE_INPUT, dock: true }, 0.05)).toContainEqual({ type: 'complete' });
  expect(state.score).toBe(0);
});
