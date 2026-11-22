import { expect, it } from 'vitest';
import { createFlight, WORLD_RADIUS } from '../../src/game/model';
import { assessHazards } from '../../src/game/hazards';

it('warns about sideways drift and ignores rocks outside the projected path', () => {
  const state = createFlight('survey');
  state.position = { x: 0, z: 0 };
  state.velocity = { x: 40, z: 0 };
  state.asteroids = [{ x: 45, z: 0, radius: 6, variant: 0, rotation: 0 }];
  expect(assessHazards(state).severity).toBe('danger');
  state.asteroids[0].z = 30;
  expect(assessHazards(state).severity).toBe('clear');
});

it('prioritizes an approaching boundary over hull cautions', () => {
  const state = createFlight('survey');
  state.hull = 20;
  state.position.x = WORLD_RADIUS - 30;
  state.velocity.x = 40;
  expect(assessHazards(state).message).toContain('boundary');
  state.position.x = 0;
  state.velocity.x = 0;
  expect(assessHazards(state).severity).toBe('caution');
});
