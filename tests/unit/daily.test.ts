import { expect, it } from 'vitest';
import { dailySeed, readDailyRecord } from '../../src/game/daily';
import { createFlight } from '../../src/game/model';

it('shares a sector within a UTC day and changes it at midnight', () => {
  const before = dailySeed(new Date('2026-11-22T23:59:59Z'));
  expect(before).toBe(dailySeed(new Date('2026-11-22T00:00:00Z')));
  const after = dailySeed(new Date('2026-11-23T00:00:00Z'));
  expect(after).not.toBe(before);
  expect(createFlight('daily', before)).toEqual(createFlight('daily', before));
  expect(createFlight('daily', after).asteroids).not.toEqual(createFlight('daily', before).asteroids);
});

it('keeps daily records bound to their own sector', () => {
  const storage = { getItem: () => '{"seed":123,"score":9000}' };
  expect(readDailyRecord(123, storage)).toBe(9000);
  expect(readDailyRecord(124, storage)).toBe(0);
  expect(readDailyRecord(123, { getItem: () => 'broken' })).toBe(0);
});
