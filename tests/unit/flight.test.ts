import { describe, expect, it } from 'vitest';
import { calculateScore, canDock, closestApproach, CORE_RADIUS, createFlight, distance, formatTime, IDLE_INPUT, MISSIONS, speed, stepFlight, WORLD_RADIUS, type FlightInput, type FlightState } from '../../src/game/model';

const forward: FlightInput = { ...IDLE_INPUT, thrust: 1 };
function advance(state: FlightState, input: FlightInput, seconds: number): void {
  for (let i = 0; i < seconds * 60; i++) stepFlight(state, input, 1 / 60);
}

describe('expedition generation', () => {
  it.each(MISSIONS)('creates a reproducible $name sector with safe recovery zones', mission => {
    const state = createFlight(mission.id);
    expect(state).toEqual(createFlight(mission.id));
    expect(state.cores).toHaveLength(mission.cores);
    expect(state.asteroids).toHaveLength(mission.asteroids);
    expect(state.asteroids.every(a => distance(a) > 49)).toBe(true);
    expect(state.cores.every(core => state.asteroids.every(a => distance(core, a) > a.radius + 22))).toBe(true);
  });
});

describe('flight physics', () => {
  it('flies down the launch corridor and recovers the first core without damage', () => {
    const state = createFlight('survey');
    advance(state, forward, 3.1);
    expect(state.position.z).toBeLessThan(-110);
    expect(state.collected).toBe(1);
    expect(state.hull).toBe(100);
    expect(speed(state)).toBeLessThanOrEqual(62);
  });
  it('steers, reverses, and brakes to a safe docking speed', () => {
    const state = createFlight('survey'); state.asteroids = [];
    advance(state, { ...forward, steer: 1 }, 1);
    expect(state.heading).toBeGreaterThan(1);
    expect(state.position.x).toBeGreaterThan(0);
    advance(state, { ...IDLE_INPUT, brake: true }, 1);
    expect(speed(state)).toBeLessThan(1);
    const before = { ...state.position };
    advance(state, { ...IDLE_INPUT, thrust: -1 }, 0.5);
    expect(state.position.x).toBeLessThan(before.x);
  });
  it('limits boost to its fuel budget and refills when boost is inactive', () => {
    const state = createFlight('survey'); state.asteroids = []; state.fuel = 14;
    advance(state, { ...forward, boost: true }, 0.5);
    expect(state.fuel).toBeCloseTo(0, 5);
    expect(speed(state)).toBeGreaterThan(30);
    advance(state, IDLE_INPUT, 1);
    expect(state.fuel).toBeCloseTo(13, 5);
    advance(state, IDLE_INPUT, 10);
    expect(state.fuel).toBe(100);
  });
  it('does not move or consume the extraction window while paused', () => {
    const state = createFlight('deep'); state.phase = 'paused';
    const before = structuredClone(state);
    advance(state, { ...forward, boost: true }, 30);
    expect(state).toEqual(before);
  });
  it('does not recharge depleted boost while the boost control remains held', () => {
    const state = createFlight('survey'); state.asteroids = []; state.fuel = 0;
    advance(state, { ...forward, boost: true }, 1);
    expect(state.fuel).toBe(0);
    expect(state.boosting).toBe(false);
    advance(state, forward, 1);
    expect(state.fuel).toBeCloseTo(13, 5);
  });
  it('ignores invalid time deltas and bounds catch-up time', () => {
    const state = createFlight('survey');
    stepFlight(state, forward, Number.NaN); stepFlight(state, forward, -1);
    expect(state.elapsed).toBe(0);
    stepFlight(state, forward, 60);
    expect(state.elapsed).toBe(0.05);
  });
});

