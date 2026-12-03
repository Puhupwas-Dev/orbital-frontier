import { expect, it } from 'vitest';
import { createFlight, type FlightState } from '../../src/game/model';
import {
  FlightRecorder, MAX_REPLAY_FRAMES, MAX_SAVED_REPLAYS, REPLAY_KEY,
  exportReplayJSON, parseReplayJSON, readReplays, replayAt, replayEvents,
  saveReplay, validateReplay, type FlightReplay, type ReplayStorage,
} from '../../src/game/replay';

function finishFlight(state = createFlight('survey'), elapsed = 12): FlightReplay {
  const recorder = new FlightRecorder(state);
  state.elapsed = elapsed;
  state.position = { x: 40, z: -15 };
  state.velocity = { x: 0, z: -12 };
  state.phase = 'complete';
  recorder.capture(state, [{ type: 'complete' }]);
  const replay = recorder.finish(state, new Date('2026-11-24T12:00:00Z'));
  if (!replay) throw new Error('Expected a finished replay.');
  return replay;
}

function memoryStorage(initial = '[]'): ReplayStorage & { value: string } {
  return {
    value: initial,
    getItem() { return this.value; },
    setItem(_key, value) { this.value = value; },
  };
}

it('records a starting frame, timed samples, and event samples without capturing paused time', () => {
  const state = createFlight('survey');
  const recorder = new FlightRecorder(state);
  state.elapsed = 0.5;
  state.phase = 'paused';
  recorder.capture(state);
  state.phase = 'flying';
  state.elapsed = 0.6;
  state.collected = 1;
  recorder.capture(state, [{ type: 'collect', id: 0 }]);
  state.elapsed = 1.4;
  recorder.capture(state);
  state.phase = 'complete';
  const replay = recorder.finish(state)!;
  expect(replay.frames).toHaveLength(3);
  expect(replay.frames[1].events).toEqual(['core']);
  expect(replay.frames[0].elapsed).toBe(0);
});

it('merges event markers at the same timestamp and finalizes once', () => {
  const state = createFlight('survey');
  const recorder = new FlightRecorder(state);
  recorder.capture(state, [{ type: 'impact', damage: 12 }]);
  state.phase = 'failed';
  const replay = recorder.finish(state, new Date('2026-11-24T12:00:00Z'))!;
  expect(replay.frames).toHaveLength(1);
  expect(replay.frames[0].events).toEqual(['impact', 'failed']);
  expect(recorder.finish(state)).toBeNull();
});

it('ignores samples from a different mission and ignores invalid elapsed values', () => {
  const state = createFlight('survey');
  const recorder = new FlightRecorder(state);
  const other = createFlight('deep');
  other.elapsed = 30;
  recorder.capture(other, [{ type: 'collect', id: 1 }]);
  state.elapsed = Number.NaN;
  recorder.capture(state, [], true);
  state.phase = 'failed';
  expect(recorder.finish(state)).toBeNull();
});

it('trims excessive practice samples while retaining the route endpoints', () => {
  const state = createFlight('practice');
  const recorder = new FlightRecorder(state);
  for (let index = 1; index <= MAX_REPLAY_FRAMES + 20; index++) {
    state.elapsed = index / 10;
    recorder.capture(state, [], true);
  }
  state.phase = 'failed';
  const replay = recorder.finish(state)!;
  expect(replay.frames).toHaveLength(MAX_REPLAY_FRAMES);
  expect(replay.frames[0].elapsed).toBe(0);
  expect(replay.frames.at(-1)?.elapsed).toBe((MAX_REPLAY_FRAMES + 20) / 10);
});

it('accepts long open-ended practice routes and wraps accumulated headings', () => {
  const state = createFlight('practice');
  state.heading = 1000 * Math.PI;
  const recorder = new FlightRecorder(state);
  state.elapsed = 1000;
  state.phase = 'failed';
  const replay = recorder.finish(state)!;
  expect(replay.frames[0].heading).toBeCloseTo(0);
  expect(validateReplay(replay)).toBe(true);
});

it('interpolates route position and chooses the shortest turn across north', () => {
  const replay = finishFlight();
  replay.frames.splice(1, 0, {
    elapsed: 6, x: 20, z: 10, heading: Math.PI - 0.1, speed: 20,
    hull: 80, fuel: 60, heat: 40, cores: 1, events: [],
  });
  replay.frames[0].heading = -Math.PI + 0.1;
  replay.frames[0].x = 0;
  replay.frames[0].z = 0;
  const midpoint = replayAt(replay, 3);
  expect(midpoint.x).toBe(10);
  expect(Math.abs(midpoint.heading)).toBeCloseTo(Math.PI);
  expect(replayAt(replay, -20).elapsed).toBe(0);
  expect(replayAt(replay, Infinity).elapsed).toBe(0);
});

