import { describe, expect, it } from 'vitest';
import { applyImpactToCargo, appraiseCargoManifest, computeCargoMassPenalty, createCargoBay, jettisonCargoItem, loadCargoItem } from '../../src/game/cargo_manifest';

describe('cargo manifest', () => {
  it('loads, appraises, damps fragile impacts, and jettisons cargo', () => {
    const bay = createCargoBay(3);
    bay.stabilizerActive = true;
    const res1 = loadCargoItem(bay, { id: 0, x: 0, z: 0, collected: true, kind: 'research', fragile: true, integrity: 100, value: 300 });
    const res2 = loadCargoItem(bay, { id: 1, x: 0, z: 0, collected: true, kind: 'cargo', fragile: false, integrity: 100, value: 200 });
    expect(res1.ok).toBe(true);
    expect(res2.ok).toBe(true);
    expect(computeCargoMassPenalty(bay)).toBeLessThan(1);

    const degraded = applyImpactToCargo(bay, 20);
    expect(degraded).toBe(1);
    const appraisal = appraiseCargoManifest(bay);
    expect(appraisal.totalValue).toBeGreaterThan(350);

    const removed = jettisonCargoItem(bay, 1);
    expect(removed?.id).toBe(1);
  });
});
