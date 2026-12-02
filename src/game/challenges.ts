import type { FlightState, PilotProfile } from './types';

export interface ChallengeDefinition {
  id: string;
  scope: 'daily' | 'weekly';
  title: string;
  description: string;
  rewardCredits: number;
  rewardCosmetic?: string;
  rewardLabel: string;
  check: (state: FlightState, profile: PilotProfile) => boolean;
}

export const EXPANDED_ACHIEVEMENTS: readonly {
  id: string;
  title: string;
  description: string;
  rewardCredits: number;
}[] = [
  { id: 'clean_hull', title: 'Untouched Hull', description: 'Complete any scored contract with 100% hull integrity.', rewardCredits: 350 },
  { id: 'speed_demon', title: 'Mach Orbit', description: 'Exceed 105 m/s in active flight.', rewardCredits: 300 },
  { id: 'rescue_hero', title: 'Beacon of Hope', description: 'Rescue 3 stranded pilot escape pods.', rewardCredits: 450 },
  { id: 'deep_salvager', title: 'Deep-Field Scavenger', description: 'Recover 5 optional bonus relics.', rewardCredits: 500 },
  { id: 'field_engineer', title: 'Field Engineer', description: 'Repair 3 in-flight emergencies during missions.', rewardCredits: 400 },
  { id: 'sector_cartographer', title: 'Frontier Cartographer', description: 'Discover 5 sectors on the orbital map.', rewardCredits: 550 },
  { id: 'campaign_finisher', title: 'Kepler Pathfinder', description: 'Complete all 5 chapters of The Kepler Anomaly.', rewardCredits: 1200 },
  { id: 'debris_sweeper', title: 'Lane Clearer', description: 'Break apart 10 loose wreck debris pieces.', rewardCredits: 320 },
];

export function getActiveChallenges(date = new Date()): ChallengeDefinition[] {
  const dayIndex = Math.floor(date.getTime() / 86_400_000);
  const weekIndex = Math.floor(dayIndex / 7);

  const dailyPool: ChallengeDefinition[] = [
    {
      id: `daily_clean_${dayIndex}`,
      scope: 'daily',
      title: 'Surgical Approach',
      description: 'Complete a mission taking less than 10% hull damage.',
      rewardCredits: 420,
      rewardCosmetic: 'pattern:stripe',
      rewardLabel: '420 CR + Stripe Paint Pattern',
      check: state => state.phase === 'complete' && state.metrics.damageTaken < 10,
    },
    {
      id: `daily_optional_${dayIndex}`,
      scope: 'daily',
      title: 'Extra Mile',
      description: 'Recover at least 1 optional bonus relic before docking.',
      rewardCredits: 480,
      rewardCosmetic: 'engine:cobalt',
      rewardLabel: '480 CR + Cobalt Engine Flame',
      check: state => state.phase === 'complete' && state.optionalCollected >= 1,
    },
    {
      id: `daily_fast_${dayIndex}`,
      scope: 'daily',
      title: 'Rapid Extraction',
      description: 'Finish any timed contract with at least 60 seconds remaining.',
      rewardCredits: 450,
      rewardCosmetic: 'decal:compass',
      rewardLabel: '450 CR + Compass Decal',
      check: state => state.phase === 'complete' && !state.mission.practice && state.mission.duration - state.elapsed >= 60,
    },
  ];

  const weeklyPool: ChallengeDefinition[] = [
    {
      id: `weekly_veteran_${weekIndex}`,
      scope: 'weekly',
      title: 'Frontier Endurance',
      description: 'Travel over 2,400 m in a single expedition and dock safely.',
      rewardCredits: 1100,
      rewardCosmetic: 'pattern:orbital',
      rewardLabel: '1,100 CR + Orbital Paint Pattern',
      check: state => state.phase === 'complete' && state.metrics.travelled >= 2400,
    },
    {
      id: `weekly_responder_${weekIndex}`,
      scope: 'weekly',
      title: 'Master Responder',
      description: 'Repair an in-flight emergency and complete the contract.',
      rewardCredits: 1250,
      rewardCosmetic: 'decal:phoenix',
      rewardLabel: '1,250 CR + Phoenix Decal',
      check: state => state.phase === 'complete' && state.metrics.emergenciesRepaired >= 1,
    },
  ];

  return [dailyPool[dayIndex % dailyPool.length], weeklyPool[weekIndex % weeklyPool.length]];
}

export function evaluateChallenges(state: FlightState, profile: PilotProfile): ChallengeDefinition[] {
  const completed: ChallengeDefinition[] = [];
  for (const ch of getActiveChallenges()) {
    if (profile.completedChallenges.includes(ch.id)) continue;
    if (ch.check(state, profile)) {
      profile.completedChallenges.push(ch.id);
      profile.credits += ch.rewardCredits;
      if (ch.rewardCosmetic && !profile.unlockedCosmetics.includes(ch.rewardCosmetic)) {
        profile.unlockedCosmetics.push(ch.rewardCosmetic);
      }
      completed.push(ch);
    }
  }
  return completed;
}