it('returns exact endpoints and tolerates one-frame recordings', () => {
  const replay = finishFlight();
  const end = replayAt(replay, replay.endedAt);
  expect(end.x).toBe(40);
  expect(end.events).toContain('complete');
  replay.frames = [replay.frames[0]];
  expect(replayAt(replay, 50).x).toBe(replay.frames[0].x);
});

it('validates replay bounds, ordering, event types, and mission-specific duration', () => {
  const replay = finishFlight();
  expect(validateReplay(replay)).toBe(true);
  const badPosition = structuredClone(replay);
  badPosition.frames[0].x = 10000;
  expect(validateReplay(badPosition)).toBe(false);
  const badTime = structuredClone(replay);
  badTime.frames[1].elapsed = -1;
  expect(validateReplay(badTime)).toBe(false);
  const badEvent = structuredClone(replay);
  badEvent.frames[0].events = ['script'] as never;
  expect(validateReplay(badEvent)).toBe(false);
  const badSeed = structuredClone(replay);
  badSeed.seed = -1;
  expect(validateReplay(badSeed)).toBe(false);
  const longPractice = finishFlight(createFlight('practice'), 1200);
  expect(validateReplay(longPractice)).toBe(true);
  const overlongMission = structuredClone(replay);
  overlongMission.endedAt = 10000;
  expect(validateReplay(overlongMission)).toBe(false);
});

it('persists only the five newest unique, valid recordings and survives storage errors', () => {
  const storage = memoryStorage();
  const replays = Array.from({ length: MAX_SAVED_REPLAYS + 2 }, (_, index) => {
    const replay = finishFlight();
    replay.id = `replay-${index}`;
    replay.createdAt = new Date(Date.UTC(2026, 10, index + 1)).toISOString();
    return replay;
  });
  for (const replay of replays) expect(saveReplay(replay, storage)).toBe(true);
  const saved = readReplays(storage);
  expect(saved).toHaveLength(MAX_SAVED_REPLAYS);
  expect(saved[0].id).toBe('replay-6');
  expect(saveReplay(replays[0], storage)).toBe(true);
  expect(readReplays(storage)[0].id).toBe('replay-0');
  expect(readReplays({ getItem() { throw new Error('blocked'); } })).toEqual([]);
  expect(saveReplay(replays[0], { getItem: () => '[]', setItem() { throw new Error('full'); } })).toBe(false);
  expect(storage.value.length).toBeGreaterThan(2);
  expect(REPLAY_KEY).toContain('replays');
});

it('filters malformed records, duplicate ids, and oversized archive data', () => {
  const good = finishFlight();
  const duplicate = { ...good, createdAt: '2026-11-24T13:00:00Z' };
  const storage = memoryStorage(JSON.stringify([good, duplicate, null, { id: 'fake' }]));
  expect(readReplays(storage)).toHaveLength(1);
  expect(readReplays({ getItem: () => 'x'.repeat(1_048_577) })).toEqual([]);
  expect(readReplays({ getItem: () => '{bad json' })).toEqual([]);
  expect(readReplays({ getItem: () => 'null' })).toEqual([]);
});

it('exports and imports the supported replay envelope, rejecting broken files', () => {
  const replay = finishFlight();
  const roundTrip = parseReplayJSON(exportReplayJSON(replay));
  expect(roundTrip).toEqual(replay);
  expect(() => parseReplayJSON('{')).toThrow(/valid JSON/);
  expect(() => parseReplayJSON(JSON.stringify({ game: 'other', version: 1, replay }))).toThrow(/supported/);
  expect(() => parseReplayJSON('x'.repeat(1_048_577))).toThrow(/too large/);
  expect(() => exportReplayJSON({ ...replay, frames: [] })).toThrow(/invalid/);
});

it('validates and replays later flight-school sectors with their increased core count', () => {
  const state = createFlight('practice', 30114);
  state.collected = state.mission.cores;
  const replay = finishFlight(state, 180.5);
  expect(replay.mission).toBe('practice');
  expect(replay.seed).toBe(30114);
  expect(replay.frames.at(-1)?.cores).toBe(4);
  expect(validateReplay(parseReplayJSON(exportReplayJSON(replay)))).toBe(true);
});

it('lists event markers in time order without exposing mutable frame arrays', () => {
  const replay = finishFlight();
  replay.frames[0].events = ['core', 'impact'];
  expect(replayEvents(replay).map(event => event.kind)).toEqual(['core', 'impact', 'complete']);
  const sampled = replayAt(replay, replay.frames[0].elapsed);
  sampled.events.push('failed');
  expect(replay.frames[0].events).not.toContain('failed');
});
