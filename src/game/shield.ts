import type { FlightState } from './model';

export const SHIELD_COST = 25;
export const SHIELD_DURATION = 2.5;
export const SHIELD_COOLDOWN = 12;

export function activateShield(state: FlightState): boolean {
  if (state.phase !== 'flying' || state.shieldCooldown > 0 || state.fuel < SHIELD_COST) return false;
  state.fuel -= SHIELD_COST;
  state.shieldTime = SHIELD_DURATION;
  state.shieldCooldown = SHIELD_COOLDOWN;
  return true;
}

export function shieldStatus(state: FlightState): string {
  if (state.shieldTime > 0) return 'Shield active';
  if (state.shieldCooldown > 0) return `Shield · ${Math.ceil(state.shieldCooldown)}s`;
  if (state.fuel < SHIELD_COST) return 'Shield · needs 25% reserve';
  return 'Shield ready [F]';
}
