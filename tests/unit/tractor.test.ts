import { describe, expect, it } from 'vitest';
import { createTractorState, stepTractorBeam } from '../../src/game/tractor';
import type { Core } from '../../src/game/types';

describe('tractor beam', () => {
  it('locks onto nearest salvage target and pulls it toward ship', () => {
    const tractor = createTractorState(80);
    const cores: Core[] = [
      { id: 0, x: 0, z: -50, collected: false, mass: 1, vx: 0, vz: 0 },
    ];
    const shipPos = { x: 0, z: 0 };
    const shipVel = { x: 0, z: 0 };

    const res = stepTractorBeam(tractor, shipPos, shipVel, cores, true, 0.05, {
      salvagePowerRatio: 0.5,
    });

    expect(tractor.active).toBe(true);
    expect(tractor.pulling).toBe(true);
    expect(res.pulledId).toBe(0);
    expect(cores[0].z).toBeGreaterThan(-50);
  });

  it('releases target when disengaged', () => {
    const tractor = createTractorState(80);
    tractor.active = true;
    tractor.lockedTargetId = 0;
    const cores: Core[] = [{ id: 0, x: 0, z: -40, collected: false }];
    stepTractorBeam(tractor, { x: 0, z: 0 }, { x: 0, z: 0 }, cores, false, 0.05, {
      salvagePowerRatio: 0.33,
    });
    expect(tractor.active).toBe(false);
    expect(tractor.lockedTargetId).toBeNull();
  });
});
