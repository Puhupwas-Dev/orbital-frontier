import { describe, expect, it } from 'vitest';
import { applyDifficultyPreset, clampDifficulty, difficultyRewardMultiplier } from '../../src/game/difficulty';

describe('difficulty', () => {
  it('scales payout multiplier with difficulty preset', () => {
    const cadet = applyDifficultyPreset('cadet');
    const hardcore = applyDifficultyPreset('hardcore');
    expect(difficultyRewardMultiplier(hardcore)).toBeGreaterThan(difficultyRewardMultiplier(cadet));
  });

  it('clamps out-of-range custom difficulty values', () => {
    const custom = clampDifficulty({ hazardIntensity: 99, timerMultiplier: 0.01, damageMultiplier: 5 });
    expect(custom.hazardIntensity).toBe(2.0);
    expect(custom.timerMultiplier).toBe(0.6);
    expect(custom.damageMultiplier).toBe(2.0);
  });
});
