import type { FlightInput, ManeuverState, Vec2 } from './types';

export function createManeuverState(): ManeuverState {
  return {
    bankAngle: 0,
    rollAngle: 0,
    driftFactor: 0,
    dashCooldown: 0,
    dashTimer: 0,
    quickTurnTimer: 0,
    brakingIntensity: 0,
    lateralThrust: 0,
  };
}

export interface ManeuverStepResult {
  forwardAccel: number;
  lateralAccel: number;
  headingDelta: number;
  dashed: boolean;
  quickTurned: boolean;
  dragRate: number;
}

export function stepManeuvering(
  maneuver: ManeuverState,
  input: FlightInput,
  velocity: Vec2,
  heading: number,
  dt: number,
  options: {
    baseAccel: number;
    turnRate: number;
    flightAssist: boolean;
    driftControlBonus?: number;
    enginePowerRatio: number;
  }
): ManeuverStepResult {
  const steer = Math.max(-1, Math.min(1, input.steer));
  const thrust = Math.max(-1, Math.min(1, input.thrust));
  const strafe = Math.max(-1, Math.min(1, input.strafe ?? 0));
  const roll = Math.max(-1, Math.min(1, input.roll ?? 0));

  maneuver.dashCooldown = Math.max(0, maneuver.dashCooldown - dt);
  maneuver.dashTimer = Math.max(0, maneuver.dashTimer - dt);
  maneuver.quickTurnTimer = Math.max(0, maneuver.quickTurnTimer - dt);
  maneuver.lateralThrust = strafe;

  let dashed = false;
  if (input.dash && maneuver.dashCooldown <= 0) {
    maneuver.dashTimer = 0.24;
    maneuver.dashCooldown = 2.6;
    dashed = true;
  }

  let quickTurned = false;
  let headingDelta = steer * options.turnRate * dt;
  if (input.quickTurn && maneuver.quickTurnTimer <= 0) {
    maneuver.quickTurnTimer = 0.45;
    headingDelta += Math.PI;
    quickTurned = true;
  }

  // Smooth banking proportional to steering & forward velocity
  const speedMag = Math.hypot(velocity.x, velocity.z);
  const targetBank = -steer * (0.28 + Math.min(0.32, speedMag / 160));
  maneuver.bankAngle += (targetBank - maneuver.bankAngle) * Math.min(1, dt * 8.5);

  if (Math.abs(roll) > 0.05) {
    maneuver.rollAngle = ((maneuver.rollAngle + roll * 3.1 * dt + Math.PI) % (Math.PI * 2)) - Math.PI;
  } else {
    maneuver.rollAngle += (0 - maneuver.rollAngle) * Math.min(1, dt * 4.5);
  }

  // Drift factor: angle between ship heading and velocity vector
  if (speedMag > 4) {
    const forwardX = Math.sin(heading);
    const forwardZ = -Math.cos(heading);
    const dot = (velocity.x * forwardX + velocity.z * forwardZ) / speedMag;
    maneuver.driftFactor = Math.max(0, Math.min(1, 1 - Math.abs(dot)));
  } else {
    maneuver.driftFactor = 0;
  }

  const targetBrake = input.brake ? 1 : 0;
  maneuver.brakingIntensity += (targetBrake - maneuver.brakingIntensity) * Math.min(1, dt * 10);

  const powerScale = 0.75 + options.enginePowerRatio * 0.65;
  const dashBoost = maneuver.dashTimer > 0 ? 95 : 0;
  const forwardAccel = (options.baseAccel * thrust * powerScale + dashBoost) * dt;
  const lateralAccel = (options.baseAccel * 0.62 * strafe * powerScale) * dt;

  const driftGrip = options.flightAssist ? 1.25 + (options.driftControlBonus ?? 0) : 0.42;
  const dragRate = input.brake ? 5.2 : thrust === 0 && Math.abs(strafe) < 0.05 ? driftGrip : 0.38;

  return {
    forwardAccel,
    lateralAccel,
    headingDelta,
    dashed,
    quickTurned,
    dragRate,
  };
}
