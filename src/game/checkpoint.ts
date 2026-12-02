import { createFlight, MISSIONS, WORLD_RADIUS, type FlightState } from './model';

const KEY = 'orbital-frontier:checkpoint:v1';
type CheckpointStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function saveCheckpoint(state: FlightState, storage?: Pick<CheckpointStorage, 'setItem'>): boolean {
  if (state.phase !== 'flying' && state.phase !== 'paused') return false;
  const checkpoint = {
    version: 1, mission: state.mission.id, seed: state.mission.seed,
    position: state.position, velocity: state.velocity, heading: state.heading,
    hull: state.hull, fuel: state.fuel, heat: state.heat, overheated: state.overheated,
    elapsed: state.elapsed, immunity: state.immunity, shieldTime: state.shieldTime, shieldCooldown: state.shieldCooldown,
    recovered: state.cores.filter(core => core.collected).map(core => core.id),
    supplies: state.supplies.filter(supply => supply.collected).map(supply => supply.id),
    metrics: state.metrics,
  };
  try {
    (storage ?? localStorage).setItem(KEY, JSON.stringify(checkpoint));
    return true;
  } catch { return false; }
}

function bounded(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function ids(value: unknown, allowed: number[]): value is number[] {
  return Array.isArray(value) && new Set(value).size === value.length && value.every(id => allowed.includes(id));
}

export function readCheckpoint(storage?: Pick<CheckpointStorage, 'getItem'>): FlightState | null {
  try {
    const c = JSON.parse((storage ?? localStorage).getItem(KEY) ?? 'null');
    if (!c || c.version !== 1 || !MISSIONS.some(m => m.id === c.mission) || !bounded(c.seed, 0, 0xffffffff) || !Number.isInteger(c.seed)) return null;
    const state = createFlight(c.mission, c.seed);
    if (!bounded(c.position?.x, -WORLD_RADIUS, WORLD_RADIUS) || !bounded(c.position?.z, -WORLD_RADIUS, WORLD_RADIUS) ||
      Math.hypot(c.position.x, c.position.z) > WORLD_RADIUS ||
      !bounded(c.velocity?.x, -120, 120) || !bounded(c.velocity?.z, -120, 120) ||
      !bounded(c.heading, -1000000, 1000000) || !bounded(c.hull, 0.01, 100) ||
      !bounded(c.fuel, 0, 100) || !bounded(c.heat, 0, 100) || typeof c.overheated !== 'boolean' ||
      !bounded(c.elapsed, 0, state.mission.practice ? 86400 : state.mission.duration - 0.001) ||
      !bounded(c.shieldTime, 0, 2.5) || !bounded(c.shieldCooldown, 0, 12) ||
      !bounded(c.immunity, 0, 1.25) ||
      !ids(c.recovered, state.cores.map(core => core.id)) || !ids(c.supplies, state.supplies.map(supply => supply.id))) return null;
    const metrics = c.metrics;
    if (!metrics || ![metrics.damageTaken, metrics.maxSpeed, metrics.boostSeconds, metrics.travelled].every(n => bounded(n, 0, 10000000))) return null;
    state.position = { x: c.position.x, z: c.position.z };
    state.velocity = { x: c.velocity.x, z: c.velocity.z };
    state.heading = c.heading;
    state.hull = c.hull;
    state.fuel = c.fuel;
    state.heat = c.heat;
    state.overheated = c.overheated;
    state.elapsed = c.elapsed;
    state.shieldTime = c.shieldTime;
    state.shieldCooldown = c.shieldCooldown;
    state.immunity = c.immunity;
    state.metrics = {
      damageTaken: metrics.damageTaken,
      maxSpeed: metrics.maxSpeed,
      boostSeconds: metrics.boostSeconds,
      travelled: metrics.travelled,
      nearMisses: bounded(metrics.nearMisses, 0, 100000) ? metrics.nearMisses : 0,
      emergenciesRepaired: bounded(metrics.emergenciesRepaired, 0, 100000) ? metrics.emergenciesRepaired : 0,
      debrisCleared: bounded(metrics.debrisCleared, 0, 100000) ? metrics.debrisCleared : 0,
    };
    state.cores.forEach(core => { core.collected = c.recovered.includes(core.id); });
    state.supplies.forEach(supply => { supply.collected = c.supplies.includes(supply.id); });
    state.collected = c.recovered.length;
    state.phase = 'paused';
    return state;
  } catch { return null; }
}

export function clearCheckpoint(storage?: Pick<CheckpointStorage, 'removeItem'>): void {
  try { (storage ?? localStorage).removeItem(KEY); } catch { /* Clearing a checkpoint is best-effort. */ }
}
