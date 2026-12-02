import { describe, expect, it } from 'vitest';
import { createDefaultProfile } from '../../src/game/progression';
import { discoverConnectedSectors, generateSectorLandmarks, SECTORS } from '../../src/game/sectors';

describe('sectors', () => {
  it('reveals connected sectors when clearing a region', () => {
    const profile = createDefaultProfile();
    const revealed = discoverConnectedSectors(profile, 'first_light_belt');
    expect(revealed.length).toBeGreaterThan(0);
    expect(profile.discoveredSectors).toContain('cinder_drift');
    expect(SECTORS.length).toBe(10);
  });

  it('generates handcrafted landmarks for each sector', () => {
    const landmarks = generateSectorLandmarks('echo_station', 77341);
    expect(landmarks.length).toBeGreaterThanOrEqual(3);
    expect(landmarks[0].kind).toBe('station');
  });
});
