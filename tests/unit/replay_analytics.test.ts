import { describe, expect, it } from 'vitest';
import { computeReplayCameraTransform, extractReplayBookmarks, replayStatsSummary } from '../../src/game/replay_analytics';
import type { FlightReplay } from '../../src/game/replay';

describe('replay analytics', () => {
  it('extracts bookmarks and computes multi-camera transforms', () => {
    const replay: FlightReplay = {
      id: 'rep_1',
      createdAt: '2026-11-30T00:00:00Z',
      mission: 'survey',
      seed: 81427,
      phase: 'complete',
      startedAt: 0,
      endedAt: 120,
      frames: [
        { elapsed: 10, x: 0, z: -50, heading: 0, speed: 45, hull: 100, fuel: 90, heat: 10, cores: 1, events: ['core'] },
        { elapsed: 50, x: 30, z: -80, heading: 1, speed: 70, hull: 82, fuel: 70, heat: 30, cores: 1, events: ['impact'] },
        { elapsed: 120, x: 0, z: -5, heading: Math.PI, speed: 5, hull: 82, fuel: 95, heat: 0, cores: 6, events: ['complete'] },
      ],
    };
    const bookmarks = extractReplayBookmarks(replay);
    expect(bookmarks).toHaveLength(3);
    const stats = replayStatsSummary(replay);
    expect(stats.peakSpeed).toBe(70);
    expect(stats.impacts).toBe(1);

    const overhead = computeReplayCameraTransform('overhead', 0, -50, 0, 10);
    expect(overhead.y).toBe(185);
  });
});
