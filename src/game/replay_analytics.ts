import type { ReplayBookmark } from './types';
import type { FlightReplay } from './replay';

export type ReplayCameraPreset = 'overhead' | 'follow' | 'cinematic_orbit';

export function extractReplayBookmarks(replay: FlightReplay): ReplayBookmark[] {
  const bookmarks: ReplayBookmark[] = [];
  let seq = 0;
  for (const frame of replay.frames) {
    for (const ev of frame.events) {
      if (ev === 'core' || ev === 'impact' || ev === 'complete' || ev === 'failed') {
        const label =
          ev === 'core'
            ? `Target #${frame.cores} Secured`
            : ev === 'impact'
              ? `Impact (${Math.round(frame.hull)}% Hull)`
              : ev === 'complete'
                ? 'Station Docking Complete'
                : 'Mission Ended';
        bookmarks.push({
          id: `bm_${++seq}`,
          time: frame.elapsed,
          label,
          kind: ev === 'core' ? 'collect' : ev === 'impact' ? 'impact' : 'dock',
        });
      }
    }
  }
  return bookmarks;
}

export function computeReplayCameraTransform(
  preset: ReplayCameraPreset,
  shipX: number,
  shipZ: number,
  heading: number,
  elapsed: number
): { x: number; y: number; z: number; lookX: number; lookZ: number } {
  if (preset === 'overhead') {
    return { x: shipX, y: 185, z: shipZ + 1, lookX: shipX, lookZ: shipZ };
  }
  if (preset === 'cinematic_orbit') {
    const angle = elapsed * 0.35;
    return {
      x: shipX + Math.cos(angle) * 52,
      y: 26,
      z: shipZ + Math.sin(angle) * 52,
      lookX: shipX,
      lookZ: shipZ,
    };
  }
  return {
    x: shipX - Math.sin(heading) * 56,
    y: 30,
    z: shipZ + Math.cos(heading) * 56,
    lookX: shipX + Math.sin(heading) * 20,
    lookZ: shipZ - Math.cos(heading) * 20,
  };
}

export function replayStatsSummary(replay: FlightReplay): {
  duration: number;
  peakSpeed: number;
  lowestHull: number;
  impacts: number;
} {
  let peakSpeed = 0;
  let lowestHull = 100;
  let impacts = 0;
  for (const f of replay.frames) {
    if (f.speed > peakSpeed) peakSpeed = f.speed;
    if (f.hull < lowestHull) lowestHull = f.hull;
    if (f.events.includes('impact')) impacts++;
  }
  return {
    duration: replay.endedAt - replay.startedAt,
    peakSpeed: Math.round(peakSpeed),
    lowestHull: Math.round(lowestHull),
    impacts,
  };
}
