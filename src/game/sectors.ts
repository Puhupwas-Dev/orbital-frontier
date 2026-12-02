import type { Landmark, PilotProfile, SectorNode } from './types';
import { seededRandom } from './model';

export const SECTORS: readonly SectorNode[] = [
  {
    id: 'kepler_hub',
    name: 'Kepler Central Dock',
    region: 'Inner Ring',
    x: 50,
    y: 52,
    seed: 10421,
    hazardLevel: 1,
    discovered: true,
    cleared: true,
    faction: 'station_authority',
    landmarks: ['Kepler Orbital Ring', 'Dockyard Alpha'],
    description: 'Primary orbital hub with stabilized traffic lanes, repair gantries, and calibration beacons.',
    connectedTo: ['first_light_belt', 'haven_corridor'],
    recommendedRank: 1,
  },
  {
    id: 'first_light_belt',
    name: 'First Light Belt',
    region: 'Inner Ring',
    x: 34,
    y: 40,
    seed: 81427,
    hazardLevel: 1,
    discovered: true,
    cleared: false,
    faction: 'survey_corps',
    landmarks: ['Relay Buoy 04', 'Survey Wreck Aurora'],
    description: 'Calm mineral belt ideal for survey core recovery and tractor beam calibration.',
    connectedTo: ['kepler_hub', 'cinder_drift', 'outer_belt'],
    recommendedRank: 1,
  },
  {
    id: 'haven_corridor',
    name: 'Haven Corridor',
    region: 'Trade Lane',
    x: 68,
    y: 44,
    seed: 22914,
    hazardLevel: 2,
    discovered: false,
    cleared: false,
    faction: 'rescue_authority',
    landmarks: ['Haven Medical Relay', 'Drifting Escape Pod Array'],
    description: 'Busy transit corridor where civilian haulers occasionally lose maneuvering thrusters.',
    connectedTo: ['kepler_hub', 'solstice_forge', 'silent_expanse'],
    recommendedRank: 1,
  },
  {
    id: 'cinder_drift',
    name: 'Cinder Drift',
    region: 'Debris Shelf',
    x: 22,
    y: 26,
    seed: 44812,
    hazardLevel: 3,
    discovered: false,
    cleared: false,
    faction: 'salvagers_guild',
    landmarks: ['Derelict Barge Meridian', 'Scorched Fuel Silo'],
    description: 'High-yield salvage graveyard with loose hull plating and intermittent electrical shear.',
    connectedTo: ['first_light_belt', 'obsidian_rift'],
    recommendedRank: 2,
  },
  {
    id: 'outer_belt',
    name: 'The Outer Belt',
    region: 'Mid Frontier',
    x: 42,
    y: 22,
    seed: 19471,
    hazardLevel: 3,
    discovered: false,
    cleared: false,
    faction: 'survey_corps',
    landmarks: ['Deep-Field Telescope', 'Shattered Moonlet'],
    description: 'Dense silicate field hiding lost survey cores and unmapped mineral pockets.',
    connectedTo: ['first_light_belt', 'obsidian_rift', 'echo_station'],
    recommendedRank: 2,
  },
  {
    id: 'solstice_forge',
    name: 'Solstice Refinery',
    region: 'Industrial Arc',
    x: 78,
    y: 30,
    seed: 55109,
    hazardLevel: 3,
    discovered: false,
    cleared: false,
    faction: 'salvagers_guild',
    landmarks: ['Automated Smelter', 'Crane Spire 09'],
    description: 'Orbital refinery surrounded by slag clusters, cargo cranes, and fragile fuel canisters.',
    connectedTo: ['haven_corridor', 'echo_station'],
    recommendedRank: 3,
  },
  {
    id: 'silent_expanse',
    name: 'Silent Expanse',
    region: 'Deep Orbit',
    x: 74,
    y: 66,
    seed: 65924,
    hazardLevel: 4,
    discovered: false,
    cleared: false,
    faction: 'rescue_authority',
    landmarks: ['Dead Beacon Vesper', 'Cold-Storage Hulk'],
    description: 'Low-visibility shadow zone where distress beacons fade quickly and timing is critical.',
    connectedTo: ['haven_corridor', 'kepler_abyss'],
    recommendedRank: 3,
  },
  {
    id: 'echo_station',
    name: 'Echo Research Outpost',
    region: 'Anomaly Zone',
    x: 58,
    y: 14,
    seed: 77341,
    hazardLevel: 4,
    discovered: false,
    cleared: false,
    faction: 'survey_corps',
    landmarks: ['Echo Outpost Core', 'Harmonic Monolith'],
    description: 'Abandoned scientific outpost orbiting an unexplained gravitational harmonic.',
    connectedTo: ['outer_belt', 'solstice_forge', 'kepler_abyss'],
    recommendedRank: 4,
  },
  {
    id: 'obsidian_rift',
    name: 'Obsidian Rift',
    region: 'Outer Rim',
    x: 16,
    y: 12,
    seed: 90125,
    hazardLevel: 5,
    discovered: false,
    cleared: false,
    faction: 'salvagers_guild',
    landmarks: ['Goliath Freighter Bow', 'Plasma Shear Beacon'],
    description: 'Volatile fracture field rich in black-box recorders and high-value prototype components.',
    connectedTo: ['cinder_drift', 'outer_belt'],
    recommendedRank: 4,
  },
  {
    id: 'kepler_abyss',
    name: 'Kepler Abyssal Ring',
    region: 'Frontier Edge',
    x: 46,
    y: 80,
    seed: 99813,
    hazardLevel: 5,
    discovered: false,
    cleared: false,
    faction: 'station_authority',
    landmarks: ['Archon Relic Gate', 'Black-Box Vault'],
    description: 'The farthest charted orbit—site of the first disappearance and the source of the Anomaly.',
    connectedTo: ['silent_expanse', 'echo_station'],
    recommendedRank: 5,
  },
];

