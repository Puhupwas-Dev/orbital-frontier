import { describe, expect, it } from 'vitest';
import { createFlight } from '../../src/game/model';
import { spawnEnvironmentalEvent, stepEnvironmentalEvents } from '../../src/game/events';

describe('environmental events', () => {
  it('drains fuel inside electrical storms and heats thrusters inside solar flares', () => {
    const state = createFlight('survey');
    state.position = { x: 0, z: 0 };
    state.envEvents.push(spawnEnvironmentalEvent('electrical_storm', { x: 0, z: 0 }, 1, '1'));
    const fuelBefore = state.fuel;
    const res1 = stepEnvironmentalEvents(state, 1, 1);
    expect(res1.insideStorm).toBe(true);
    expect(state.fuel).toBeLessThan(fuelBefore);

    state.envEvents = [spawnEnvironmentalEvent('solar_flare', { x: 0, z: 0 }, 1, '2')];
    const heatBefore = state.heat;
    const res2 = stepEnvironmentalEvents(state, 1, 1);
    expect(res2.insideFlare).toBe(true);
    expect(state.heat).toBeGreaterThan(heatBefore);
  });
});
