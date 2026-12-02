import { describe, expect, it } from 'vitest';
import { createFlight } from '../../src/game/model';
import { gradeFlightPerformance, TelemetryRecorder } from '../../src/game/telemetry';

describe('telemetry and grading', () => {
  it('samples flight telemetry and grades completed flights', () => {
    const state = createFlight('survey');
    const rec = new TelemetryRecorder();
    state.velocity = { x: 0, z: -45 };
    rec.record(state, 0.6);
    expect(rec.getSamples()).toHaveLength(1);
    expect(rec.averageSpeed()).toBeGreaterThan(40);

    state.phase = 'complete';
    state.elapsed = 120;
    state.optionalCollected = 1;
    const grade = gradeFlightPerformance(state);
    expect(['S', 'A']).toContain(grade.grade);
  });
});
