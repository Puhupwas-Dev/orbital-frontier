import { describe, expect, it } from 'vitest';
import { applyResponseCurve, CONTROLLER_PROFILES } from '../../src/game/controller_profiles';

describe('controller profiles', () => {
  it('applies deadzone and exponential curve', () => {
    expect(CONTROLLER_PROFILES).toHaveLength(4);
    expect(applyResponseCurve(0.1, 0.15, 'linear')).toBe(0);
    expect(applyResponseCurve(0.5, 0.0, 'exponential')).toBeCloseTo(0.25, 2);
  });
});
