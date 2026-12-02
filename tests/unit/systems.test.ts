import { describe, expect, it } from 'vitest';
import { createDefaultPower, createEmergency, POWER_PRESETS, rebalancePower, stepEmergencies } from '../../src/game/systems';

describe('ship systems and emergencies', () => {
  it('rebalances power subsystems while summing to 100', () => {
    const base = createDefaultPower();
    const updated = rebalancePower(base, 'engines', 60);
    expect(updated.engines).toBe(60);
    expect(updated.engines + updated.shields + updated.salvage).toBe(100);
    expect(POWER_PRESETS.defense.shields).toBe(60);
  });

  it('repairs active emergency over time', () => {
    const em = createEmergency('fuel_leak', '1');
    const list = [em];
    const step1 = stepEmergencies(list, true, 1.0, 0);
    expect(step1.repaired).toHaveLength(0);
    expect(em.active).toBe(true);

    const step2 = stepEmergencies(list, true, 1.0, 0);
    expect(step2.repaired).toContain('fuel_leak');
    expect(em.active).toBe(false);
  });
});
