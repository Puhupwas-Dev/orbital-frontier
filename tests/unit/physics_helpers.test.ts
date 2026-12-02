import { describe, expect, it } from 'vitest';
import { segmentCircleIntersect, SpatialHashGrid } from '../../src/game/physics_helpers';

describe('physics helpers', () => {
  it('queries nearby items using spatial hash grid', () => {
    const grid = new SpatialHashGrid<{ x: number; z: number; id: number }>(50);
    grid.build([
      { id: 1, x: 10, z: 10 },
      { id: 2, x: 200, z: 200 },
    ]);
    const near = grid.queryRadius({ x: 0, z: 0 }, 30);
    expect(near.map(n => n.id)).toEqual([1]);
  });

  it('detects swept segment-circle intersection', () => {
    const hit = segmentCircleIntersect({ x: -10, z: 0 }, { x: 10, z: 0 }, { x: 0, z: 1 }, 2);
    expect(hit.hit).toBe(true);
    expect(hit.t).toBeCloseTo(0.5, 2);
  });
});
