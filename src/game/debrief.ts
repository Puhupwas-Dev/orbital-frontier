import type { FlightState } from './model';

export interface ScoreComponents {
  recovery: number;
  preservation: number;
  extraction: number;
  total: number;
}

export function scoreComponents(state: FlightState): ScoreComponents {
  if (state.mission.practice) return { recovery: 0, preservation: 0, extraction: 0, total: 0 };
  const recovery = state.collected * 1000;
  const preservation = Math.round(state.hull * 15);
  const extraction = Math.floor(Math.max(0, state.mission.duration - state.elapsed)) * 10;
  return { recovery, preservation, extraction, total: recovery + preservation + extraction };
}

export function debriefScore(state: FlightState): ScoreComponents {
  const score = scoreComponents(state);
  if (state.phase === 'complete' || state.mission.practice) return score;
  return { recovery: score.recovery, preservation: 0, extraction: 0, total: score.recovery };
}

export interface FlightReview {
  grade: 'Practice' | 'Unfinished' | 'S' | 'A' | 'B' | 'C';
  feedback: string;
  averageSpeed: number;
  boostShare: number;
}

export function reviewFlight(state: FlightState): FlightReview {
  const averageSpeed = state.elapsed > 0 ? state.metrics.travelled / state.elapsed : 0;
  const boostShare = state.elapsed > 0 ? Math.min(1, state.metrics.boostSeconds / state.elapsed) : 0;
  if (state.mission.practice) return { grade: 'Practice', feedback: 'Practice flights build familiarity. Choose First light when you are ready.', averageSpeed, boostShare };
  if (state.phase !== 'complete') {
    const feedback = state.hull <= 0 ? 'Use the collision warning and shield pulse before entering a dense approach.' : 'Plan the recovery order on the sector map and leave time for the return leg.';
    return { grade: 'Unfinished', feedback, averageSpeed, boostShare };
  }
  const fraction = state.elapsed / state.mission.duration;
  const grade = state.metrics.damageTaken === 0 && fraction <= 0.5 ? 'S' : state.hull >= 80 && fraction <= 0.75 ? 'A' : state.hull >= 50 ? 'B' : 'C';
  const feedback = grade === 'S' ? 'A fast, damage-free survey and extraction.' : state.metrics.damageTaken > 0 ? 'All cores returned. Earlier braking on asteroid approaches can improve your next run.' : 'A clean return. Try a shorter recovery route to improve the time bonus.';
  return { grade, feedback, averageSpeed, boostShare };
}
