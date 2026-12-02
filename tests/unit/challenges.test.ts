import { describe, expect, it } from 'vitest';
import { createFlight } from '../../src/game/model';
import { createDefaultProfile } from '../../src/game/progression';
import { evaluateChallenges, getActiveChallenges } from '../../src/game/challenges';

describe('challenges', () => {
  it('evaluates daily and weekly challenges and grants rewards', () => {
    const profile = createDefaultProfile();
    const state = createFlight('survey');
    state.phase = 'complete';
    state.metrics.damageTaken = 0;
    state.optionalCollected = 1;
    state.metrics.travelled = 3000;
    state.metrics.emergenciesRepaired = 1;

    const active = getActiveChallenges();
    expect(active).toHaveLength(2);
    const completed = evaluateChallenges(state, profile);
    expect(completed.length).toBeGreaterThanOrEqual(1);
    expect(profile.credits).toBeGreaterThan(1200);
  });
});
