import type { FactionId } from '../game/types';

export interface LoreArchiveItem {
  id: string;
  sectorId: string;
  faction: FactionId;
  title: string;
  author: string;
  cycle: string;
  classification: 'PUBLIC' | 'GUILD' | 'RESTRICTED';
  body: string;
}

export const LORE_ARCHIVE: readonly LoreArchiveItem[] = [
  {
    id: 'lore_01',
    sectorId: 'kepler_hub',
    faction: 'station_authority',
    title: 'Charter Directive 01: The Landing Corridor',
    author: 'Commander Elena Vance',
    cycle: 'CYCLE 398.04',
    classification: 'PUBLIC',
    body: 'Every pilot who flies out of Kepler Central learns the same rule before their first solo: speed gets you to the belt, but discipline brings you through the 23-meter gate under 12 m/s.',
  },
  {
    id: 'lore_02',
    sectorId: 'first_light_belt',
    faction: 'survey_corps',
    title: 'Anomaly Memo: 14 Hz Carrier',
    author: 'Dr. Soren Lindqvist',
    cycle: 'CYCLE 412.09',
    classification: 'PUBLIC',
    body: 'Relay Buoy 04 did not fail from radiation. Its internal clock was phase-locked to a 14 Hz gravitational ripple coming from outside the inner ring.',
  },
  {
    id: 'lore_03',
    sectorId: 'haven_corridor',
    faction: 'rescue_authority',
    title: 'After-Action Report: Shuttle Icarus',
    author: 'Captain Mara Chen',
    cycle: 'CYCLE 413.21',
    classification: 'PUBLIC',
    body: 'Three life-pods recovered along Haven Corridor. Crew reported zero warning before main bus voltage collapsed. Tractor towing kept pod hulls intact.',
  },
  {
    id: 'lore_04',
    sectorId: 'cinder_drift',
    faction: 'salvagers_guild',
    title: 'Meridian Manifest Addendum',
    author: 'Foreman Jax Vance',
    cycle: 'CYCLE 414.05',
    classification: 'GUILD',
    body: 'Official manifest listed ore-grade titanium. Actual hold contained six prototype harmonic dampeners—someone was building a shield against the Abyssal pulse.',
  },
  {
    id: 'lore_05',
    sectorId: 'outer_belt',
    faction: 'survey_corps',
    title: 'Optical Sweep #88',
    author: 'Observer Unit 7',
    cycle: 'CYCLE 414.18',
    classification: 'PUBLIC',
    body: 'Deep-Field Telescope locked onto a non-natural metallic reflection beyond Echo Station. Surface geometry suggests pre-charter fabrication.',
  },
  {
    id: 'lore_06',
    sectorId: 'solstice_forge',
    faction: 'salvagers_guild',
    title: 'Refinery Safety Bulletin',
    author: 'Yardmaster T. Briggs',
    cycle: 'CYCLE 414.27',
    classification: 'PUBLIC',
    body: 'Cryo-sample couriers are reminded that Crane Spire 09 swings on a 14-second cycle. Route around the gantry arm during timed runs.',
  },
  {
    id: 'lore_07',
    sectorId: 'silent_expanse',
    faction: 'rescue_authority',
    title: 'Vesper Beacon Last Ping',
    author: 'Automated Relay',
    cycle: 'CYCLE 415.02',
    classification: 'PUBLIC',
    body: 'Signal strength 4%. Solar array shadowed by basalt shelf. Requesting Pathfinder-class tug with deep-scan array.',
  },
  {
    id: 'lore_08',
    sectorId: 'echo_station',
    faction: 'survey_corps',
    title: 'Echo Outpost Evacuation Order',
    author: 'Dr. Soren Lindqvist',
    cycle: 'CYCLE 415.12',
    classification: 'RESTRICTED',
    body: 'Electrical storms around the monolith intensified by 300% after our calibration ping. Personnel evacuated to Kepler Hub; data cores left in orbit.',
  },
  {
    id: 'lore_09',
    sectorId: 'obsidian_rift',
    faction: 'salvagers_guild',
    title: 'Goliath Bow Salvage Rights',
    author: 'Foreman Jax Vance',
    cycle: 'CYCLE 415.20',
    classification: 'GUILD',
    body: 'Guild Charter grants 100% salvage rights on loose prototype coils in Obsidian Rift to any pilot rated Rank 4 or higher.',
  },
  {
    id: 'lore_10',
    sectorId: 'kepler_abyss',
    faction: 'station_authority',
    title: 'Operation Frontier Gate: Final Brief',
    author: 'Commander Elena Vance',
    cycle: 'CYCLE 416.01',
    classification: 'RESTRICTED',
    body: 'With the harmonic dampener installed, the Archon Relic Gate no longer disrupts inner-ring relays. The outer frontier is open.',
  },
];

export function filterLoreBySector(sectorId: string): LoreArchiveItem[] {
  return LORE_ARCHIVE.filter(item => item.sectorId === sectorId);
}

export function filterLoreByFaction(faction: FactionId): LoreArchiveItem[] {
  return LORE_ARCHIVE.filter(item => item.faction === faction);
}
