import type { DockingCorridorState, Vec2 } from './types';

export const CORRIDOR_LENGTH = 52;
export const CORRIDOR_HALF_WIDTH = 11;
export const CORRIDOR_ANGLE_TOLERANCE = 0.55; // radians

export function createDockingState(assistActive = true): DockingCorridorState {
  return {
    inCorridor: false,
    aligned: false,
    assistActive,
    lateralError: 0,
    angleError: 0,
    distanceToPad: 0,
    approachSpeed: 0,
    stage: 'away',
  };
}

function normalizeAngle(angle: number): number {
  let a = angle % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function stepDockingCorridor(
  docking: DockingCorridorState,
  position: Vec2,
  velocity: Vec2,
  heading: number,
  allObjectivesComplete: boolean,
  dt: number,
  dockRadius: number,
  dockMaxSpeed: number
): void {
  const dist = Math.hypot(position.x, position.z);
  const spd = Math.hypot(velocity.x, velocity.z);
  docking.distanceToPad = dist;
  docking.approachSpeed = spd;

  // Corridor extends along +Z / -Z approach lane toward station center (0, 0)
  // Ideal approach is facing the station (heading toward origin)
  const angleToStation = Math.atan2(-position.x, position.z);
  const angleError = Math.abs(normalizeAngle(heading - angleToStation));
  docking.angleError = angleError;
  docking.lateralError = Math.abs(position.x);

  const inApproachZone = dist <= CORRIDOR_LENGTH && position.z <= 12;
  docking.inCorridor = inApproachZone;
  docking.aligned = docking.lateralError <= CORRIDOR_HALF_WIDTH && angleError <= CORRIDOR_ANGLE_TOLERANCE;

  if (!allObjectivesComplete || dist > CORRIDOR_LENGTH * 1.4) {
    docking.stage = 'away';
    return;
  }

  if (dist <= dockRadius && spd <= dockMaxSpeed && (docking.aligned || docking.assistActive)) {
    docking.stage = 'ready';
  } else if (docking.inCorridor && docking.aligned) {
    docking.stage = 'aligned';
  } else {
    docking.stage = 'approach';
  }

  // Optional docking assist gently centers ship & damps lateral velocity inside corridor
  if (docking.assistActive && allObjectivesComplete && inApproachZone && dist > 3) {
    const lateralCorrection = -position.x * 0.45 * dt;
    velocity.x += lateralCorrection;
    if (spd > dockMaxSpeed * 0.9) {
      const damp = Math.exp(-1.4 * dt);
      velocity.x *= damp;
      velocity.z *= damp;
    }
  }
}

export function dockingGuidanceText(docking: DockingCorridorState, readyToDock: boolean): string {
  if (readyToDock) return 'Docking corridor locked — press Dock to complete';
  if (docking.stage === 'away') return 'Return toward the station landing corridor';
  if (!docking.aligned) {
    return docking.lateralError > CORRIDOR_HALF_WIDTH
      ? `Center approach (${Math.round(docking.lateralError)} m off-axis)`
      : 'Align nose toward station beacon';
  }
  if (docking.approachSpeed > 12) return `Aligned — reduce speed below 12 m/s (${Math.round(docking.approachSpeed)} m/s)`;
  return `Corridor aligned · ${Math.round(docking.distanceToPad)} m to pad`;
}
