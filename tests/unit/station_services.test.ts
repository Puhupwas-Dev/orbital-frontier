import { describe, expect, it } from 'vitest';
import { createDefaultProfile } from '../../src/game/progression';
import { decodeBlackBoxPacket, executeHullRepair, getSectorMarketBoard, quoteCryoRefuel, quoteHullRepair } from '../../src/game/station_services';

describe('station services', () => {
  it('quotes and executes hull repairs with faction discounts', () => {
    const profile = createDefaultProfile();
    profile.credits = 2000;
    profile.reputation.salvagers_guild = 100;
    const quote = quoteHullRepair(60, 100, profile);
    expect(quote.missingHull).toBe(40);
    expect(quote.discountPct).toBeGreaterThan(0);

    const res = executeHullRepair(60, 100, profile);
    expect(res.ok).toBe(true);
    expect(res.newHull).toBe(100);
    expect(profile.credits).toBeLessThan(2000);
  });

  it('decodes black box telemetry and lists market prices', () => {
    const profile = createDefaultProfile();
    const decoded = decodeBlackBoxPacket(42, profile);
    expect(decoded.bonusCredits).toBeGreaterThan(0);
    expect(quoteCryoRefuel(50, 100, profile).missingFuel).toBe(50);
    expect(getSectorMarketBoard('cinder_drift', 1234)).toHaveLength(5);
  });
});
