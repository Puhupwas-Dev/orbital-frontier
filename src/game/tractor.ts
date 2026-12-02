import type { Core, TractorState, Vec2 } from './types';

export function createTractorState(maxRange = 72): TractorState {
  return {
    active: false,
    lockedTargetId: null,
    distance: 0,
    tension: 0,
    pulling: false,
    maxRange,
    heatLoad: 0,
  };
}

export function findNearestTractorTarget(
  position: Vec2,
  cores: Core[],
  maxRange: number
): { core: Core; distance: number } | null {
  let best: { core: Core; distance: number } | null = null;
  for (const core of cores) {
    if (core.collected) continue;
    const d = Math.hypot(core.x - position.x, core.z - position.z);
    if (d <= maxRange && (!best || d < best.distance)) {
      best = { core, distance: d };
    }
  }
  return best;
}

export function stepTractorBeam(
  tractor: TractorState,
  shipPos: Vec2,
  shipVel: Vec2,
  cores: Core[],
  engaged: boolean,
  dt: number,
  options: {
    salvagePowerRatio: number;
    tractorForceBonus?: number;
    tractorRangeBonus?: number;
  }
): { pulledId: number | null; fragileDamaged: boolean; heatDelta: number } {
  const effectiveRange = tractor.maxRange + (options.tractorRangeBonus ?? 0) + options.salvagePowerRatio * 24;
  if (!engaged) {
    tractor.active = false;
    tractor.pulling = false;
    tractor.lockedTargetId = null;
    tractor.tension = Math.max(0, tractor.tension - dt * 1.8);
    tractor.heatLoad = Math.max(0, tractor.heatLoad - dt * 15);
    return { pulledId: null, fragileDamaged: false, heatDelta: 0 };
  }

  let target = tractor.lockedTargetId !== null
    ? cores.find(c => c.id === tractor.lockedTargetId && !c.collected) ?? null
    : null;

  if (!target) {
    const nearest = findNearestTractorTarget(shipPos, cores, effectiveRange);
    target = nearest ? nearest.core : null;
  }

  if (!target) {
    tractor.active = true;
    tractor.pulling = false;
    tractor.lockedTargetId = null;
    tractor.distance = 0;
    tractor.tension = Math.max(0, tractor.tension - dt * 1.5);
    tractor.heatLoad = Math.min(100, tractor.heatLoad + dt * 4);
    return { pulledId: null, fragileDamaged: false, heatDelta: dt * 2 };
  }

  const dx = shipPos.x - target.x;
  const dz = shipPos.z - target.z;
  const dist = Math.hypot(dx, dz);

  if (dist > effectiveRange * 1.18) {
    tractor.lockedTargetId = null;
    tractor.pulling = false;
    tractor.tension = 0;
    return { pulledId: null, fragileDamaged: false, heatDelta: 0 };
  }

  tractor.active = true;
  tractor.pulling = true;
  tractor.lockedTargetId = target.id;
  tractor.distance = dist;

  const nx = dist > 0.001 ? dx / dist : 0;
  const nz = dist > 0.001 ? dz / dist : 0;

  const mass = target.mass ?? 1;
  const powerMult = 0.7 + options.salvagePowerRatio * 0.9 + (options.tractorForceBonus ?? 0);
  const pullSpeed = (26 * powerMult) / Math.max(0.6, mass);

  const tvx = (target.vx ?? 0) * 0.92 + nx * pullSpeed * dt * 12;
  const tvz = (target.vz ?? 0) * 0.92 + nz * pullSpeed * dt * 12;
  target.vx = Math.max(-42, Math.min(42, tvx));
  target.vz = Math.max(-42, Math.min(42, tvz));
  target.x += target.vx * dt;
  target.z += target.vz * dt;

  // Momentum transfer to ship (slight tug)
  shipVel.x -= nx * (1.8 / Math.max(0.5, mass)) * dt;
  shipVel.z -= nz * (1.8 / Math.max(0.5, mass)) * dt;

  // Tension rises if ship moves away fast while tethered
  const relSpeed = Math.hypot(shipVel.x - target.vx, shipVel.z - target.vz);
  const targetTension = Math.max(0, Math.min(1, (relSpeed - 12) / 45 + (dist / effectiveRange) * 0.35));
  tractor.tension += (targetTension - tractor.tension) * Math.min(1, dt * 6);
  tractor.heatLoad = Math.min(100, tractor.heatLoad + dt * (8 - options.salvagePowerRatio * 3));

  let fragileDamaged = false;
  if (target.fragile && tractor.tension > 0.82) {
    target.integrity = Math.max(0, (target.integrity ?? 100) - dt * 18);
    fragileDamaged = true;
  }

  return {
    pulledId: target.id,
    fragileDamaged,
    heatDelta: dt * 5,
  };
}
