import type {
  Core,
  DestructibleDebris,
  Mission,
  MissionCategory,
  MissionId,
  PilotProfile,
  SalvageKind,
} from './types';
import { seededRandom } from './model';
import { dailySeed } from './daily';
import { getSector } from './sectors';

export interface ContractOffer {
  id: string;
  mission: Mission;
  chainTitle?: string;
  encounterNote?: string;
}

const SALVAGE_LABELS: Record<SalvageKind, string[]> = {
  core: ['Survey Core', 'Telemetry Beacon', 'Orbital Probe'],
  cargo: ['Pressurized Cargo Pod', 'Refined Alloy Crate', 'Station Supply Container'],
  research: ['Cryo-Sample Array', 'Spectrometer Module', 'Zero-G Bio-Lab'],
  recorder: ['Flight Black Box', 'Encrypted Nav Recorder', 'Cockpit Telemetry Vault'],
  satellite: ['Damaged Relay Sat', 'Weather Array Unit', 'Solar Comm Dish'],
  optional_relic: ['Prototype Thruster Coil', 'Pre-Collapse Data Core', 'Guild Titanium Vault'],
  escape_pod: ['Stranded Escape Pod', 'Pilot Life-Pod', 'Distress Capsule'],
  anomaly: ['Gravitational Anomaly', 'Harmonic Echo Node', 'Subspace Shear Signature'],
};

export function generateMissionContracts(profile: PilotProfile, sectorId = 'first_light_belt'): ContractOffer[] {
  const sector = getSector(sectorId);
  const baseSeed = sector.seed + profile.totalContracts * 137;
  const rand = seededRandom(baseSeed);
  const hazardScale = sector.hazardLevel;

  const contracts: ContractOffer[] = [
    {
      id: `contract_salvage_${sector.id}`,
      mission: {
        id: 'salvage',
        name: `${sector.name}: Salvage`,
        subtitle: 'Salvage contract',
        category: 'salvage',
        faction: 'salvagers_guild',
        sectorId: sector.id,
        description: `Retrieve cargo containers, flight recorders, and damaged satellites in ${sector.name}. Optional prototype relics detected.`,
        cores: 5 + Math.min(3, Math.floor(hazardScale / 2)),
        optionalTargets: 2,
        duration: 320,
        asteroids: 75 + hazardScale * 22,
        spread: 250 + hazardScale * 22,
        seed: (baseSeed ^ 0x1111) >>> 0,
        rewardCredits: 680 + hazardScale * 240,
      },
      encounterNote: rand() > 0.5 ? 'Drifting wreck telemetry detected on outer rim.' : undefined,
    },
    {
      id: `contract_rescue_${sector.id}`,
      mission: {
        id: 'rescue',
        name: `${sector.name}: Rescue`,
        subtitle: 'Escape pod recovery',
        category: 'rescue',
        faction: 'rescue_authority',
        sectorId: sector.id,
        description: `Locate stranded pilots in ${sector.name} and tow or escort their escape pods back to the docking corridor.`,
        cores: 3 + Math.min(2, Math.floor(hazardScale / 2)),
        optionalTargets: 1,
        duration: 270,
        asteroids: 65 + hazardScale * 18,
        spread: 240 + hazardScale * 20,
        seed: (baseSeed ^ 0x2222) >>> 0,
        rewardCredits: 820 + hazardScale * 260,
      },
      encounterNote: 'Emergency distress beacon pulsing at 121.5 MHz.',
    },
    {
      id: `contract_scan_${sector.id}`,
      mission: {
        id: 'scan',
        name: `${sector.name}: Deep Scan`,
        subtitle: 'Anomaly survey',
        category: 'scan',
        faction: 'survey_corps',
        sectorId: sector.id,
        description: `Examine orbital anomalies, map asteroid density, and triangulate unusual signals across ${sector.name}.`,
        cores: 5 + Math.min(3, Math.floor(hazardScale / 2)),
        optionalTargets: 2,
        duration: 340,
        asteroids: 80 + hazardScale * 20,
        spread: 290 + hazardScale * 20,
        seed: (baseSeed ^ 0x3333) >>> 0,
        rewardCredits: 740 + hazardScale * 250,
      },
    },
    {
      id: `contract_delivery_${sector.id}`,
      mission: {
        id: 'delivery',
        name: `${sector.name}: Fragile Run`,
        subtitle: 'Timed fragile delivery',
        category: 'delivery',
        faction: 'station_authority',
        sectorId: sector.id,
        description: `Transport fragile cryo-cargo through ${sector.name} before the extraction window closes. Avoid hard impacts.`,
        cores: 4 + Math.min(2, Math.floor(hazardScale / 2)),
        optionalTargets: 1,
        duration: 210,
        asteroids: 90 + hazardScale * 22,
        spread: 270 + hazardScale * 18,
        seed: (baseSeed ^ 0x4444) >>> 0,
        rewardCredits: 950 + hazardScale * 290,
        fragileCargo: true,
      },
      chainTitle: 'Kepler Supply Chain · Leg 1',
    },
  ];

  return contracts;
}

