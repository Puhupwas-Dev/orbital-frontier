import { describe, expect, it } from 'vitest';
import {
  awardPilotXp,
  computeEffectiveShipStats,
  createDefaultProfile,
  evaluateCertifications,
  purchaseShip,
  purchaseUpgrade,
  toggleEquipment,
} from '../../src/game/progression';

describe('progression', () => {
  it('upgrades ship subsystems and computes effective stats', () => {
    const profile = createDefaultProfile();
    profile.credits = 5000;
    const before = computeEffectiveShipStats(profile);
    const res = purchaseUpgrade(profile, 'engines');
    expect(res.ok).toBe(true);
    const after = computeEffectiveShipStats(profile);
    expect(after.maxSpeed).toBeGreaterThan(before.maxSpeed);
  });

  it('unlocks ships by rank and credits and equips specialist gear with tradeoffs', () => {
    const profile = createDefaultProfile();
    profile.credits = 10000;
    awardPilotXp(profile, 2000);
    expect(profile.rank).toBeGreaterThanOrEqual(2);
    const shipRes = purchaseShip(profile, 'kestrel');
    expect(shipRes.ok).toBe(true);
    expect(profile.activeShip).toBe('kestrel');

    const eqRes = toggleEquipment(profile, 'reinforced_shield_core');
    expect(eqRes.ok).toBe(true);
    const stats = computeEffectiveShipStats(profile);
    expect(stats.shieldDurationBonus).toBeGreaterThan(1);
    expect(stats.cargoCapacity).toBeLessThan(5);
  });

  it('awards certifications when milestones are met', () => {
    const profile = createDefaultProfile();
    profile.totalContracts = 3;
    profile.rescuedPilots = 4;
    const earned = evaluateCertifications(profile, 110, 75);
    expect(earned.length).toBeGreaterThanOrEqual(3);
  });
});
