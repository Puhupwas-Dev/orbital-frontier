import { describe, expect, it } from 'vitest';
import { adjustReputation, applyDialogueChoice, getFactionTier } from '../../src/game/factions';
import { createDefaultProfile } from '../../src/game/progression';

describe('factions and dialogue', () => {
  it('adjusts faction reputation and calculates tiers', () => {
    const profile = createDefaultProfile();
    adjustReputation(profile, 'survey_corps', 55);
    expect(getFactionTier(profile.reputation.survey_corps, 'survey_corps')).toBe(2);
  });

  it('applies dialogue choices and unlocks story flags', () => {
    const profile = createDefaultProfile();
    const choice = applyDialogueChoice(profile, 'intro_briefing', 'salvage_first');
    expect(choice).not.toBeNull();
    expect(profile.storyFlags).toContain('opportunist_pilot');
    expect(profile.credits).toBeGreaterThan(1200);
  });
});
