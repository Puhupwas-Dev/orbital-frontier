import { describe, expect, it } from 'vitest';
import { createFlight, IDLE_INPUT, stepFlight, type MissionId } from '../../src/game/model';
import { createDefaultProfile } from '../../src/game/progression';
import { applyDifficultyPreset } from '../../src/game/difficulty';
import { POWER_PRESETS } from '../../src/game/systems';

describe('full simulation integration', () => {
  const missionIds: MissionId[] = ['survey', 'deep', 'rush', 'practice', 'daily', 'salvage', 'rescue', 'scan', 'delivery', 'campaign'];

  it.each(missionIds)('simulates 120 frames of flight, maneuvering, tractor, and power shifts for %s', id => {
    const profile = createDefaultProfile();
    const difficulty = applyDifficultyPreset('frontier');
    const state = createFlight(id, undefined, { profile, difficulty });
    state.power = { ...POWER_PRESETS.pursuit };
    for (let i = 0; i < 120; i++) {
      stepFlight(state, { ...IDLE_INPUT, thrust: 1, steer: i % 2 === 0 ? 0.3 : -0.2, strafe: 0.2, tractor: i > 60 }, 1 / 60, { profile, difficulty });
    }
    expect(state.metrics.travelled).toBeGreaterThan(10);
    expect(state.flightPath.length).toBeGreaterThanOrEqual(1);
  });
});
