import { describe, expect, it } from 'vitest';
import { scenarioToMissionAndDifficulty, TACTICAL_SCENARIOS } from '../../src/game/tactical_scenarios';

describe('tactical scenarios', () => {
  it('converts gauntlet scenarios into missions and difficulty presets', () => {
    expect(TACTICAL_SCENARIOS).toHaveLength(4);
    const built = scenarioToMissionAndDifficulty(TACTICAL_SCENARIOS[2]);
    expect(built.mission.cores).toBe(4);
    expect(built.difficulty.preset).toBe('hardcore');
    expect(built.difficulty.dockingAssist).toBe(false);
  });
});
