import { describe, expect, it } from 'vitest';
import { createWingmanSquadron, stepWingmanSquadron } from '../../src/game/wingman';

describe('wingman drones', () => {
  it('orbits ship, spots nearby targets, and repairs hull when damaged', () => {
    const drones = createWingmanSquadron();
    expect(drones).toHaveLength(2);
    const res = stepWingmanSquadron(
      drones,
      { x: 0, z: 0 },
      50,
      100,
      [{ id: 3, x: 40, z: -40, collected: false, label: 'Target 3' }],
      0.5
    );
    expect(res.hullRepaired).toBeGreaterThan(0);
    expect(res.spottedTargetId).toBe(3);
  });
});
