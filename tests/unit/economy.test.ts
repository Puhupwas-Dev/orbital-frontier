import { describe, expect, it } from 'vitest';
import { appraiseSalvageValue, calculateDockyardDiscount } from '../../src/game/economy';
import { createDefaultProfile } from '../../src/game/progression';

describe('economy', () => {
  it('appraises salvage higher with cargo upgrades and faction reputation', () => {
    const profile = createDefaultProfile();
    const base = appraiseSalvageValue('optional_relic', profile, 'salvagers_guild');
    profile.upgrades.cargo = 3;
    profile.reputation.salvagers_guild = 80;
    const boosted = appraiseSalvageValue('optional_relic', profile, 'salvagers_guild');
    expect(boosted).toBeGreaterThan(base);
    expect(calculateDockyardDiscount(profile)).toBeGreaterThan(0);
  });
});
