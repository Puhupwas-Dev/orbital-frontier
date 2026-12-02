import { describe, expect, it } from 'vitest';
import { createManeuverState, stepManeuvering } from '../../src/game/maneuvering';
import { IDLE_INPUT } from '../../src/game/model';

describe('maneuvering', () => {
  it('computes banking and lateral thrust on steering and strafe', () => {
    const m = createManeuverState();
    const res = stepManeuvering(
      m,
      { ...IDLE_INPUT, thrust: 1, steer: 1, strafe: 1 },
      { x: 0, z: -40 },
      0,
      0.016,
      { baseAccel: 32, turnRate: 1.65, flightAssist: true, enginePowerRatio: 0.34 }
    );
    expect(res.forwardAccel).toBeGreaterThan(0);
    expect(res.lateralAccel).toBeGreaterThan(0);
    expect(res.headingDelta).toBeGreaterThan(0);
    expect(m.bankAngle).toBeLessThan(0);
  });

  it('triggers dash and enforces cooldown', () => {
    const m = createManeuverState();
    const first = stepManeuvering(
      m,
      { ...IDLE_INPUT, dash: true },
      { x: 0, z: 0 },
      0,
      0.016,
      { baseAccel: 32, turnRate: 1.65, flightAssist: true, enginePowerRatio: 0.34 }
    );
    expect(first.dashed).toBe(true);
    expect(m.dashCooldown).toBeGreaterThan(2);

    const second = stepManeuvering(
      m,
      { ...IDLE_INPUT, dash: true },
      { x: 0, z: 0 },
      0,
      0.016,
      { baseAccel: 32, turnRate: 1.65, flightAssist: true, enginePowerRatio: 0.34 }
    );
    expect(second.dashed).toBe(false);
  });

  it('triggers 180 quick-turn', () => {
    const m = createManeuverState();
    const res = stepManeuvering(
      m,
      { ...IDLE_INPUT, quickTurn: true },
      { x: 0, z: 0 },
      0,
      0.016,
      { baseAccel: 32, turnRate: 1.65, flightAssist: true, enginePowerRatio: 0.34 }
    );
    expect(res.quickTurned).toBe(true);
    expect(res.headingDelta).toBeCloseTo(Math.PI, 2);
  });
});
