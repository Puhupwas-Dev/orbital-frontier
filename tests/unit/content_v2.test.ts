import { describe, expect, it } from 'vitest';
import { EQUIPMENT_CALIBRATIONS, getCalibrationsForShip } from '../../src/content/equipment_blueprints';
import { getWeatherForSector, ORBITAL_WEATHER_ATLAS } from '../../src/content/orbital_weather_atlas';
import { getDrillsForTrack, TACTICAL_DRILLS_CATALOG } from '../../src/content/tactical_drills_catalog';

describe('expanded content catalogs v2', () => {
  it('provides equipment calibrations, orbital weather forecasts, and tactical drills', () => {
    expect(EQUIPMENT_CALIBRATIONS.length).toBeGreaterThan(200);
    expect(getCalibrationsForShip('aegis', 'reinforced_shield_core').length).toBeGreaterThan(0);

    expect(ORBITAL_WEATHER_ATLAS.length).toBeGreaterThan(200);
    expect(getWeatherForSector('echo_station').length).toBeGreaterThan(0);

    expect(TACTICAL_DRILLS_CATALOG.length).toBeGreaterThan(200);
    expect(getDrillsForTrack('rescue', 2).length).toBeGreaterThan(0);
  });
});