export function getSector(sectorId: string): SectorNode {
  return SECTORS.find(s => s.id === sectorId) ?? SECTORS[0];
}

export function discoverConnectedSectors(profile: PilotProfile, clearedSectorId: string): string[] {
  const newlyRevealed: string[] = [];
  if (!profile.clearedSectors.includes(clearedSectorId)) {
    profile.clearedSectors.push(clearedSectorId);
  }
  const node = getSector(clearedSectorId);
  for (const neighborId of node.connectedTo) {
    if (!profile.discoveredSectors.includes(neighborId)) {
      profile.discoveredSectors.push(neighborId);
      newlyRevealed.push(neighborId);
    }
  }
  return newlyRevealed;
}

export function generateSectorLandmarks(sectorId: string, seed: number): Landmark[] {
  const sector = getSector(sectorId);
  const rand = seededRandom(seed ^ 0x51a7);
  const landmarks: Landmark[] = [
    {
      id: `${sectorId}_station`,
      name: `${sector.name} Anchor`,
      kind: 'station',
      x: 0,
      z: 0,
      radius: 23,
      discovered: true,
      beaconActive: true,
      machineryOnline: true,
      description: 'Primary orbital docking platform and telemetry relay.',
    },
  ];

  const kinds: Landmark['kind'][] = ['wreck', 'relay', 'beacon', 'outpost', 'monolith'];
  sector.landmarks.forEach((title, idx) => {
    const angle = (idx + 0.5) * (Math.PI * 2 / Math.max(2, sector.landmarks.length)) + rand() * 0.7;
    const dist = 135 + rand() * 190;
    landmarks.push({
      id: `${sectorId}_lm_${idx}`,
      name: title,
      kind: kinds[(idx + sector.hazardLevel) % kinds.length],
      x: Math.sin(angle) * dist,
      z: -Math.cos(angle) * dist,
      radius: 18,
      discovered: false,
      doorOpen: false,
      beaconActive: false,
      machineryOnline: false,
      logId: `log_${sectorId}_${idx}`,
      description: `Handcrafted orbital landmark in ${sector.name}. Fly close or scan to activate systems.`,
    });
  });

  return landmarks;
}
