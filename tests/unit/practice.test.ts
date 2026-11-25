import { expect, it } from 'vitest';
import { advancePracticeSector, calculateScore, createFlight, IDLE_INPUT, practiceSectorNumber, stepFlight, WORLD_RADIUS } from '../../src/game/model';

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

it('opens progressively busier sectors and carries the pilot state forward', () => {
  const state = createFlight('practice', 30114);
  expect(practiceSectorNumber(state.mission.seed)).toBe(3);
  expect(state.mission.cores).toBe(4);
  expect(state.mission.asteroids).toBe(28);
  state.phase = 'complete';
  state.elapsed = 180.5;
  state.fuel = 37;
  state.heat = 42;
  state.overheated = true;
  state.metrics.travelled = 1250;

  const next = advancePracticeSector(state);
  expect(next).not.toBeNull();
  expect(next?.phase).toBe('flying');
  expect(next?.mission.seed).toBe(30115);
  expect(practiceSectorNumber(next!.mission.seed)).toBe(4);
  expect(next?.mission.asteroids).toBe(36);
  expect(next?.mission.cores).toBe(4);
  expect(next?.elapsed).toBe(180.5);
  expect(next?.fuel).toBe(37);
  expect(next?.heat).toBe(42);
  expect(next?.overheated).toBe(true);
  expect(next?.metrics.travelled).toBe(1250);
  expect(advancePracticeSector(createFlight('survey'))).toBeNull();
});

it('keeps the flight simulation stable across 30 minutes and changing sectors', () => {
  let state = createFlight('practice');
  for (let step = 0; step < 36_000; step++) {
    stepFlight(state, IDLE_INPUT, 0.05);
    if ((step + 1) % 3_600 === 0) {
      state.phase = 'complete';
      state = advancePracticeSector(state)!;
    }
  }

  expect(state.elapsed).toBeCloseTo(1800, 6);
  expect(state.phase).toBe('flying');
  expect(practiceSectorNumber(state.mission.seed)).toBe(11);
  expect(state.mission.asteroids).toBe(92);
  expect(state.mission.cores).toBe(8);
  expect(state.hull).toBe(100);
  expect(Number.isFinite(state.position.x)).toBe(true);
  expect(Number.isFinite(state.position.z)).toBe(true);
  expect(Number.isFinite(state.metrics.travelled)).toBe(true);
});

it('can progress through a half-hour run and cycles its sector generator safely', () => {
  let state = createFlight('practice');
  for (let sector = 0; sector < 10; sector++) {
    state.elapsed += 180;
    state.phase = 'complete';
    state = advancePracticeSector(state)!;
  }
  expect(state.elapsed).toBe(1800);
  expect(practiceSectorNumber(state.mission.seed)).toBe(11);
  expect(state.mission.cores).toBe(8);

  state.mission = createFlight('practice', 30131).mission;
  state.phase = 'complete';
  const wrapped = advancePracticeSector(state)!;
  expect(practiceSectorNumber(wrapped.mission.seed)).toBe(1);
  expect(wrapped.mission.seed).toBe(30112);
});
