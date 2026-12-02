import { describe, expect, it } from 'vitest';
import { createDockingState, dockingGuidanceText, stepDockingCorridor } from '../../src/game/docking';

describe('docking corridor', () => {
  it('tracks alignment and transitions to ready inside pad range', () => {
    const docking = createDockingState(true);
    const vel = { x: 1, z: -4 };
    stepDockingCorridor(docking, { x: 2, z: -12 }, vel, Math.PI, true, 0.05, 23, 12);
    expect(docking.inCorridor).toBe(true);
    expect(docking.aligned).toBe(true);
    expect(docking.stage).toBe('ready');
    expect(dockingGuidanceText(docking, true)).toContain('Dock');
  });

  it('reports away when objectives are incomplete', () => {
    const docking = createDockingState(false);
    stepDockingCorridor(docking, { x: 0, z: -10 }, { x: 0, z: 0 }, Math.PI, false, 0.05, 23, 12);
    expect(docking.stage).toBe('away');
  });
});
