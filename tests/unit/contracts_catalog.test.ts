import { describe, expect, it } from 'vitest';
import { buildMissionFromChainStep, MISSION_CHAINS } from '../../src/content/contracts_catalog';

describe('mission chains catalog', () => {
  it('builds playable missions from chain steps', () => {
    expect(MISSION_CHAINS.length).toBeGreaterThanOrEqual(3);
    const m = buildMissionFromChainStep(MISSION_CHAINS[0], 0);
    expect(m).not.toBeNull();
    expect(m?.chainId).toBe(MISSION_CHAINS[0].id);
  });
});
