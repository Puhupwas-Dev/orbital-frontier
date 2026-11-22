import { describe, expect, it } from 'vitest';
import { createFlight } from '../../src/game/model';
import { bearingTo, steeringAdvice, Targeting } from '../../src/game/navigation';

describe('target navigation', () => {
  it('keeps a selected signal and skips recovered cores when cycling', () => {
    const state = createFlight('survey');
    const targeting = new Targeting();
    expect(targeting.target(state).id).toBe(0);
    expect(targeting.cycle(state).id).toBe(1);
    state.position = { ...state.cores[3] };
    expect(targeting.target(state).id).toBe(1);
    state.cores[1].collected = true;
    expect(targeting.target(state).id).toBe(3);
    state.cores.forEach(core => { core.collected = true; });
    expect(targeting.target(state)).toEqual({ id: null, x: 0, z: 0, label: 'Extraction station' });
  });

  it('uses the shortest turn across the heading wrap', () => {
    const origin = { x: 0, z: 0 };
    expect(bearingTo(origin, Math.PI * 2 - 0.1, { x: 0, z: -100 })).toBeCloseTo(0.1);
    expect(steeringAdvice(Math.PI / 2)).toBe('Turn right 90°');
    expect(steeringAdvice(-Math.PI / 2)).toBe('Turn left 90°');
    expect(steeringAdvice(0)).toBe('On course');
  });

  it('accepts an explicit map target only while its signal remains available', () => {
    const state = createFlight('survey');
    const targeting = new Targeting();
    expect(targeting.select(state, 4)).toBe(true);
    expect(targeting.target(state).id).toBe(4);
    state.cores[4].collected = true;
    expect(targeting.select(state, 4)).toBe(false);
    expect(targeting.select(state, 100)).toBe(false);
  });
});
