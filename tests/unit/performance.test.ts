import { describe, expect, it } from 'vitest';
import { AdaptivePerformanceMonitor, createDefaultPerformance, diagnoseError } from '../../src/game/performance';

describe('performance and error diagnostics', () => {
  it('reduces expensive effects automatically when frame times spike', () => {
    const monitor = new AdaptivePerformanceMonitor();
    const perf = createDefaultPerformance();
    expect(perf.bloom).toBe(true);
    let reduced = false;
    for (let i = 0; i < 20; i++) {
      if (monitor.sampleFrame(45, perf, 0.05)) reduced = true;
    }
    expect(reduced).toBe(true);
    expect(perf.bloom).toBe(false);
  });

  it('provides recovery steps for webgl, storage, and audio errors', () => {
    expect(diagnoseError('webgl').steps.length).toBeGreaterThan(1);
    expect(diagnoseError('storage').steps.length).toBeGreaterThan(1);
    expect(diagnoseError('audio').steps.length).toBeGreaterThan(0);
  });
});
