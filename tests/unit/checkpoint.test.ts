import { expect, it } from 'vitest';
import { readCheckpoint, saveCheckpoint } from '../../src/game/checkpoint';
import { createFlight } from '../../src/game/model';

it('restores recovery and metrics into a paused deterministic daily sector', () => {
  let data = '';
  const storage = { getItem: () => data, setItem: (_: string, value: string) => { data = value; } };
  const state = createFlight('daily', 12345);
  state.cores[0].collected = true;
  state.collected = 1;
  state.position = { x: 30, z: -100 };
  state.elapsed = 20;
  state.metrics.travelled = 90;
  expect(saveCheckpoint(state, storage)).toBe(true);
  const restored = readCheckpoint(storage)!;
  expect(restored.phase).toBe('paused');
  expect(restored.collected).toBe(1);
  expect(restored.mission.seed).toBe(12345);
  expect(restored.asteroids).toEqual(state.asteroids);
  expect(restored.position).toEqual(state.position);
  expect(restored.metrics).toEqual(state.metrics);
});

it('restores the correct difficulty after continuing flight school in a later sector', () => {
  let data = '';
  const storage = { getItem: () => data, setItem: (_: string, value: string) => { data = value; } };
  const state = createFlight('practice', 30118);
  state.elapsed = 1200;
  state.cores[0].collected = true;
  state.collected = 1;
  expect(saveCheckpoint(state, storage)).toBe(true);

  const restored = readCheckpoint(storage)!;
  expect(restored.mission.seed).toBe(30118);
  expect(restored.mission.cores).toBe(6);
  expect(restored.mission.asteroids).toBe(60);
  expect(restored.elapsed).toBe(1200);
  expect(restored.collected).toBe(1);
});

it('rejects corrupted coordinates, duplicate recovered ids, and terminal flights', () => {
  let data = '';
  const storage = { getItem: () => data, setItem: (_: string, value: string) => { data = value; } };
  const state = createFlight('survey');
  saveCheckpoint(state, storage);
  const checkpoint = JSON.parse(data);
  checkpoint.recovered = [0, 0];
  expect(readCheckpoint({ getItem: () => JSON.stringify(checkpoint) })).toBeNull();
  checkpoint.recovered = [];
  checkpoint.position.x = 10000;
  expect(readCheckpoint({ getItem: () => JSON.stringify(checkpoint) })).toBeNull();
  state.phase = 'complete';
  expect(saveCheckpoint(state, storage)).toBe(false);
});
