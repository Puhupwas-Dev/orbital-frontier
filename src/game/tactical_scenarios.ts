import type { DifficultySettings, Mission, MissionCategory } from './types';
import { applyDifficultyPreset } from './difficulty';

export interface TacticalScenario {
  id: string;
  title: string;
  subtitle: string;
  category: MissionCategory;
  sectorId: string;
  difficultyPreset: 'frontier' | 'veteran' | 'hardcore';
  cores: number;
  duration: number;
  asteroids: number;
  spread: number;
  seed: number;
  rewardCredits: number;
  briefing: string;
  rules: string[];
}

export const TACTICAL_SCENARIOS: readonly TacticalScenario[] = [
  {
    id: 'scen_cinder_slalom',
    title: 'Cinder Slalom',
    subtitle: 'High-speed debris gauntlet',
    category: 'delivery',
    sectorId: 'cinder_drift',
    difficultyPreset: 'veteran',
    cores: 5,
    duration: 180,
    asteroids: 145,
    spread: 270,
    seed: 91204,
    rewardCredits: 1450,
    briefing: 'Thread five cryo-containers through dense Cinder Drift slag lanes in under three minutes.',
    rules: ['Veteran hazard density', 'Docking assist disabled', 'Fragile cargo penalties active'],
  },
  {
    id: 'scen_blind_storm',
    title: 'Storm Extraction',
    subtitle: 'Ionized anomaly sweep',
    category: 'scan',
    sectorId: 'echo_station',
    difficultyPreset: 'veteran',
    cores: 6,
    duration: 240,
    asteroids: 120,
    spread: 295,
    seed: 77812,
    rewardCredits: 1550,
    briefing: 'Triangulate six harmonic anomalies around Echo Outpost while electrical storms drain boost reserve.',
    rules: ['Frequent electrical storms', 'Manage power between Engines and Shields'],
  },
  {
    id: 'scen_zero_assist_dock',
    title: 'Manual Precision Trial',
    subtitle: 'Hardcore docking certification',
    category: 'salvage',
    sectorId: 'first_light_belt',
    difficultyPreset: 'hardcore',
    cores: 4,
    duration: 210,
    asteroids: 110,
    spread: 240,
    seed: 33491,
    rewardCredits: 1750,
    briefing: 'Recover four black boxes with flight stabilizer and docking assist disabled.',
    rules: ['Flight drift stabilizer OFF', 'Docking corridor assist OFF', '1.85x collision damage'],
  },
  {
    id: 'scen_pod_gauntlet',
    title: 'Vanguard Rescue Gauntlet',
    subtitle: 'Multi-pod emergency tow',
    category: 'rescue',
    sectorId: 'haven_corridor',
    difficultyPreset: 'frontier',
    cores: 5,
    duration: 250,
    asteroids: 105,
    spread: 280,
    seed: 55198,
    rewardCredits: 1350,
    briefing: 'Tow five stranded escape pods out of Haven Corridor before oxygen reserves expire.',
    rules: ['Keep tractor tension below 80%', 'Priority Rescue Authority payout'],
  },
];

export function scenarioToMissionAndDifficulty(scenario: TacticalScenario): {
  mission: Mission;
  difficulty: DifficultySettings;
} {
  return {
    mission: {
      id: scenario.category === 'rescue' ? 'rescue' : scenario.category === 'scan' ? 'scan' : scenario.category === 'delivery' ? 'delivery' : 'salvage',
      name: scenario.title,
      subtitle: scenario.subtitle,
      category: scenario.category,
      sectorId: scenario.sectorId,
      description: scenario.briefing,
      cores: scenario.cores,
      optionalTargets: 1,
      duration: scenario.duration,
      asteroids: scenario.asteroids,
      spread: scenario.spread,
      seed: scenario.seed,
      rewardCredits: scenario.rewardCredits,
      fragileCargo: scenario.category === 'delivery' || scenario.category === 'rescue',
    },
    difficulty: applyDifficultyPreset(scenario.difficultyPreset),
  };
}
