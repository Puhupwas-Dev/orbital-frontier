import { describe, expect, it } from 'vitest';
import { createFlight, IDLE_INPUT } from '../../src/game/model';
import { computeFlightEnvelopeStatus, createAutopilotState, stepAutopilot, toggleCruiseControl } from '../../src/game/autopilot';

describe('autopilot and flight envelope', () => {
  it('maintains cruise speed when enabled and yields to manual input', () => {
    const state = createFlight('survey');
    state.velocity = { x: 0, z: -20 };
    const ap = createAutopilotState();
    expect(toggleCruiseControl(ap, 42)).toBe(true);

    const cmd = stepAutopilot(ap, state, IDLE_INPUT, 0.05);
    expect(cmd.thrust).toBeGreaterThan(0);

    const override = stepAutopilot(ap, state, { ...IDLE_INPUT, brake: true }, 0.05);
    expect(override.brake).toBe(true);

    const env = computeFlightEnvelopeStatus(state, ap);
    expect(env.regime).toBe('cruise');
  });
});
