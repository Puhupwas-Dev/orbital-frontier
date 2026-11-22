import { closestApproach, distance, speed, WORLD_RADIUS, type FlightState } from './model';

export interface HazardWarning {
  severity: 'clear' | 'caution' | 'danger';
  message: string;
}

/** Predict against velocity, so drifting sideways is treated as a real hazard. */
export function assessHazards(state: FlightState): HazardWarning {
  const currentSpeed = speed(state);
  const future = {
    x: state.position.x + state.velocity.x * 1.8,
    z: state.position.z + state.velocity.z * 1.8,
  };
  if (distance(future) > WORLD_RADIUS - 10) {
    return { severity: 'danger', message: 'Sector boundary ahead · brake and turn inward' };
  }
  if (currentSpeed > 8) {
    const collision = state.asteroids.some(asteroid =>
      closestApproach(state.position, future, asteroid) < asteroid.radius + 6);
    if (collision) return { severity: 'danger', message: 'Collision course · brake or change heading' };
  }
  if (state.hull < 35) return { severity: 'caution', message: 'Hull critical · approach signals carefully' };
  if (state.overheated) return { severity: 'caution', message: 'Boost cooling · available below 25% heat' };
  return { severity: 'clear', message: 'Flight path clear' };
}
