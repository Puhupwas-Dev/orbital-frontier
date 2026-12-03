import { createFlight, formatTime, MISSIONS, WORLD_RADIUS, type FlightEvent, type FlightState, type MissionId } from './model';

export const REPLAY_KEY = 'orbital-frontier:replays:v1';
export const REPLAY_SAMPLE_SECONDS = 1;
export const MAX_REPLAY_FRAMES = 1800;
export const MAX_SAVED_REPLAYS = 5;
export const MAX_REPLAY_ARCHIVE_CHARS = 1_000_000;
export const MAX_REPLAY_FILE_BYTES = 1_048_576;

export type ReplayPhase = 'complete' | 'failed';
export type ReplayEventKind = 'core' | 'repair' | 'reserve' | 'impact' | 'complete' | 'failed';

export interface ReplayFrame {
  elapsed: number;
  x: number;
  z: number;
  heading: number;
  speed: number;
  hull: number;
  fuel: number;
  heat: number;
  cores: number;
  events: ReplayEventKind[];
}

export interface FlightReplay {
  id: string;
  createdAt: string;
  mission: MissionId;
  seed: number;
  phase: ReplayPhase;
  startedAt: number;
  endedAt: number;
  frames: ReplayFrame[];
}

export interface ReplayPosition {
  elapsed: number;
  x: number;
  z: number;
  heading: number;
  speed: number;
  hull: number;
  fuel: number;
  heat: number;
  cores: number;
  events: ReplayEventKind[];
}

export type ReplayStorage = Pick<Storage, 'getItem' | 'setItem'>;

let replaySequence = 0;

function eventKind(event: FlightEvent): ReplayEventKind | null {
  if (event.type === 'collect') return 'core';
  if (event.type === 'impact') return 'impact';
  if (event.type === 'supply') return event.kind;
  if (event.type === 'complete' || event.type === 'failed') return event.type;
  return null;
}

function snapshot(state: FlightState, events: ReplayEventKind[]): ReplayFrame {
  return {
    elapsed: Math.round(state.elapsed * 1000) / 1000,
    x: round(state.position.x),
    z: round(state.position.z),
    heading: round(normalizeAngle(state.heading)),
    speed: round(Math.hypot(state.velocity.x, state.velocity.z)),
    hull: round(state.hull),
    fuel: round(state.fuel),
    heat: round(state.heat),
    cores: state.collected,
    events: [...new Set(events)],
  };
}

function normalizeAngle(value: number): number {
  const turn = Math.PI * 2;
  return ((value + Math.PI) % turn + turn) % turn - Math.PI;
}

