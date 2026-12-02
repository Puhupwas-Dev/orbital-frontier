import { describe, expect, it } from 'vitest';
import { estimateHullZones, estimateRepairCost, FLEET_BLUEPRINTS } from '../../src/game/fleet_registry';

describe('fleet registry', () => {
  it('estimates hull zone integrity and repair cost', () => {
    expect(FLEET_BLUEPRINTS.titan.dryMassTons).toBeGreaterThan(FLEET_BLUEPRINTS.kestrel.dryMassTons);
    const zones = estimateHullZones(25);
    expect(zones).toHaveLength(5);
    expect(zones.some(z => z.critical)).toBe(true);
    expect(estimateRepairCost(80)).toBe(90);
  });
});