export function createTargetsForCategory(
  category: MissionCategory,
  count: number,
  optionalCount: number,
  spread: number,
  seed: number,
  fragile = false
): Core[] {
  const rand = seededRandom(seed ^ 0x99a1);
  const targets: Core[] = [];

  const primaryKinds: Record<MissionCategory, SalvageKind[]> = {
    survey: ['core'],
    salvage: ['cargo', 'research', 'recorder', 'satellite'],
    rescue: ['escape_pod'],
    scan: ['anomaly'],
    delivery: ['cargo', 'research'],
    practice: ['core'],
    daily: ['core', 'recorder', 'satellite'],
    campaign: ['recorder', 'anomaly', 'escape_pod'],
  };

  const pool = primaryKinds[category] ?? ['core'];
  for (let i = 0; i < count; i++) {
    const angle = (i / Math.max(1, count)) * Math.PI * 2 + (rand() - 0.5) * 0.25;
    const radius = i === 0 ? 110 : spread * (0.52 + rand() * 0.44);
    const kind = pool[i % pool.length];
    const labels = SALVAGE_LABELS[kind];
    targets.push({
      id: i,
      x: Math.sin(angle) * radius,
      z: -Math.cos(angle) * radius,
      collected: false,
      kind,
      label: `${labels[i % labels.length]} #${i + 1}`,
      optional: false,
      fragile: fragile || kind === 'research' || kind === 'escape_pod',
      integrity: 100,
      mass: kind === 'cargo' || kind === 'satellite' ? 1.35 : 1.0,
      value: 150 + Math.round(rand() * 120),
      scanned: category !== 'scan',
      scanProgress: category === 'scan' ? 0 : 1,
      vx: 0,
      vz: 0,
      escortActive: kind === 'escape_pod',
    });
  }

  for (let j = 0; j < optionalCount; j++) {
    const id = count + j;
    const angle = (j + 0.5) * Math.PI + rand() * 0.8;
    const radius = spread * (0.82 + rand() * 0.28);
    const labels = SALVAGE_LABELS.optional_relic;
    targets.push({
      id,
      x: Math.sin(angle) * radius,
      z: -Math.cos(angle) * radius,
      collected: false,
      kind: 'optional_relic',
      label: `${labels[j % labels.length]} (Bonus)`,
      optional: true,
      fragile: false,
      integrity: 100,
      mass: 1.25,
      value: 380 + Math.round(rand() * 180),
      scanned: true,
      scanProgress: 1,
      vx: 0,
      vz: 0,
    });
  }

  return targets;
}

export function generateDestructibleDebris(seed: number, count: number, spread: number): DestructibleDebris[] {
  const rand = seededRandom(seed ^ 0x77b2);
  const kinds: DestructibleDebris['kind'][] = ['panel', 'strut', 'container', 'wreck_section'];
  const list: DestructibleDebris[] = [];
  for (let i = 0; i < count; i++) {
    const angle = rand() * Math.PI * 2;
    const radius = 68 + rand() * (spread * 0.9);
    list.push({
      id: i,
      x: Math.sin(angle) * radius,
      z: -Math.cos(angle) * radius,
      radius: 3.2 + rand() * 2.8,
      hp: 25 + Math.round(rand() * 25),
      maxHp: 50,
      kind: kinds[i % kinds.length],
      rotation: rand() * Math.PI * 2,
      destroyed: false,
      value: 45 + Math.round(rand() * 55),
    });
  }
  return list;
}

export function resolveRandomEncounter(seed: number): { title: string; description: string; bonusCredits: number } | null {
  const rand = seededRandom(seed ^ 0x3f29);
  const roll = rand();
  if (roll < 0.25) {
    return {
      title: 'Drifting Distress Pod',
      description: 'An unscheduled civilian pod was spotted near the outer shelf. Rescue bonus applied.',
      bonusCredits: 220,
    };
  }
  if (roll < 0.5) {
    return {
      title: 'Derelict Relay Cache',
      description: 'Recovered encrypted survey data from an abandoned station pylon.',
      bonusCredits: 180,
    };
  }
  if (roll < 0.72) {
    return {
      title: 'Rogue Micro-Debris Wave',
      description: 'Cleared loose wreck panels along the trade lane.',
      bonusCredits: 140,
    };
  }
  return null;
}

export function missionSeedFor(id: MissionId, customSeed?: number): number {
  if (typeof customSeed === 'number' && customSeed > 0) return customSeed;
  if (id === 'daily') return dailySeed();
  return 81427;
}
