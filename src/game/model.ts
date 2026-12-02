import { generateSupplies, recoverSupplies } from './supplies';
import { dailySeed } from './daily';
import { scoreComponents } from './debrief';
import { createManeuverState, stepManeuvering } from './maneuvering';
import { createTractorState, stepTractorBeam } from './tractor';
import { createDockingState, stepDockingCorridor } from './docking';
import { createDefaultPower, createEmergency, powerRatio, stepEmergencies } from './systems';
import { createTargetsForCategory, generateDestructibleDebris } from './missions';
import { generateSectorLandmarks } from './sectors';
import { stepEnvironmentalEvents } from './events';
import { createSectorTraffic, stepTraffic } from './traffic';
import { createDefaultDifficulty, difficultyRewardMultiplier } from './difficulty';
import type {
  Asteroid,
  Core,
  DifficultySettings,
  EmergencyKind,
  FlightEvent,
  FlightInput,
  FlightState,
  Mission,
  MissionId,
  Phase,
  PilotProfile,
  Vec2,
} from './types';
import { computeEffectiveShipStats } from './progression';

export type {
  Asteroid,
  Core,
  FlightEvent,
  FlightInput,
  FlightState,
  Mission,
  MissionId,
  Phase,
  Vec2,
};

const PRACTICE_BASE_SEED = 30112;

export const MISSIONS: readonly Mission[] = [
  { id: 'survey', name: 'First light', subtitle: 'Survey expedition', category: 'survey', faction: 'survey_corps', sectorId: 'first_light_belt', description: 'Find six lost survey cores. A quiet sector, with room to learn.', cores: 6, optionalTargets: 2, duration: 300, asteroids: 85, spread: 260, seed: 81427, rewardCredits: 650 },
  { id: 'deep', name: 'The outer belt', subtitle: 'Deep-field expedition', category: 'salvage', faction: 'salvagers_guild', sectorId: 'outer_belt', description: 'Eight cores in a denser asteroid field. Watch your hull.', cores: 8, optionalTargets: 2, duration: 360, asteroids: 160, spread: 330, seed: 19471, rewardCredits: 950 },
  { id: 'rush', name: 'Against the dark', subtitle: 'Timed expedition', category: 'delivery', faction: 'station_authority', sectorId: 'silent_expanse', description: 'Recover six cores before the four-minute extraction window closes.', cores: 6, optionalTargets: 1, duration: 240, asteroids: 115, spread: 300, seed: 65924, rewardCredits: 1100, fragileCargo: true },
  { id: 'practice', name: 'Flight school', subtitle: 'Open-ended expedition', category: 'practice', faction: 'station_authority', sectorId: 'kepler_hub', description: 'Learn the controls, then keep going. Each safe docking opens a harder sector; practice flights have no timer or hull damage.', cores: 3, duration: 900, asteroids: 12, spread: 140, seed: PRACTICE_BASE_SEED, practice: true, rewardCredits: 250 },
  { id: 'daily', name: 'Daily frontier', subtitle: 'Daily sector', category: 'daily', faction: 'survey_corps', sectorId: 'haven_corridor', description: 'A new shared sector each UTC day. Recover seven cores in five minutes. Daily records reset with the sector.', cores: 7, optionalTargets: 2, duration: 300, asteroids: 130, spread: 300, seed: 0, rewardCredits: 1200 },
  { id: 'salvage', name: 'Cinder salvage', subtitle: 'Salvage contract', category: 'salvage', faction: 'salvagers_guild', sectorId: 'cinder_drift', description: 'Recover cargo pods, flight recorders, and damaged satellites in Cinder Drift.', cores: 6, optionalTargets: 2, duration: 330, asteroids: 120, spread: 290, seed: 44812, rewardCredits: 1050 },
  { id: 'rescue', name: 'Haven SOS', subtitle: 'Rescue mission', category: 'rescue', faction: 'rescue_authority', sectorId: 'haven_corridor', description: 'Locate stranded escape pods and tow them safely back to the docking corridor.', cores: 4, optionalTargets: 1, duration: 280, asteroids: 95, spread: 265, seed: 22914, rewardCredits: 1150 },
  { id: 'scan', name: 'Echo anomalies', subtitle: 'Scanning mission', category: 'scan', faction: 'survey_corps', sectorId: 'echo_station', description: 'Examine gravitational anomalies and map dense asteroid pockets around Echo Outpost.', cores: 6, optionalTargets: 2, duration: 340, asteroids: 110, spread: 310, seed: 77341, rewardCredits: 1100 },
  { id: 'delivery', name: 'Cryo courier', subtitle: 'Timed fragile delivery', category: 'delivery', faction: 'station_authority', sectorId: 'solstice_forge', description: 'Transport fragile cryo-samples through hazardous refinery lanes before time expires.', cores: 5, optionalTargets: 1, duration: 220, asteroids: 135, spread: 280, seed: 55109, rewardCredits: 1300, fragileCargo: true },
  { id: 'campaign', name: 'Kepler mystery', subtitle: 'Campaign sortie', category: 'campaign', faction: 'station_authority', sectorId: 'kepler_abyss', description: 'Investigate the central mystery of the Kepler Expanse across chained expedition objectives.', cores: 5, optionalTargets: 2, duration: 350, asteroids: 125, spread: 305, seed: 99813, rewardCredits: 1600 },
];

