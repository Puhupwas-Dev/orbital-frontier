import { generateSupplies, recoverSupplies, type Supply } from './supplies';
import { dailySeed } from './daily';
import { scoreComponents } from './debrief';

export type MissionId = 'survey' | 'deep' | 'rush' | 'practice' | 'daily';
export type Phase = 'flying' | 'paused' | 'complete' | 'failed';
export interface Vec2 { x: number; z: number }
export interface FlightInput { thrust: number; steer: number; boost: boolean; brake: boolean; dock: boolean }
export interface Asteroid extends Vec2 { radius: number; rotation: number; variant: number }
export interface Core extends Vec2 { id: number; collected: boolean }
export interface Mission {
  id: MissionId;
  name: string;
  subtitle: string;
  description: string;
  cores: number;
  duration: number;
  asteroids: number;
  spread: number;
  seed: number;
  practice?: boolean;
}
export interface FlightState {
  mission: Mission;
  phase: Phase;
  position: Vec2;
  velocity: Vec2;
  heading: number;
  hull: number;
  fuel: number;
  elapsed: number;
  immunity: number;
  cores: Core[];
  asteroids: Asteroid[];
  collected: number;
  score: number;
  failure: string;
  boosting: boolean;
  heat: number;
  overheated: boolean;
  shieldTime: number;
  shieldCooldown: number;
  supplies: Supply[];
  metrics: { damageTaken: number; maxSpeed: number; boostSeconds: number; travelled: number };
}
export type FlightEvent = { type: 'collect'; id: number } | { type: 'supply'; kind: Supply['kind']; id: number } | { type: 'impact'; damage: number } | { type: 'complete' | 'failed' };
const PRACTICE_BASE_SEED = 30112;

export const MISSIONS: readonly Mission[] = [
  { id: 'survey', name: 'First light', subtitle: 'Survey expedition', description: 'Find six lost survey cores. A quiet sector, with room to learn.', cores: 6, duration: 300, asteroids: 85, spread: 260, seed: 81427 },
  { id: 'deep', name: 'The outer belt', subtitle: 'Deep-field expedition', description: 'Eight cores in a denser asteroid field. Watch your hull.', cores: 8, duration: 360, asteroids: 160, spread: 330, seed: 19471 },
  { id: 'rush', name: 'Against the dark', subtitle: 'Timed expedition', description: 'Recover six cores before the four-minute extraction window closes.', cores: 6, duration: 240, asteroids: 115, spread: 300, seed: 65924 },
  { id: 'practice', name: 'Flight school', subtitle: 'Open-ended expedition', description: 'Learn the controls, then keep going. Each safe docking opens a harder sector; practice flights have no timer or hull damage.', cores: 3, duration: 900, asteroids: 12, spread: 140, seed: PRACTICE_BASE_SEED, practice: true },
  { id: 'daily', name: 'Daily frontier', subtitle: 'Daily sector', description: 'A new shared sector each UTC day. Recover seven cores in five minutes. Daily records reset with the sector.', cores: 7, duration: 300, asteroids: 130, spread: 300, seed: 0 },
];

export const IDLE_INPUT: FlightInput = { thrust: 0, steer: 0, boost: false, brake: false, dock: false };
export const WORLD_RADIUS = 580;
export const DOCK_RADIUS = 23;
export const DOCK_SPEED = 12;
export const CORE_RADIUS = 11;
const PRACTICE_SECTOR_LIMIT = 20;