function round(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export class FlightRecorder {
  private readonly startedAt: number;
  private readonly mission: MissionId;
  private readonly seed: number;
  private readonly frames: ReplayFrame[] = [];
  private finished = false;

  constructor(state: FlightState) {
    this.startedAt = state.elapsed;
    this.mission = state.mission.id;
    this.seed = state.mission.seed >>> 0;
    this.capture(state, [], true);
  }

  capture(state: FlightState, events: readonly FlightEvent[] = [], force = false): void {
    if (this.finished || state.mission.id !== this.mission || (state.mission.seed >>> 0) !== this.seed || !Number.isFinite(state.elapsed)) return;
    if (state.phase !== 'flying' && state.phase !== 'complete' && state.phase !== 'failed') return;

    const markers = events.map(eventKind).filter((kind): kind is ReplayEventKind => kind !== null);
    if (state.phase === 'complete' || state.phase === 'failed') markers.push(state.phase);
    const last = this.frames[this.frames.length - 1];
    const elapsed = round(state.elapsed);
    const due = !last || elapsed - last.elapsed >= REPLAY_SAMPLE_SECONDS;
    if (!force && !due && markers.length === 0) return;

    const frame = snapshot(state, markers);
    if (last && elapsed <= last.elapsed) {
      last.x = frame.x;
      last.z = frame.z;
      last.heading = frame.heading;
      last.speed = frame.speed;
      last.hull = frame.hull;
      last.fuel = frame.fuel;
      last.heat = frame.heat;
      last.cores = frame.cores;
      last.events = [...new Set([...last.events, ...frame.events])];
      return;
    }
    this.frames.push(frame);
    this.trimFrames();
  }

  finish(state: FlightState, date = new Date()): FlightReplay | null {
    if (this.finished || (state.phase !== 'complete' && state.phase !== 'failed')) return null;
    this.capture(state, [], true);
    this.finished = true;
    const createdAt = Number.isFinite(date.getTime()) ? date.toISOString() : new Date(0).toISOString();
    const id = `${date.getTime()}-${this.mission}-${this.seed}-${++replaySequence}`;
    const frames = this.frames.map(frame => ({ ...frame, events: [...frame.events] }));
    const replay: FlightReplay = {
      id, createdAt, mission: this.mission, seed: this.seed, phase: state.phase,
      startedAt: this.startedAt, endedAt: Math.max(this.startedAt, state.elapsed), frames,
    };
    return validateReplay(replay) ? replay : null;
  }

  private trimFrames(): void {
    while (this.frames.length > MAX_REPLAY_FRAMES) {
      let remove = this.frames.findIndex((frame, index) => index > 0 && index < this.frames.length - 1 && frame.events.length === 0);
      if (remove < 0) remove = 1;
      this.frames.splice(remove, 1);
    }
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function finite(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function validEvent(value: unknown): value is ReplayEventKind {
  return value === 'core' || value === 'repair' || value === 'reserve' || value === 'impact' || value === 'complete' || value === 'failed';
}

export function validateReplay(value: unknown): value is FlightReplay {
  if (!isObject(value) || Object.keys(value).some(key => !['id', 'createdAt', 'mission', 'seed', 'phase', 'startedAt', 'endedAt', 'frames'].includes(key)) ||
    typeof value.id !== 'string' || value.id.length < 1 || value.id.length > 120) return false;
  if (typeof value.createdAt !== 'string' || !Number.isFinite(Date.parse(value.createdAt))) return false;
  const definition = MISSIONS.find(candidate => candidate.id === value.mission);
  if (!definition || !Number.isInteger(value.seed) || !finite(value.seed, 0, 0xffffffff)) return false;
  const mission = createFlight(definition.id, value.seed).mission;
  if (value.phase !== 'complete' && value.phase !== 'failed') return false;
  const maximumElapsed = mission.practice ? 86400 : mission.duration;
  if (!finite(value.startedAt, 0, maximumElapsed) || !finite(value.endedAt, value.startedAt, maximumElapsed)) return false;
  if (!Array.isArray(value.frames) || value.frames.length < 1 || value.frames.length > MAX_REPLAY_FRAMES) return false;

  let previous = value.startedAt - 0.001;
  for (const candidate of value.frames) {
    if (!isObject(candidate) || Object.keys(candidate).some(key => !['elapsed', 'x', 'z', 'heading', 'speed', 'hull', 'fuel', 'heat', 'cores', 'events'].includes(key)) ||
      !finite(candidate.elapsed, value.startedAt, value.endedAt)) return false;
    if (candidate.elapsed < previous) return false;
    previous = candidate.elapsed;
    if (!finite(candidate.x, -WORLD_RADIUS - 100, WORLD_RADIUS + 100) ||
      !finite(candidate.z, -WORLD_RADIUS - 100, WORLD_RADIUS + 100) ||
      !finite(candidate.heading, -1000, 1000) || !finite(candidate.speed, 0, 200) ||
      !finite(candidate.hull, 0, 100) || !finite(candidate.fuel, 0, 100) ||
      !finite(candidate.heat, 0, 100) || !Number.isInteger(candidate.cores) ||
      !finite(candidate.cores, 0, mission.cores) || !Array.isArray(candidate.events) || candidate.events.length > 6 ||
      candidate.events.some(event => !validEvent(event))) return false;
  }
  return true;
}

export function readReplays(storage?: Pick<Storage, 'getItem'>): FlightReplay[] {
  try {
    const source = storage ?? localStorage;
    const text = source.getItem(REPLAY_KEY) ?? '[]';
    if (text.length > MAX_REPLAY_ARCHIVE_CHARS) return [];
    const value: unknown = JSON.parse(text);
    if (!Array.isArray(value)) return [];
    const unique = new Set<string>();
    return value.filter((entry): entry is FlightReplay => {
      if (!validateReplay(entry) || unique.has(entry.id)) return false;
      unique.add(entry.id);
      return true;
    }).slice(0, MAX_SAVED_REPLAYS);
  } catch { return []; }
}

export function saveReplay(replay: FlightReplay, storage?: ReplayStorage): boolean {
  if (!validateReplay(replay)) return false;
  try {
    const target = storage ?? localStorage;
    const archive = [replay, ...readReplays(target).filter(entry => entry.id !== replay.id)].slice(0, MAX_SAVED_REPLAYS);
    const encoded = JSON.stringify(archive);
    if (encoded.length > MAX_REPLAY_ARCHIVE_CHARS) return false;
    target.setItem(REPLAY_KEY, encoded);
    return true;
  } catch { return false; }
}

export function replayAt(replay: FlightReplay, elapsed: number): ReplayPosition {
  const frames = replay.frames;
  if (!frames.length) return { elapsed: 0, x: 0, z: 0, heading: 0, speed: 0, hull: 0, fuel: 0, heat: 0, cores: 0, events: [] };
  const first = frames[0];
  const last = frames[frames.length - 1];
  const target = Number.isFinite(elapsed) ? Math.max(first.elapsed, Math.min(last.elapsed, elapsed)) : first.elapsed;
  let low = 0;
  let high = frames.length - 1;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (frames[middle].elapsed < target) low = middle + 1;
    else high = middle;
  }
  const right = frames[low];
  if (low === 0 || right.elapsed === target) return { ...right, events: [...right.events] };
  const left = frames[low - 1];
  const span = right.elapsed - left.elapsed;
  const fraction = span <= 0 ? 0 : (target - left.elapsed) / span;
  const headingDelta = shortestAngle(right.heading - left.heading);
  return {
    elapsed: target,
    x: interpolate(left.x, right.x, fraction), z: interpolate(left.z, right.z, fraction),
    heading: left.heading + headingDelta * fraction,
    speed: interpolate(left.speed, right.speed, fraction),
    hull: interpolate(left.hull, right.hull, fraction),
    fuel: interpolate(left.fuel, right.fuel, fraction),
    heat: interpolate(left.heat, right.heat, fraction),
    cores: fraction < 0.5 ? left.cores : right.cores,
    events: fraction < 1 ? [...left.events] : [...right.events],
  };
}

function interpolate(start: number, end: number, fraction: number): number {
  return start + (end - start) * fraction;
}

function shortestAngle(delta: number): number {
  const turn = Math.PI * 2;
  return ((delta + Math.PI) % turn + turn) % turn - Math.PI;
}

export function replayEvents(replay: FlightReplay): Array<{ elapsed: number; kind: ReplayEventKind }> {
  return replay.frames.flatMap(frame => frame.events.map(kind => ({ elapsed: frame.elapsed, kind })));
}

export function exportReplayJSON(replay: FlightReplay): string {
  if (!validateReplay(replay)) throw new Error('This flight replay is invalid.');
  return JSON.stringify({ game: 'orbital-frontier-flight-replay', version: 1, replay }, null, 2);
}

export function parseReplayJSON(text: string): FlightReplay {
  if (new TextEncoder().encode(text).byteLength > MAX_REPLAY_FILE_BYTES) throw new Error('This replay file is too large. The limit is 1 MB.');
  let value: unknown;
  try { value = JSON.parse(text); }
  catch { throw new Error('Choose a valid JSON flight replay.'); }
  if (!isObject(value) || value.game !== 'orbital-frontier-flight-replay' || value.version !== 1 || !validateReplay(value.replay)) {
    throw new Error('This file is not a supported flight replay.');
  }
  return value.replay;
}
export function formatReplayTime(seconds: number): string {
  return formatTime(Number.isFinite(seconds) ? Math.max(0, seconds) : 0);
}