export const IDLE_INPUT: FlightInput = { thrust: 0, steer: 0, boost: false, brake: false, dock: false };
export const WORLD_RADIUS = 580;
export const DOCK_RADIUS = 23;
export const DOCK_SPEED = 12;
export const CORE_RADIUS = 11;
const PRACTICE_SECTOR_LIMIT = 20;

export interface FlightCreateOptions {
  profile?: PilotProfile;
  difficulty?: DifficultySettings;
  customMission?: Mission;
}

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

export function createFlight(
  missionId: MissionId,
  sectorSeed?: number,
  options?: FlightCreateOptions
): FlightState {
  const definition = options?.customMission ?? MISSIONS.find(m => m.id === missionId) ?? MISSIONS[0];
  const difficulty = options?.difficulty ?? createDefaultDifficulty();
  const practiceSector = definition.practice ? practiceSectorNumber(sectorSeed ?? definition.seed) : 1;
  const stats = options?.profile ? computeEffectiveShipStats(options.profile) : null;

  const baseMission = definition.id === 'daily'
    ? { ...definition, seed: sectorSeed ?? dailySeed() }
    : definition.practice
      ? {
          ...definition,
          seed: sectorSeed ?? definition.seed,
          cores: Math.min(3 + Math.floor((practiceSector - 1) / 2), 8),
          asteroids: Math.min(12 + (practiceSector - 1) * 8, 140),
          spread: Math.min(140 + (practiceSector - 1) * 10, 300),
        }
      : { ...definition, seed: sectorSeed ?? definition.seed };

  const mission: Mission = {
    ...baseMission,
    duration: baseMission.practice ? baseMission.duration : Math.round(baseMission.duration * difficulty.timerMultiplier),
    asteroids: baseMission.practice ? baseMission.asteroids : Math.round(baseMission.asteroids * difficulty.hazardIntensity),
  };

  const random = seededRandom(mission.seed);
  const cores: Core[] = mission.category && mission.category !== 'survey' && mission.category !== 'practice'
    ? createTargetsForCategory(
        mission.category,
        mission.cores,
        options?.profile || options?.customMission ? (mission.optionalTargets ?? 0) : 0,
        mission.spread,
        mission.seed,
        mission.fragileCargo
      )
    : Array.from({ length: mission.cores }, (_, id) => {
        const angle = id / mission.cores * Math.PI * 2;
        const radius = id === 0 ? 110 : mission.spread * (0.56 + random() * 0.4);
        return {
          id,
          x: Math.sin(angle) * radius,
          z: -Math.cos(angle) * radius,
          collected: false,
          kind: 'core',
          label: `Survey Core ${id + 1}`,
          optional: false,
          value: 150,
          scanned: true,
          scanProgress: 1,
          vx: 0,
          vz: 0,
        };
      });

  const asteroids: Asteroid[] = [];
  for (let attempt = 0; asteroids.length < mission.asteroids && attempt < 5000; attempt++) {
    const angle = random() * Math.PI * 2;
    const radius = 50 + random() * 440;
    const destructible = random() > 0.72;
    const asteroid: Asteroid = {
      x: Math.sin(angle) * radius,
      z: Math.cos(angle) * radius,
      radius: 3 + random() * 8,
      rotation: random() * Math.PI,
      variant: Math.floor(random() * 3),
      destructible,
      hp: destructible ? 35 : 100,
      maxHp: destructible ? 35 : 100,
      destroyed: false,
    };
    const inLaunchCorridor = Math.abs(asteroid.x) < 22 && asteroid.z < 0 && asteroid.z > -130;
    if (!inLaunchCorridor && cores.every(c => distance(c, asteroid) > asteroid.radius + 22)) {
      asteroids.push(asteroid);
    }
  }

  const maxHull = stats?.hullMax ?? 100;
  const maxFuel = stats?.fuelMax ?? 100;
  const tractorRange = stats?.tractorRange ?? 72;

  return {
    mission,
    phase: 'flying',
    position: { x: 0, z: -15 },
    velocity: { x: 0, z: 0 },
    heading: 0,
    hull: maxHull,
    maxHull,
    fuel: maxFuel,
    maxFuel,
    elapsed: 0,
    immunity: 0,
    cores,
    asteroids,
    debris: generateDestructibleDebris(mission.seed, mission.practice ? 6 : 18, mission.spread),
    landmarks: generateSectorLandmarks(mission.sectorId ?? 'first_light_belt', mission.seed),
    collected: 0,
    optionalCollected: 0,
    score: 0,
    creditsEarned: 0,
    failure: '',
    boosting: false,
    heat: 0,
    overheated: false,
    shieldTime: 0,
    shieldCooldown: 0,
    supplies: generateSupplies(cores, asteroids),
    power: createDefaultPower(),
    maneuver: createManeuverState(),
    tractor: createTractorState(tractorRange),
    docking: createDockingState(difficulty.dockingAssist),
    emergencies: [],
    envEvents: [],
    traffic: createSectorTraffic(mission.seed, mission.practice ? 4 : 8),
    flightPath: [{ x: 0, z: -15 }],
    recoveryChoice: 'pending',
    metrics: {
      damageTaken: 0,
      maxSpeed: 0,
      boostSeconds: 0,
      travelled: 0,
      nearMisses: 0,
      emergenciesRepaired: 0,
      debrisCleared: 0,
    },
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
  const base = scoreComponents(state).total;
  const optionalBonus = state.optionalCollected * 450;
  return base + optionalBonus;
}

export function primaryCoreCount(state: FlightState): number {
  return state.cores.filter(c => !c.optional).length;
}

export function canDock(state: FlightState): boolean {
  const required = primaryCoreCount(state);
  return state.collected >= required && distance(state.position) < DOCK_RADIUS && speed(state) < DOCK_SPEED;
}

export interface StepFlightOptions {
  difficulty?: DifficultySettings;
  profile?: PilotProfile;
}

export function stepFlight(
  state: FlightState,
  input: FlightInput,
  delta: number,
  options?: StepFlightOptions
): FlightEvent[] {
  if (state.phase !== 'flying' || !Number.isFinite(delta) || delta <= 0) return [];
  const dt = Math.min(delta, 0.05);
  const events: FlightEvent[] = [];
  const difficulty = options?.difficulty ?? createDefaultDifficulty();
  const stats = options?.profile ? computeEffectiveShipStats(options.profile) : null;

  state.elapsed = state.mission.practice ? state.elapsed + dt : Math.min(state.mission.duration, state.elapsed + dt);
  state.immunity = Math.max(0, state.immunity - dt);
  state.shieldTime = Math.max(0, state.shieldTime - dt);
  state.shieldCooldown = Math.max(0, state.shieldCooldown - dt);

  if (!state.mission.practice && state.elapsed >= state.mission.duration) {
    state.phase = 'failed';
    state.failure = 'The extraction window closed. Your survey cores are still out there.';
    return [{ type: 'failed' }];
  }

  // Emergencies step
  const emergencyResult = stepEmergencies(
    state.emergencies,
    Boolean(input.repair),
    dt,
    stats?.repairSpeedBonus ?? 0
  );
  for (const kind of emergencyResult.repaired) {
    state.metrics.emergenciesRepaired++;
    events.push({ type: 'repaired', kind });
  }
  if (emergencyResult.activeKinds.has('fuel_leak')) {
    state.fuel = Math.max(0, state.fuel - 4.2 * dt);
  }
  if (emergencyResult.activeKinds.has('hull_breach') && !state.mission.practice) {
    state.hull = Math.max(1, state.hull - 1.1 * dt);
  }

  // Environmental events & world traffic
  const envStep = stepEnvironmentalEvents(state, dt, difficulty.hazardIntensity);
  if (envStep.spawned) events.push({ type: 'env_event', kind: envStep.spawned });
  stepTraffic(state.traffic, dt);

  // Maneuvering & propulsion
  const engineFailureScale = emergencyResult.activeKinds.has('engine_failure') ? 0.6 : 1.0;
  const engPower = powerRatio(state.power, 'engines');
  const salPower = powerRatio(state.power, 'salvage');

  const maneuverStep = stepManeuvering(state.maneuver, input, state.velocity, state.heading, dt, {
    baseAccel: (stats?.acceleration ?? 32) * engineFailureScale,
    turnRate: stats?.turnRate ?? 1.65,
    flightAssist: difficulty.flightAssist,
    driftControlBonus: stats?.driftControlBonus ?? 0,
    enginePowerRatio: engPower,
  });
  state.heading += maneuverStep.headingDelta;
  if (maneuverStep.dashed) events.push({ type: 'dash' });
  if (maneuverStep.quickTurned) events.push({ type: 'quick_turn' });

  const thrust = clamp(input.thrust, -1, 1);
  if (state.overheated && state.heat <= 25) state.overheated = false;
  state.boosting = input.boost && thrust > 0 && state.fuel > 0 && !state.overheated;
  let boostedTime = 0;
  const boostFuelRate = 28 * (1 - (stats?.boostEfficiencyBonus ?? 0));
  if (state.boosting) {
    boostedTime = Math.min(dt, state.fuel / boostFuelRate, Math.max(0, 100 - state.heat) / 32);
    state.fuel = Math.max(0, state.fuel - boostFuelRate * boostedTime);
    state.heat = Math.min(100, state.heat + 32 * boostedTime);
    if (state.heat >= 100 - 0.00001) state.overheated = true;
  } else if (!input.boost) {
    const fuelRegen = options?.profile ? 13 + engPower * 4 : 13;
    state.fuel = Math.min(state.maxFuel, state.fuel + fuelRegen * dt);
  }
  if (!state.boosting) state.heat = Math.max(0, state.heat - 22 * dt);

  const forwardAccel = maneuverStep.forwardAccel + 49 * thrust * boostedTime;
  state.metrics.boostSeconds += boostedTime;

  const fx = Math.sin(state.heading);
  const fz = -Math.cos(state.heading);
  const rx = Math.cos(state.heading);
  const rz = Math.sin(state.heading);

  state.velocity.x += fx * forwardAccel + rx * maneuverStep.lateralAccel;
  state.velocity.z += fz * forwardAccel + rz * maneuverStep.lateralAccel;

  const drag = Math.exp(-maneuverStep.dragRate * dt);
  state.velocity.x *= drag;
  state.velocity.z *= drag;

  const shipSpeed = speed(state);
  const baseLimit = (stats?.maxSpeed ?? 62) * (0.9 + engPower * 0.3) * engineFailureScale;
  const limit = state.boosting ? baseLimit * 1.8 : baseLimit;
  if (shipSpeed > limit) {
    const targetSpeed = Math.max(limit, shipSpeed - 38 * dt);
    state.velocity.x *= targetSpeed / shipSpeed;
    state.velocity.z *= targetSpeed / shipSpeed;
  }

  const previous = { ...state.position };
  state.position.x += state.velocity.x * dt;
  state.position.z += state.velocity.z * dt;
  state.metrics.maxSpeed = Math.max(state.metrics.maxSpeed, speed(state));
  state.metrics.travelled += distance(previous, state.position);

  // Record flight path roughly every 18m
  const lastPath = state.flightPath[state.flightPath.length - 1];
  if (!lastPath || distance(lastPath, state.position) > 18) {
    state.flightPath.push({ x: Math.round(state.position.x), z: Math.round(state.position.z) });
    if (state.flightPath.length > 400) state.flightPath.shift();
  }

  // Tractor beam
  stepTractorBeam(state.tractor, state.position, state.velocity, state.cores, Boolean(input.tractor), dt, {
    salvagePowerRatio: salPower,
    tractorForceBonus: stats?.tractorForceBonus ?? 0,
    tractorRangeBonus: stats ? stats.tractorRange - 72 : 0,
  });

  // Collect cores & optional targets
  for (const core of state.cores) {
    if (core.collected) continue;
    const d = closestApproach(previous, state.position, core);
    if (core.kind === 'anomaly' && !core.scanned && d < CORE_RADIUS * 2.4) {
      core.scanProgress = Math.min(1, (core.scanProgress ?? 0) + dt * (0.9 + salPower));
      if (core.scanProgress >= 1) core.scanned = true;
    }
    if (d < CORE_RADIUS && (core.kind !== 'anomaly' || core.scanned)) {
      core.collected = true;
      if (core.optional) state.optionalCollected++;
      else state.collected++;
      events.push({ type: 'collect', id: core.id, optional: core.optional });
    }
  }

  // Landmarks discovery & animated activation
  for (const lm of state.landmarks) {
    if (!lm.discovered && distance(state.position, lm) < lm.radius + 26) {
      lm.discovered = true;
      lm.doorOpen = true;
      lm.beaconActive = true;
      lm.machineryOnline = true;
      events.push({ type: 'landmark', id: lm.id });
    }
  }

  // Destructible debris collisions
  for (const deb of state.debris) {
    if (deb.destroyed) continue;
    if (closestApproach(previous, state.position, deb) < deb.radius + 2.5) {
      deb.hp -= Math.max(15, speed(state) * 0.8);
      if (deb.hp <= 0) {
        deb.destroyed = true;
        state.metrics.debrisCleared++;
        events.push({ type: 'debris_destroyed', id: deb.id });
      }
    }
  }

  // Asteroid & boundary collisions
  if (state.immunity <= 0) {
    const collision = state.asteroids.find(a => !a.destroyed && closestApproach(previous, state.position, a) < a.radius + 2.7);
    const outOfBounds = distance(state.position) > WORLD_RADIUS;
    if (collision || outOfBounds) {
      const rawDamage = state.mission.practice || state.shieldTime > 0
        ? 0
        : outOfBounds
          ? 9
          : clamp(Math.round(speed(state) * 0.34), 9, 32);
      const damage = Math.round(rawDamage * (state.mission.practice || state.shieldTime > 0 ? 0 : difficulty.damageMultiplier));
      state.hull = Math.max(0, state.hull - damage);
      state.metrics.damageTaken += damage;
      state.immunity = 1.25;

      let nx = 1;
      let nz = 0;
      const impactSpeed = speed(state);
      if (collision) {
        const separation = distance(state.position, collision);
        nx = separation > 0.001 ? (state.position.x - collision.x) / separation : 1;
        nz = separation > 0.001 ? (state.position.z - collision.z) / separation : 0;
        state.position.x = collision.x + nx * (collision.radius + 3.4);
        state.position.z = collision.z + nz * (collision.radius + 3.4);
        state.velocity.x = nx * 16;
        state.velocity.z = nz * 16;
        if (collision.destructible && impactSpeed > 32) {
          collision.hp = (collision.hp ?? 35) - impactSpeed * 0.9;
          if (collision.hp <= 0) collision.destroyed = true;
        }
      } else {
        const radius = distance(state.position);
        nx = -state.position.x / Math.max(1, radius);
        nz = -state.position.z / Math.max(1, radius);
        state.position.x *= (WORLD_RADIUS - 2) / radius;
        state.position.z *= (WORLD_RADIUS - 2) / radius;
        state.velocity.x *= -0.4;
        state.velocity.z *= -0.4;
      }

      // Chance of triggering emergency on heavy non-practice impact
      if (damage >= 18 && !state.mission.practice && difficulty.emergencyFrequency > 0 && state.emergencies.filter(e => e.active).length < 1) {
        const kinds: EmergencyKind[] = ['engine_failure', 'fuel_leak', 'scanner_damage'];
        const chosen = kinds[Math.floor(state.elapsed) % kinds.length];
        state.emergencies.push(createEmergency(chosen, String(Math.round(state.elapsed))));
        events.push({ type: 'emergency', kind: chosen });
      }

      events.push({ type: 'impact', damage, nx, nz, speed: impactSpeed });
    }
  }

  // Interactive docking corridor
  const allPrimaryCollected = state.collected >= primaryCoreCount(state);
  stepDockingCorridor(
    state.docking,
    state.position,
    state.velocity,
    state.heading,
    allPrimaryCollected,
    dt,
    DOCK_RADIUS,
    DOCK_SPEED
  );

  if (state.hull <= 0) {
    state.phase = 'failed';
    state.failure = 'Hull integrity lost. The frontier rewards a careful approach.';
    events.push({ type: 'failed' });
  } else if (input.dock && canDock(state)) {
    state.phase = 'complete';
    state.docking.stage = 'docked';
    state.score = calculateScore(state);
    const baseCredits = state.mission.rewardCredits ?? 600;
    const bonusMult = difficultyRewardMultiplier(difficulty);
    const optionalCredits = state.optionalCollected * 320 * (1 + (stats?.salvageValueBonus ?? 0));
    state.creditsEarned = Math.round(baseCredits * bonusMult + optionalCredits + state.metrics.debrisCleared * 25);
    events.push({ type: 'complete' });
  }

  if (state.phase === 'flying') {
    for (const supply of recoverSupplies(state, previous)) {
      events.push({ type: 'supply', kind: supply.kind, id: supply.id });
    }
  }

  return events;
}

export function formatTime(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(whole / 60).toString().padStart(2, '0')}:${(whole % 60).toString().padStart(2, '0')}`;
}
