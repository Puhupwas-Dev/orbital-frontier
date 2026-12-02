import { describe, expect, it } from 'vitest';
import { createFlight } from '../../src/game/model';
import { createDefaultProfile } from '../../src/game/progression';
import { evaluateMilestones, MILESTONE_CATALOG } from '../../src/game/achievements_catalog';

describe('milestones catalog', () => {
  it('evaluates and rewards milestones without duplicates', () => {
    expect(MILESTONE_CATALOG.length).toBeGreaterThanOrEqual(12);
    const profile = createDefaultProfile();
    profile.totalContracts = 1;
    const state = createFlight('survey');
    state.phase = 'complete';
    state.metrics.damageTaken = 0;
    const earned = evaluateMilestones(state, profile);
    expect(earned.length).toBeGreaterThanOrEqual(2);
    const repeat = evaluateMilestones(state, profile);
    expect(repeat).toHaveLength(0);
  });
});
