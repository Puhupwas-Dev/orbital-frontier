import type { FlightInput, FlightState } from './types';
import { speed } from './model';

export interface AutopilotState {
  cruiseEnabled: boolean;
  targetSpeed: number;
  autoBrakeThreshold: number;
  peakGForce: number;
  currentGForce: number;
  lastSpeed: number;
}

export function createAutopilotState(): AutopilotState {
  return {
    cruiseEnabled: false,
    targetSpeed: 42,
    autoBrakeThreshold: 18,
    peakGForce: 0,
    currentGForce: 0,
    lastSpeed: 0,
  };
}

export function toggleCruiseControl(ap: AutopilotState, currentSpeed: number): boolean {
  ap.cruiseEnabled = !ap.cruiseEnabled;
  if (ap.cruiseEnabled) {
    ap.targetSpeed = Math.max(18, Math.min(68, Math.round(currentSpeed || 40)));
  }
  return ap.cruiseEnabled;
}

export function stepAutopilot(
  ap: AutopilotState,
  state: FlightState,
  manualInput: FlightInput,
  dt: number
): FlightInput {
  const spd = speed(state);
  const accel = Math.abs(spd - ap.lastSpeed) / Math.max(0.001, dt);
  ap.currentGForce = Math.round((accel / 9.81) * 100) / 100;
  ap.peakGForce = Math.max(ap.peakGForce, ap.currentGForce);
  ap.lastSpeed = spd;

  // Manual thrust or brake always overrides cruise control
  if (!ap.cruiseEnabled || Math.abs(manualInput.thrust) > 0.1 || manualInput.brake) {
    return manualInput;
  }

  const diff = ap.targetSpeed - spd;
  if (Math.abs(diff) < 2) {
    return manualInput;
  }
  if (diff > 0) {
    return { ...manualInput, thrust: Math.min(1, diff / 14) };
  }
  return { ...manualInput, brake: diff < -6, thrust: diff >= -6 ? -0.35 : 0 };
}

export function computeFlightEnvelopeStatus(state: FlightState, ap: AutopilotState): {
  regime: 'docking' | 'cruise' | 'overdrive' | 'stall_idle';
  gForceWarning: boolean;
  brakeAdvice: string;
} {
  const spd = speed(state);
  const regime =
    spd < 3
      ? 'stall_idle'
      : spd <= 15
        ? 'docking'
        : state.boosting || spd > 65
          ? 'overdrive'
          : 'cruise';
  const gForceWarning = ap.currentGForce > 4.2;
  const brakeAdvice =
    spd > 45
      ? 'High kinetic energy — begin braking 35m before station.'
      : spd > 12
        ? 'Cruise velocity nominal.'
        : 'Safe docking velocity.';
  return { regime, gForceWarning, brakeAdvice };
}
