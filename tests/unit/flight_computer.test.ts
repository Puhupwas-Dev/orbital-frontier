import { describe, expect, it } from 'vitest';
import { createFlight } from '../../src/game/model';
import { computeFlightComputer, computeStoppingDistance } from '../../src/game/flight_computer';

describe('flight computer', () => {
  it('computes stopping distance and ETA to station', () => {
    expect(computeStoppingDistance(52)).toBeCloseTo(10, 1);
    const state = createFlight('survey');
    state.position = { x: 0, z: -100 };
    state.velocity = { x: 0, z: 50 };
    const fc = computeFlightComputer(state);
    expect(fc.etaToStationSeconds).toBeCloseTo(2, 1);
    expect(fc.fuelSufficientForReturn).toBe(true);
  });
});
