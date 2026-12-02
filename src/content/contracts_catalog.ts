import type { FactionId, Mission, MissionCategory } from '../game/types';

export interface MissionChainStep {
  step: number;
  title: string;
  sectorId: string;
  category: MissionCategory;
  briefing: string;
  cores: number;
  duration: number;
  rewardCredits: number;
  consequence: string;
}

export interface MissionChain {
  id: string;
  title: string;
  faction: FactionId;
  character: string;
  summary: string;
  steps: MissionChainStep[];
}

export const MISSION_CHAINS: readonly MissionChain[] = [
  {
    id: 'chain_meridian_wreck',
    title: 'The Meridian Salvage Arc',
    faction: 'salvagers_guild',
    character: 'Foreman Jax Vance',
    summary: 'Follow the trail of the broken ore barge Meridian from Cinder Drift into Obsidian Rift.',
    steps: [
      {
        step: 1,
        title: 'Black Box Recovery',
        sectorId: 'cinder_drift',
        category: 'salvage',
        briefing: 'Recover the Meridian flight recorder and three cargo pods from the drifting stern section.',
        cores: 4,
        duration: 280,
        rewardCredits: 950,
        consequence: 'Flight recorder points toward an intact bow section in Obsidian Rift.',
      },
      {
        step: 2,
        title: 'Bow Section Extraction',
        sectorId: 'obsidian_rift',
        category: 'salvage',
        briefing: 'Navigate the Obsidian Rift fracture field to pull the prototype thruster coils from the Meridian bow.',
        cores: 5,
        duration: 300,
        rewardCredits: 1450,
        consequence: 'Guild Dockyard unlocks high-tier salvage equipment discounts.',
      },
    ],
  },
  {
    id: 'chain_icarus_rescue',
    title: 'Icarus Survivors',
    faction: 'rescue_authority',
    character: 'Captain Mara Chen',
    summary: 'Trace missing crew pods from Haven Corridor and deliver urgent cryo-medical supplies to Silent Expanse.',
    steps: [
      {
        step: 1,
        title: 'Corridor Distress Signal',
        sectorId: 'haven_corridor',
        category: 'rescue',
        briefing: 'Locate three stranded escape pods along Haven Corridor before oxygen reserves deplete.',
        cores: 3,
        duration: 250,
        rewardCredits: 1050,
        consequence: 'Rescued navigator reports a fourth pod drifted into Silent Expanse.',
      },
      {
        step: 2,
        title: 'Silent Expanse Med-Run',
        sectorId: 'silent_expanse',
        category: 'delivery',
        briefing: 'Transport fragile cryo-medical kits to the remaining beacon in Silent Expanse before the window closes.',
        cores: 4,
        duration: 220,
        rewardCredits: 1600,
        consequence: 'Rescue Authority commends your ship and boosts faction standing.',
      },
    ],
  },
  {
    id: 'chain_echo_survey',
    title: 'Harmonic Resonance Survey',
    faction: 'survey_corps',
    character: 'Director Soren Lindqvist',
    summary: 'Map gravitational anomalies across First Light Belt, Outer Belt, and Echo Research Outpost.',
    steps: [
      {
        step: 1,
        title: 'Baseline Calibration',
        sectorId: 'first_light_belt',
        category: 'scan',
        briefing: 'Scan four baseline survey anomalies to calibrate your harmonic dish.',
        cores: 4,
        duration: 300,
        rewardCredits: 820,
        consequence: 'Calibration isolates a 14 Hz carrier wave from The Outer Belt.',
      },
      {
        step: 2,
        title: 'Outer Belt Triangulation',
        sectorId: 'outer_belt',
        category: 'scan',
        briefing: 'Triangulate five deep-field anomalies while avoiding dense silicate clusters.',
        cores: 5,
        duration: 320,
        rewardCredits: 1250,
        consequence: 'Triangulation locks directly onto Echo Research Outpost.',
      },
      {
        step: 3,
        title: 'Outpost Reactivation',
        sectorId: 'echo_station',
        category: 'salvage',
        briefing: 'Recover the Echo Outpost research cores and bring the telemetry home.',
        cores: 6,
        duration: 340,
        rewardCredits: 1750,
        consequence: 'Survey Corps publishes the full anomaly chart.',
      },
    ],
  },
];

export function buildMissionFromChainStep(chain: MissionChain, stepIndex: number): Mission | null {
  const step = chain.steps[stepIndex];
  if (!step) return null;
  return {
    id: step.category === 'rescue' ? 'rescue' : step.category === 'scan' ? 'scan' : step.category === 'delivery' ? 'delivery' : 'salvage',
    name: `${chain.title} · ${step.step}`,
    subtitle: `${step.title} (${chain.character})`,
    category: step.category,
    faction: chain.faction,
    sectorId: step.sectorId,
    description: step.briefing,
    cores: step.cores,
    optionalTargets: 1,
    duration: step.duration,
    asteroids: 85 + step.step * 25,
    spread: 260 + step.step * 20,
    seed: (step.step * 19381 + chain.id.length * 733) >>> 0,
    rewardCredits: step.rewardCredits,
    fragileCargo: step.category === 'delivery',
    chainId: chain.id,
    chainStep: step.step,
  };
}
