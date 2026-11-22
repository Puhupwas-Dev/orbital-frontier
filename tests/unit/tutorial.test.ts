import { expect, it } from 'vitest';
import { createFlight } from '../../src/game/model';
import { TutorialGuide } from '../../src/game/tutorial';

it('advances from observed flight actions and waits for deliberate extraction', () => {
  const state = createFlight('practice');
  const guide = new TutorialGuide();
  expect(guide.update(state).progress).toBe(1);
  state.metrics.maxSpeed = 12;
  state.heading = 0.5;
  state.velocity.x = 12;
  expect(guide.update(state).progress).toBe(3);
  state.velocity.x = 0;
  expect(guide.update(state).progress).toBe(4);
  state.collected = 3;
  expect(guide.update(state).progress).toBe(6);
  state.phase = 'complete';
  expect(guide.update(state).visible).toBe(false);
});

it('allows hiding the guide and keeps scored missions free of lessons', () => {
  const guide = new TutorialGuide();
  expect(guide.update(createFlight('survey')).visible).toBe(false);
  guide.skip();
  expect(guide.update(createFlight('practice')).visible).toBe(false);
  guide.reset();
  expect(guide.update(createFlight('practice')).visible).toBe(true);
});
