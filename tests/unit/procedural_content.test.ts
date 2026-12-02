import { describe, expect, it } from 'vitest';
import { findManifestByKind, getSectorManifest, totalSectorEstimatedValue } from '../../src/content/procedural_sectors';
import { queryDispatchLines } from '../../src/content/dialogue_bank';
import { getShipComponents } from '../../src/content/ship_schematics';
import { getHandbookByModule } from '../../src/content/pilot_handbook';
import { getSectorDossier } from '../../src/content/sector_atlas_data';
import { filterLoreBySector } from '../../src/content/lore_archives';
import { getDialoguesForFaction } from '../../src/content/dialogues_extended';

describe('procedural content catalogs', () => {
  it('provides sector manifests, dispatch lines, schematics, handbook, lore, and dialogues', () => {
    expect(getSectorManifest('cinder_drift')).toHaveLength(20);
    expect(findManifestByKind('escape_pod').length).toBeGreaterThan(0);
    expect(totalSectorEstimatedValue('kepler_abyss')).toBeGreaterThan(1000);
    expect(queryDispatchLines('survey_corps', 'scan', 'in_flight').length).toBeGreaterThan(0);
    expect(getShipComponents('pathfinder', 'engines')).toHaveLength(5);
    expect(getHandbookByModule('salvage').length).toBeGreaterThan(0);
    expect(getSectorDossier('echo_station')?.landmarks.length).toBeGreaterThanOrEqual(2);
    expect(filterLoreBySector('first_light_belt').length).toBeGreaterThan(0);
    expect(getDialoguesForFaction('rescue_authority').length).toBeGreaterThan(0);
  });
});
