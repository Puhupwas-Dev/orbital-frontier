import type { Core, SalvageKind } from './types';

export interface CargoManifestItem {
  id: number;
  kind: SalvageKind;
  label: string;
  massTons: number;
  integrity: number;
  fragile: boolean;
  appraisedValue: number;
  optional: boolean;
}

export interface CargoBayState {
  capacity: number;
  items: CargoManifestItem[];
  stabilizerActive: boolean;
}

export function createCargoBay(capacity = 6): CargoBayState {
  return {
    capacity: Math.max(2, capacity),
    items: [],
    stabilizerActive: false,
  };
}

export function loadCargoItem(bay: CargoBayState, core: Core): { ok: boolean; reason?: string } {
  if (bay.items.length >= bay.capacity) {
    return { ok: false, reason: 'Cargo bay at maximum capacity. Jettison optional items or upgrade racks.' };
  }
  if (bay.items.some(i => i.id === core.id)) {
    return { ok: false, reason: 'Item already secured in cargo bay.' };
  }
  const kind = core.kind ?? 'core';
  const massTons = core.mass ?? (kind === 'cargo' || kind === 'satellite' ? 2.4 : 1.4);
  bay.items.push({
    id: core.id,
    kind,
    label: core.label ?? `Salvage Item #${core.id + 1}`,
    massTons,
    integrity: core.integrity ?? 100,
    fragile: Boolean(core.fragile),
    appraisedValue: core.value ?? 180,
    optional: Boolean(core.optional),
  });
  return { ok: true };
}

export function jettisonCargoItem(bay: CargoBayState, itemId: number): CargoManifestItem | null {
  const idx = bay.items.findIndex(i => i.id === itemId);
  if (idx < 0) return null;
  const [removed] = bay.items.splice(idx, 1);
  return removed;
}

export function applyImpactToCargo(bay: CargoBayState, impactDamage: number): number {
  if (impactDamage <= 0) return 0;
  let degradedCount = 0;
  const damping = bay.stabilizerActive ? 0.45 : 1.0;
  for (const item of bay.items) {
    if (!item.fragile) continue;
    const loss = Math.round(impactDamage * 0.75 * damping);
    item.integrity = Math.max(10, item.integrity - loss);
    degradedCount++;
  }
  return degradedCount;
}

export function computeCargoMassPenalty(bay: CargoBayState): number {
  const totalMass = bay.items.reduce((acc, i) => acc + i.massTons, 0);
  // Returns acceleration multiplier between 0.78 and 1.0
  return Math.max(0.78, Math.round((1 - totalMass * 0.008) * 1000) / 1000);
}

export function appraiseCargoManifest(bay: CargoBayState): {
  totalValue: number;
  totalMass: number;
  averageIntegrity: number;
} {
  if (bay.items.length === 0) {
    return { totalValue: 0, totalMass: 0, averageIntegrity: 100 };
  }
  let totalValue = 0;
  let totalMass = 0;
  let integritySum = 0;
  for (const item of bay.items) {
    const conditionMult = item.integrity / 100;
    totalValue += Math.round(item.appraisedValue * conditionMult);
    totalMass += item.massTons;
    integritySum += item.integrity;
  }
  return {
    totalValue,
    totalMass: Math.round(totalMass * 10) / 10,
    averageIntegrity: Math.round(integritySum / bay.items.length),
  };
}