describe('collision and collection', () => {
  it('detects an asteroid crossing even when the segment endpoints miss', () => {
    expect(closestApproach({ x: -20, z: 0 }, { x: 20, z: 0 }, { x: 0, z: 0 })).toBe(0);
    expect(closestApproach({ x: 0, z: 0 }, { x: 0, z: 0 }, { x: 3, z: 4 })).toBe(5);
    const state = createFlight('survey');
    state.position = { x: 0, z: 0 }; state.velocity = { x: 112, z: 0 };
    state.asteroids = [{ x: 2.6, z: 0, radius: 1, rotation: 0, variant: 0 }];
    const events = stepFlight(state, IDLE_INPUT, 0.05);
    expect(events.some(event => event.type === 'impact')).toBe(true);
    expect(state.hull).toBeLessThan(100);
    expect(distance(state.position, state.asteroids[0])).toBeGreaterThan(3.7);
  });
  it('grants short collision immunity instead of draining hull every frame', () => {
    const state = createFlight('survey');
    state.asteroids = [{ ...state.position, radius: 8, rotation: 0, variant: 0 }];
    stepFlight(state, IDLE_INPUT, 1 / 60);
    const hull = state.hull;
    state.position = { x: state.asteroids[0].x, z: state.asteroids[0].z };
    advance(state, IDLE_INPUT, 0.5);
    expect(state.hull).toBe(hull);
  });
  it('collects each core once and only within recovery range', () => {
    const state = createFlight('survey');
    state.position = { x: state.cores[0].x + CORE_RADIUS + 1, z: state.cores[0].z };
    stepFlight(state, IDLE_INPUT, 1 / 60);
    expect(state.collected).toBe(0);
    state.position = { ...state.cores[0] };
    advance(state, IDLE_INPUT, 1);
    expect(state.collected).toBe(1);
  });
  it('pushes a ship back from the sector boundary and applies damage', () => {
    const state = createFlight('survey');
    state.position = { x: WORLD_RADIUS + 1, z: 0 }; state.velocity.x = 20;
    const events = stepFlight(state, IDLE_INPUT, 1 / 60);
    expect(events.some(event => event.type === 'impact')).toBe(true);
    expect(distance(state.position)).toBeLessThan(WORLD_RADIUS);
    expect(state.velocity.x).toBeLessThan(0);
  });
});

describe('mission outcomes', () => {
  it('requires all cores, proximity, low speed and a deliberate dock action', () => {
    const state = createFlight('survey'); state.position = { x: 0, z: 0 };
    expect(canDock(state)).toBe(false);
    for (const core of state.cores) {
      state.position = { x: core.x, z: core.z };
      stepFlight(state, IDLE_INPUT, 1 / 60);
    }
    state.position = { x: 0, z: 0 }; state.velocity.x = 30;
    expect(canDock(state)).toBe(false);
    state.velocity = { x: 0, z: 0 };
    expect(canDock(state)).toBe(true);
    stepFlight(state, IDLE_INPUT, 1 / 60);
    expect(state.phase).toBe('flying');
    const events = stepFlight(state, { ...IDLE_INPUT, dock: true }, 1 / 60);
    expect(events).toContainEqual({ type: 'complete' });
    expect(state.phase).toBe('complete');
    expect(state.score).toBe(calculateScore(state));
    const score = state.score; advance(state, forward, 10);
    expect(state.score).toBe(score);
  });
  it('ends the expedition when the timer expires', () => {
    const state = createFlight('rush'); state.elapsed = state.mission.duration - 0.01;
    expect(stepFlight(state, IDLE_INPUT, 1 / 60)).toContainEqual({ type: 'failed' });
    expect(state.phase).toBe('failed'); expect(state.failure).toContain('extraction window');
  });
  it('ends the expedition when the hull is lost', () => {
    const state = createFlight('deep'); state.hull = 1;
    state.asteroids = [{ ...state.position, radius: 10, variant: 0, rotation: 0 }];
    expect(stepFlight(state, IDLE_INPUT, 1 / 60)).toContainEqual({ type: 'failed' });
    expect(state.hull).toBe(0); expect(state.phase).toBe('failed');
  });
  it('rewards recovery, preserved hull and timely extraction', () => {
    const state = createFlight('survey'); state.collected = 6; state.hull = 80; state.elapsed = 100;
    expect(calculateScore(state)).toBe(9200);
  });
  it.each([[0, '00:00'], [61, '01:01'], [299.9, '05:00'], [-5, '00:00']])('formats %s seconds as %s', (input, expected) => {
    expect(formatTime(input as number)).toBe(expected);
  });
});