export function practiceSectorNumber(seed: number): number {
  const sector = (seed >>> 0) - PRACTICE_BASE_SEED;
  return sector >= 0 && sector < PRACTICE_SECTOR_LIMIT ? sector + 1 : 1;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function seededRandom(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = Math.imul(value ^ value >>> 15, 1 | value);
    t ^= t + Math.imul(t ^ t >>> 7, 61 | t);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export function distance(a: Vec2, b: Vec2 = { x: 0, z: 0 }): number {
  return Math.hypot(a.x - b.x, a.z - b.z);
}

export function speed(state: FlightState): number {
  return Math.hypot(state.velocity.x, state.velocity.z);
}

export function createFlight(missionId: MissionId, sectorSeed?: number): FlightState {
  const definition = MISSIONS.find(m => m.id === missionId) ?? MISSIONS[0];
  const practiceSector = definition.practice ? practiceSectorNumber(sectorSeed ?? definition.seed) : 1;
  const mission = definition.id === 'daily'
    ? { ...definition, seed: sectorSeed ?? dailySeed() }
    : definition.practice
      ? {
          ...definition,
          seed: sectorSeed ?? definition.seed,
          cores: Math.min(3 + Math.floor((practiceSector - 1) / 2), 8),
          asteroids: Math.min(12 + (practiceSector - 1) * 8, 140),
          spread: Math.min(140 + (practiceSector - 1) * 10, 300),
        }
      : definition;
  const random = seededRandom(mission.seed);
  const cores: Core[] = Array.from({ length: mission.cores }, (_, id) => {
    const angle = id / mission.cores * Math.PI * 2;
    const radius = id === 0 ? 110 : mission.spread * (0.56 + random() * 0.4);
    return { id, x: Math.sin(angle) * radius, z: -Math.cos(angle) * radius, collected: false };
  });
  const asteroids: Asteroid[] = [];
  // Leave room around the launch route, station, and first core approach.
  for (let attempt = 0; asteroids.length < mission.asteroids && attempt < 5000; attempt++) {
    const angle = random() * Math.PI * 2;
    const radius = 50 + random() * 440;
    const asteroid = { x: Math.sin(angle) * radius, z: Math.cos(angle) * radius, radius: 3 + random() * 8, rotation: random() * Math.PI, variant: Math.floor(random() * 3) };
    const inLaunchCorridor = Math.abs(asteroid.x) < 22 && asteroid.z < 0 && asteroid.z > -130;
    if (!inLaunchCorridor && cores.every(c => distance(c, asteroid) > asteroid.radius + 22)) asteroids.push(asteroid);
  }
  return {
    mission, phase: 'flying', position: { x: 0, z: -15 }, velocity: { x: 0, z: 0 }, heading: 0,
    hull: 100, fuel: 100, elapsed: 0, immunity: 0, cores, asteroids, collected: 0, score: 0, failure: '', boosting: false,
    heat: 0, overheated: false,
    shieldTime: 0, shieldCooldown: 0,
    supplies: generateSupplies(cores, asteroids),
    metrics: { damageTaken: 0, maxSpeed: 0, boostSeconds: 0, travelled: 0 },
  };
}

export function advancePracticeSector(state: FlightState): FlightState | null {
  if (!state.mission.practice || state.phase !== 'complete') return null;
  const currentSector = practiceSectorNumber(state.mission.seed);
  const nextSector = currentSector === PRACTICE_SECTOR_LIMIT ? 1 : currentSector + 1;
  const seed = PRACTICE_BASE_SEED + nextSector - 1;
  const next = createFlight('practice', seed);
  next.elapsed = state.elapsed;
  next.hull = state.hull;
  next.fuel = state.fuel;
  next.heat = state.heat;
  next.overheated = state.overheated;
  next.metrics = { ...state.metrics };
  return next;
}

export function closestApproach(start: Vec2, end: Vec2, target: Vec2): number {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const squareLength = dx * dx + dz * dz;
  const t = squareLength === 0 ? 0 : clamp(((target.x - start.x) * dx + (target.z - start.z) * dz) / squareLength, 0, 1);
  return Math.hypot(start.x + dx * t - target.x, start.z + dz * t - target.z);
}

export function calculateScore(state: FlightState): number {
  return scoreComponents(state).total;
}

export function canDock(state: FlightState): boolean {
  return state.collected === state.mission.cores && distance(state.position) < DOCK_RADIUS && speed(state) < DOCK_SPEED;
}

export function stepFlight(state: FlightState, input: FlightInput, delta: number): FlightEvent[] {
  if (state.phase !== 'flying' || !Number.isFinite(delta) || delta <= 0) return [];
  const dt = Math.min(delta, 0.05);
  const events: FlightEvent[] = [];
  state.elapsed = state.mission.practice ? state.elapsed + dt : Math.min(state.mission.duration, state.elapsed + dt);
  state.immunity = Math.max(0, state.immunity - dt);
  state.shieldTime = Math.max(0, state.shieldTime - dt);
  state.shieldCooldown = Math.max(0, state.shieldCooldown - dt);
  if (!state.mission.practice && state.elapsed >= state.mission.duration) {
    state.phase = 'failed';
    state.failure = 'The extraction window closed. Your survey cores are still out there.';
    return [{ type: 'failed' }];
  }
  const thrust = clamp(input.thrust, -1, 1);
  const steer = clamp(input.steer, -1, 1);
  state.heading += steer * 1.65 * dt;
  if (state.overheated && state.heat <= 25) state.overheated = false;
  state.boosting = input.boost && thrust > 0 && state.fuel > 0 && !state.overheated;
  let boostedTime = 0;
  if (state.boosting) {
    boostedTime = Math.min(dt, state.fuel / 28, Math.max(0, 100 - state.heat) / 32);
    state.fuel = Math.max(0, state.fuel - 28 * boostedTime);
    state.heat = Math.min(100, state.heat + 32 * boostedTime);
    if (state.heat >= 100 - 0.00001) state.overheated = true;
  } else if (!input.boost) {
    state.fuel = Math.min(100, state.fuel + 13 * dt);
  }
  if (!state.boosting) state.heat = Math.max(0, state.heat - 22 * dt);
  const acceleration = 32 * thrust * dt + 49 * thrust * boostedTime;
  state.metrics.boostSeconds += boostedTime;
  state.velocity.x += Math.sin(state.heading) * acceleration;
  state.velocity.z -= Math.cos(state.heading) * acceleration;
  const drag = Math.exp(-(input.brake ? 5 : thrust === 0 ? 1.25 : 0.4) * dt);
  state.velocity.x *= drag;
  state.velocity.z *= drag;
  const shipSpeed = speed(state);
  const limit = state.boosting ? 112 : 62;
  if (shipSpeed > limit) {
    // Ease excess speed down when boost ends instead of cutting it abruptly.
    const targetSpeed = Math.max(limit, shipSpeed - 38 * dt);
    state.velocity.x *= targetSpeed / shipSpeed;
    state.velocity.z *= targetSpeed / shipSpeed;
  }
  const previous = { ...state.position };
  state.position.x += state.velocity.x * dt;
  state.position.z += state.velocity.z * dt;
  state.metrics.maxSpeed = Math.max(state.metrics.maxSpeed, speed(state));
  state.metrics.travelled += distance(previous, state.position);
  for (const core of state.cores) {
    if (!core.collected && closestApproach(previous, state.position, core) < CORE_RADIUS) {
      core.collected = true;
      state.collected++;
      events.push({ type: 'collect', id: core.id });
    }
  }
  if (state.immunity <= 0) {
    const collision = state.asteroids.find(a => closestApproach(previous, state.position, a) < a.radius + 2.7);
    const outOfBounds = distance(state.position) > WORLD_RADIUS;
    if (collision || outOfBounds) {
      const damage = state.mission.practice || state.shieldTime > 0 ? 0 : outOfBounds ? 9 : clamp(Math.round(speed(state) * 0.34), 9, 32);
      state.hull = Math.max(0, state.hull - damage);
      state.metrics.damageTaken += damage;
      state.immunity = 1.25;
      if (collision) {
        const separation = distance(state.position, collision);
        const nx = separation > 0.001 ? (state.position.x - collision.x) / separation : 1;
        const nz = separation > 0.001 ? (state.position.z - collision.z) / separation : 0;
        state.position.x = collision.x + nx * (collision.radius + 3.4);
        state.position.z = collision.z + nz * (collision.radius + 3.4);
        state.velocity.x = nx * 16;
        state.velocity.z = nz * 16;
      } else {
        const radius = distance(state.position);
        state.position.x *= (WORLD_RADIUS - 2) / radius;
        state.position.z *= (WORLD_RADIUS - 2) / radius;
        state.velocity.x *= -0.4;
        state.velocity.z *= -0.4;
      }
      events.push({ type: 'impact', damage });
    }
  }
  if (state.hull <= 0) {
    state.phase = 'failed';
    state.failure = 'Hull integrity lost. The frontier rewards a careful approach.';
    events.push({ type: 'failed' });
  } else if (input.dock && canDock(state)) {
    state.phase = 'complete';
    state.score = calculateScore(state);
    events.push({ type: 'complete' });
  }
  if (state.phase === 'flying') {
    for (const supply of recoverSupplies(state, previous)) events.push({ type: 'supply', kind: supply.kind, id: supply.id });
  }
  return events;
}

export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60).toString().padStart(2, '0')}:${(whole % 60).toString().padStart(2, '0')}`;
}
