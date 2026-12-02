import type { FlightState, PilotProfile } from './types';

export interface MilestoneEntry {
  id: string;
  category: 'flight' | 'salvage' | 'rescue' | 'exploration' | 'engineering';
  title: string;
  description: string;
  rewardCredits: number;
  check: (state: FlightState, profile: PilotProfile) => boolean;
}

export const MILESTONE_CATALOG: readonly MilestoneEntry[] = [
  {
    id: 'ms_first_contract',
    category: 'flight',
    title: 'First Orbit',
    description: 'Complete your first scored expedition.',
    rewardCredits: 250,
    check: (_s, p) => p.totalContracts >= 1,
  },
  {
    id: 'ms_five_contracts',
    category: 'flight',
    title: 'Seasoned Pilot',
    description: 'Complete 5 scored expeditions.',
    rewardCredits: 600,
    check: (_s, p) => p.totalContracts >= 5,
  },
  {
    id: 'ms_untouched',
    category: 'flight',
    title: 'Scratchless Hull',
    description: 'Complete a contract with zero damage taken.',
    rewardCredits: 400,
    check: s => s.phase === 'complete' && s.metrics.damageTaken === 0,
  },
  {
    id: 'ms_mach_100',
    category: 'flight',
    title: 'Frontier Velocity',
    description: 'Reach 100 m/s during active flight.',
    rewardCredits: 320,
    check: s => s.metrics.maxSpeed >= 100,
  },
  {
    id: 'ms_relic_hunter',
    category: 'salvage',
    title: 'Relic Hunter',
    description: 'Recover 5 optional bonus relics.',
    rewardCredits: 550,
    check: (_s, p) => p.totalOptionalCargo >= 5,
  },
  {
    id: 'ms_debris_clear',
    category: 'salvage',
    title: 'Debris Sweeper',
    description: 'Clear 3 loose wreck debris pieces in one sortie.',
    rewardCredits: 300,
    check: s => s.metrics.debrisCleared >= 3,
  },
  {
    id: 'ms_first_rescue',
    category: 'rescue',
    title: 'Lifeline',
    description: 'Rescue your first stranded pilot pod.',
    rewardCredits: 350,
    check: (_s, p) => p.rescuedPilots >= 1,
  },
  {
    id: 'ms_rescue_ten',
    category: 'rescue',
    title: 'Vanguard Angel',
    description: 'Rescue 10 stranded pilot pods.',
    rewardCredits: 1200,
    check: (_s, p) => p.rescuedPilots >= 10,
  },
  {
    id: 'ms_chart_five',
    category: 'exploration',
    title: 'Star Cartographer',
    description: 'Discover 5 sectors on the Frontier Map.',
    rewardCredits: 500,
    check: (_s, p) => p.discoveredSectors.length >= 5,
  },
  {
    id: 'ms_chart_all',
    category: 'exploration',
    title: 'Master of the Expanse',
    description: 'Discover all 10 sectors.',
    rewardCredits: 1500,
    check: (_s, p) => p.discoveredSectors.length >= 10,
  },
  {
    id: 'ms_field_repair',
    category: 'engineering',
    title: 'Duct Tape & Grit',
    description: 'Repair an in-flight subsystem emergency.',
    rewardCredits: 380,
    check: s => s.metrics.emergenciesRepaired >= 1,
  },
  {
    id: 'ms_fleet_collector',
    category: 'engineering',
    title: 'Dockyard Fleet',
    description: 'Unlock 3 different spacecraft.',
    rewardCredits: 900,
    check: (_s, p) => p.unlockedShips.length >= 3,
  },
];

export function evaluateMilestones(state: FlightState, profile: PilotProfile): MilestoneEntry[] {
  const earned: MilestoneEntry[] = [];
  for (const ms of MILESTONE_CATALOG) {
    const key = `ms:${ms.id}`;
    if (profile.completedChallenges.includes(key)) continue;
    if (ms.check(state, profile)) {
      profile.completedChallenges.push(key);
      profile.credits += ms.rewardCredits;
      earned.push(ms);
    }
  }
  return earned;
}
