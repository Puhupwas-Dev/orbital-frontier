import { expect, it } from 'vitest';
import { nextCameraMode, readFlightSettings } from '../../src/game/settings';

it('cycles camera views and restores only recognized saved modes', () => {
  expect(nextCameraMode('close')).toBe('chase');
  expect(nextCameraMode('chase')).toBe('overhead');
  expect(readFlightSettings({ getItem: () => '{"camera":"overhead"}' }).camera).toBe('overhead');
  expect(readFlightSettings({ getItem: () => '{"camera":"unknown"}' }).camera).toBe('chase');
  expect(readFlightSettings({ getItem: () => 'null' }).camera).toBe('chase');
});

it('bounds saved volume and recovers a missing or invalid audio setting', () => {
  expect(readFlightSettings({ getItem: () => '{"volume":3}' }).volume).toBe(1);
  expect(readFlightSettings({ getItem: () => '{"volume":-1}' }).volume).toBe(0);
  expect(readFlightSettings({ getItem: () => '{"volume":"loud"}' }).volume).toBe(0.7);
});

it('bounds steering response and requires an explicit boolean to invert', () => {
  const setting = readFlightSettings({ getItem: () => '{"steering":0.1,"invertSteering":"yes"}' });
  expect(setting.steering).toBe(0.5);
  expect(setting.invertSteering).toBe(false);
  expect(readFlightSettings({ getItem: () => '{"invertSteering":true}' }).invertSteering).toBe(true);
});

it('restores accessible display choices with safe defaults', () => {
  const setting = readFlightSettings({ getItem: () => '{"motion":"reduced","contrast":true,"largeText":true}' });
  expect(setting.motion).toBe('reduced');
  expect(setting.contrast).toBe(true);
  expect(setting.largeText).toBe(true);
  expect(readFlightSettings({ getItem: () => '{"motion":"invalid"}' }).motion).toBe('system');
});
