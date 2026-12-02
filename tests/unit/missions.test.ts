import { describe, expect, it } from 'vitest';
import { createDefaultProfile } from '../../src/game/progression';
import { createTargetsForCategory, generateDestructibleDebris, generateMissionContracts, resolveRandomEncounter } from '../../src/game/missions';

describe('missions and contracts', () => {
  it('generates salvage, rescue, scan, and delivery contracts for a sector', () => {
    const profile = createDefaultProfile();
    const offers = generateMissionContracts(profile, 'cinder_drift');
    expect(offers.length).toBe(4);
    expect(offers.map(o => o.mission.category)).toEqual(['salvage', 'rescue', 'scan', 'delivery']);
  });

  it('creates optional bonus targets and destructible debris', () => {
    const targets = createTargetsForCategory('salvage', 5, 2, 260, 12345);
    expect(targets.filter(t => !t.optional)).toHaveLength(5);
    expect(targets.filter(t => t.optional)).toHaveLength(2);
    const debris = generateDestructibleDebris(12345, 10, 260);
    expect(debris).toHaveLength(10);
    expect(resolveRandomEncounter(101)).not.toBeUndefined();
  });
});
