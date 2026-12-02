import { describe, expect, it } from 'vitest';
import { createSectorTraffic, stepTraffic } from '../../src/game/traffic';

describe('orbital traffic', () => {
  it('spawns and advances orbital vessels along flight lanes', () => {
    const vessels = createSectorTraffic(81427, 6);
    expect(vessels).toHaveLength(6);
    const startX = vessels[0].position.x;
    stepTraffic(vessels, 1.0);
    expect(vessels[0].position.x).not.toBe(startX);
  });
});
