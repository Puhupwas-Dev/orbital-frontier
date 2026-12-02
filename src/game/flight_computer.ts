import type { Asteroid, FlightState, Vec2 } from './types';
import { distance, speed } from './model';

export interface FlightComputerReadout {
  stoppingDistanceMeters: number;
  etaToStationSeconds: number;
  recommendedBrakeDistance: number;
  fuelSufficientForReturn: boolean;
  avoidanceVector: Vec2 | null;
}

export function computeStoppingDistance(currentSpeed: number, brakeDrag = 5.2): number {
  if (currentSpeed <= 0.1) return 0;
  return Math.round((currentSpeed / brakeDrag) * 10) / 10;
}

export function computeFlightComputer(state: FlightState): FlightComputerReadout {
  const spd = speed(state);
  const distToStation = distance(state.position);
  const stoppingDistanceMeters = computeStoppingDistance(spd);
  const etaToStationSeconds = spd > 1 ? Math.round((distToStation / spd) * 10) / 10 : Infinity;
  const recommendedBrakeDistance = Math.max(25, stoppingDistanceMeters + 14);
  const fuelSufficientForReturn = state.fuel >= Math.min(40, distToStation * 0.08);

  let nearest: Asteroid | null = null;
  let nearestDist = Infinity;
  for (const a of state.asteroids) {
    if (a.destroyed) continue;
    const d = Math.hypot(a.x - state.position.x, a.z - state.position.z) - a.radius;
    if (d < 28 && d < nearestDist) {
      nearest = a;
      nearestDist = d;
    }
  }

  let avoidanceVector: Vec2 | null = null;
  if (nearest) {
    const dx = state.position.x - nearest.x;
    const dz = state.position.z - nearest.z;
    const len = Math.max(0.001, Math.hypot(dx, dz));
    avoidanceVector = { x: dx / len, z: dz / len };
  }

  return {
    stoppingDistanceMeters,
    etaToStationSeconds,
    recommendedBrakeDistance,
    fuelSufficientForReturn,
    avoidanceVector,
  };
}
