import type { FactionId } from '../game/types';

export interface SectorDossier {
  sectorId: string;
  orbitalAltitudeKm: number;
  inclinationDeg: number;
  dominantMineral: string;
  trafficDensity: 'low' | 'moderate' | 'high' | 'restricted';
  recommendedShip: string;
  recommendedPower: 'balanced' | 'pursuit' | 'defense' | 'salvage';
  environmentalProfile: string;
  tacticalNotes: string[];
  landmarks: {
    id: string;
    name: string;
    classification: string;
    coordinates: string;
    status: string;
    loreSummary: string;
  }[];
  factionPresence: Record<FactionId, number>;
}

export const SECTOR_DOSSIERS: readonly SectorDossier[] = [
  {
    sectorId: 'kepler_hub',
    orbitalAltitudeKm: 420,
    inclinationDeg: 12.4,
    dominantMineral: 'Refined Titanium-Silicate',
    trafficDensity: 'high',
    recommendedShip: 'Pathfinder PF-01',
    recommendedPower: 'balanced',
    environmentalProfile: 'Stabilized orbital corridor with active traffic control beacons and minimal micro-debris.',
    tacticalNotes: [
      'Docking corridor beacons are permanently illuminated along the central axis.',
      'Ideal calibration zone for testing lateral thrusters and tractor beam tension.',
      'Station repair cranes operate continuously; maintain safe clearance near the central ring.',
    ],
    landmarks: [
      {
        id: 'kepler_ring',
        name: 'Kepler Orbital Ring',
        classification: 'Primary Station Anchor',
        coordinates: '00° 00′ N / 00° 00′ E',
        status: 'OPERATIONAL',
        loreSummary: 'Constructed during the First Frontier Charter as the central staging dock for all outer-belt expeditions.',
      },
      {
        id: 'dockyard_alpha',
        name: 'Dockyard Alpha Gantry',
        classification: 'Maintenance & Refit Bay',
        coordinates: '00° 04′ N / 00° 12′ E',
        status: 'ACTIVE',
        loreSummary: 'Houses automated welding drones, cryo-fuel manifolds, and hull plating presses.',
      },
    ],
    factionPresence: { station_authority: 90, survey_corps: 50, rescue_authority: 65, salvagers_guild: 40 },
  },
  {
    sectorId: 'first_light_belt',
    orbitalAltitudeKm: 680,
    inclinationDeg: 18.2,
    dominantMineral: 'Iron-Nickel & Quartz',
    trafficDensity: 'moderate',
    recommendedShip: 'Pathfinder PF-01',
    recommendedPower: 'salvage',
    environmentalProfile: 'Low-density asteroid belt bathed in steady solar illumination with clear sightlines.',
    tacticalNotes: [
      'Launch corridor is swept clear of large boulders for the first 120 meters.',
      'Use tractor beam [G] on drifting survey cores to save boost reserve.',
      'Relay Buoy 04 contains an early environmental log detailing the 14 Hz anomaly.',
    ],
    landmarks: [
      {
        id: 'relay_buoy_04',
        name: 'Relay Buoy 04',
        classification: 'Telemetry Beacon',
        coordinates: '14° 22′ N / 48° 19′ E',
        status: 'INTERMITTENT',
        loreSummary: 'First automated relay to record the rhythmic gravitational pulse from the outer rim.',
      },
      {
        id: 'survey_wreck_aurora',
        name: 'Survey Wreck Aurora',
        classification: 'Decommissioned Probe',
        coordinates: '19° 05′ S / 61° 44′ W',
        status: 'DERELICT',
        loreSummary: 'A retired mapping probe whose exterior hatches still respond to proximity wake-up pings.',
      },
    ],
    factionPresence: { station_authority: 45, survey_corps: 85, rescue_authority: 30, salvagers_guild: 35 },
  },
  {
    sectorId: 'haven_corridor',
    orbitalAltitudeKm: 910,
    inclinationDeg: 24.6,
    dominantMineral: 'Carbonaceous Chondrite',
    trafficDensity: 'high',
    recommendedShip: 'Aegis AR-88',
    recommendedPower: 'defense',
    environmentalProfile: 'Busy commercial transit lane crossed by civilian haulers and emergency responders.',
    tacticalNotes: [
      'Watch for crossing civilian vessels along the mid-ring orbit.',
      'Escape pods are fragile—keep tractor tension below 80% when towing.',
      'Haven Medical Relay provides priority transponder triangulation.',
    ],
    landmarks: [
      {
        id: 'haven_med_relay',
        name: 'Haven Medical Relay',
        classification: 'Rescue Staging Buoy',
        coordinates: '28° 11′ N / 102° 04′ E',
        status: 'OPERATIONAL',
        loreSummary: 'Automated triage beacon maintained by the Orbital Rescue Authority.',
      },
      {
        id: 'pod_array',
        name: 'Drifting Escape Pod Array',
        classification: 'Distress Cluster',
        coordinates: '31° 40′ N / 114° 29′ E',
        status: 'DISTRESS',
        loreSummary: 'Jettisoned life-pods from Shuttle Icarus following its sudden compass inversion.',
      },
    ],
    factionPresence: { station_authority: 55, survey_corps: 40, rescue_authority: 95, salvagers_guild: 25 },
  },
  {
    sectorId: 'cinder_drift',
    orbitalAltitudeKm: 1240,
    inclinationDeg: 31.8,
    dominantMineral: 'Scorched Slag & Heavy Metals',
    trafficDensity: 'low',
    recommendedShip: 'Titan TR-40',
    recommendedPower: 'salvage',
    environmentalProfile: 'Dense wreck graveyard with loose structural panels and periodic electrical shear.',
    tacticalNotes: [
      'Breakable wreck panels can be cleared or avoided; high-speed impacts risk manifold faults.',
      'Check the outer rim for optional Guild Titanium Vaults.',
      'Keep Repair [R] ready if crossing ionized dust pockets.',
    ],
    landmarks: [
      {
        id: 'barge_meridian',
        name: 'Derelict Barge Meridian',
        classification: 'Broken Ore Hauler',
        coordinates: '42° 18′ N / 19° 55′ W',
        status: 'FRACTURED',
        loreSummary: 'Split in two during an unlogged cargo transfer; its manifest hints at restricted dampener coils.',
      },
      {
        id: 'scorched_silo',
        name: 'Scorched Fuel Silo',
        classification: 'Abandoned Depot',
        coordinates: '45° 02′ N / 27° 11′ W',
        status: 'DORMANT',
        loreSummary: 'Old Guild refueling cistern still holding trace cryo-reserve canisters.',
      },
    ],
    factionPresence: { station_authority: 20, survey_corps: 25, rescue_authority: 20, salvagers_guild: 95 },
  },
  {
    sectorId: 'outer_belt',
    orbitalAltitudeKm: 1580,
    inclinationDeg: 36.0,
    dominantMineral: 'Silicate & Olivine',
    trafficDensity: 'low',
    recommendedShip: 'Specter SP-17',
    recommendedPower: 'pursuit',
    environmentalProfile: 'Wide, dense asteroid field with deep shadows and scattered survey cores.',
    tacticalNotes: [
      'Large boulders cast dynamic shadows—use your proximity scanner to track targets.',
      'Equipping Harmonic Scan Array reveals bonus relics early.',
      'Conserve boost for long lateral crossings between clusters.',
    ],
    landmarks: [
      {
        id: 'deep_telescope',
        name: 'Deep-Field Telescope',
        classification: 'Optical Array',
        coordinates: '51° 33′ N / 73° 41′ E',
        status: 'STANDBY',
        loreSummary: 'Unmanned deep-space observatory pointed toward the Kepler Abyssal Ring.',
      },
      {
        id: 'shattered_moonlet',
        name: 'Shattered Moonlet',
        classification: 'Planetesimal Remnant',
        coordinates: '54° 12′ N / 82° 08′ E',
        status: 'UNSTABLE',
        loreSummary: 'Tidal fractures create natural canyons rich in mineral pockets.',
      },
    ],
    factionPresence: { station_authority: 30, survey_corps: 85, rescue_authority: 25, salvagers_guild: 60 },
  },
  {
    sectorId: 'solstice_forge',
    orbitalAltitudeKm: 1820,
    inclinationDeg: 19.5,
    dominantMineral: 'Refined Alloys & Cryo-Gas',
    trafficDensity: 'moderate',
    recommendedShip: 'Kestrel KS-09',
    recommendedPower: 'pursuit',
    environmentalProfile: 'Industrial refinery arc with heavy crane traffic and tight timed delivery lanes.',
    tacticalNotes: [
      'Fragile cryo-cargo contracts require smooth braking and shield discipline.',
      'Use lateral thrusters [Z/X] to thread between refinery struts.',
    ],
    landmarks: [
      {
        id: 'auto_smelter',
        name: 'Automated Smelter',
        classification: 'Refinery Core',
        coordinates: '60° 14′ N / 140° 22′ E',
        status: 'ACTIVE',
        loreSummary: 'Processes raw belt ore into station-grade structural plates.',
      },
      {
        id: 'crane_spire_09',
        name: 'Crane Spire 09',
        classification: 'Cargo Gantry',
        coordinates: '61° 49′ N / 144° 10′ E',
        status: 'OPERATIONAL',
        loreSummary: 'High-reach orbital crane loading outgoing supply barges.',
      },
    ],
    factionPresence: { station_authority: 60, survey_corps: 30, rescue_authority: 35, salvagers_guild: 85 },
  },
  {
    sectorId: 'silent_expanse',
    orbitalAltitudeKm: 2150,
    inclinationDeg: 44.2,
    dominantMineral: 'Dark Basalt',
    trafficDensity: 'low',
    recommendedShip: 'Kestrel KS-09',
    recommendedPower: 'pursuit',
    environmentalProfile: 'Low-light shadow zone where beacon signals attenuate rapidly.',
    tacticalNotes: [
      'Short extraction windows demand efficient route planning on the Sector Map.',
      'Use Dash [V] to clear long straightaways between beacons.',
    ],
    landmarks: [
      {
        id: 'dead_beacon_vesper',
        name: 'Dead Beacon Vesper',
        classification: 'Navigation Buoy',
        coordinates: '68° 05′ S / 151° 30′ E',
        status: 'DARK',
        loreSummary: 'Lost power during the first harmonic surge.',
      },
      {
        id: 'cold_hulk',
        name: 'Cold-Storage Hulk',
        classification: 'Abandoned Freighter',
        coordinates: '71° 22′ S / 159° 12′ E',
        status: 'DERELICT',
        loreSummary: 'Drifting freezer barge with intact emergency airlocks.',
      },
    ],
    factionPresence: { station_authority: 35, survey_corps: 45, rescue_authority: 80, salvagers_guild: 50 },
  },
  {
    sectorId: 'echo_station',
    orbitalAltitudeKm: 2490,
    inclinationDeg: 52.1,
    dominantMineral: 'Crystalline Quartz',
    trafficDensity: 'restricted',
    recommendedShip: 'Specter SP-17',
    recommendedPower: 'salvage',
    environmentalProfile: 'Gravitational harmonic zone with frequent electrical storms and anomaly clusters.',
    tacticalNotes: [
      'Hold steady near anomalies to complete harmonic scans to 100%.',
      'Watch fuel reserve inside ionized clouds.',
    ],
    landmarks: [
      {
        id: 'echo_core',
        name: 'Echo Outpost Core',
        classification: 'Research Station',
        coordinates: '76° 41′ N / 44° 18′ E',
        status: 'ABANDONED',
        loreSummary: 'Evacuated after the monolith began answering calibration pings.',
      },
      {
        id: 'harmonic_monolith',
        name: 'Harmonic Monolith',
        classification: 'Unclassified Structure',
        coordinates: '78° 09′ N / 49° 55′ E',
        status: 'RESONATING',
        loreSummary: 'Emits a steady 14 Hz gravitational carrier wave.',
      },
    ],
    factionPresence: { station_authority: 40, survey_corps: 95, rescue_authority: 30, salvagers_guild: 30 },
  },
  {
    sectorId: 'obsidian_rift',
    orbitalAltitudeKm: 2880,
    inclinationDeg: 61.7,
    dominantMineral: 'Obsidian Silicate & Titanium',
    trafficDensity: 'restricted',
    recommendedShip: 'Titan TR-40',
    recommendedPower: 'defense',
    environmentalProfile: 'Volatile fracture field with meteor showers and dense wreck debris.',
    tacticalNotes: [
      'Shield pulse [F] is essential when navigating meteor waves.',
      'High-value prototype components justify carrying an Auto-Weld Repair Rig.',
    ],
    landmarks: [
      {
        id: 'goliath_bow',
        name: 'Goliath Freighter Bow',
        classification: 'Mega-Wreck',
        coordinates: '82° 14′ N / 12° 04′ W',
        status: 'DERELICT',
        loreSummary: 'Severed bow section of a deep-space colony hauler.',
      },
      {
        id: 'plasma_beacon',
        name: 'Plasma Shear Beacon',
        classification: 'Hazard Warning Buoy',
        coordinates: '84° 50′ N / 18° 39′ W',
        status: 'WARNING',
        loreSummary: 'Marks the outer edge of the volatile fracture shelf.',
      },
    ],
    factionPresence: { station_authority: 15, survey_corps: 35, rescue_authority: 25, salvagers_guild: 90 },
  },
  {
    sectorId: 'kepler_abyss',
    orbitalAltitudeKm: 3420,
    inclinationDeg: 74.0,
    dominantMineral: 'Exotic Lattice & Basalt',
    trafficDensity: 'restricted',
    recommendedShip: 'Aegis AR-88',
    recommendedPower: 'balanced',
    environmentalProfile: 'Outermost charted ring featuring solar flares, electrical storms, and the Archon Relic Gate.',
    tacticalNotes: [
      'Bring upgraded shields and fuel cells for the final campaign sortie.',
      'Docking Assist helps stabilize final approach after stabilizing the gate.',
    ],
    landmarks: [
      {
        id: 'archon_gate',
        name: 'Archon Relic Gate',
        classification: 'Ancient Orbital Anchor',
        coordinates: '89° 00′ S / 00° 00′ E',
        status: 'ACTIVE',
        loreSummary: 'Pre-collapse transit ring resonating at the heart of the Kepler Anomaly.',
      },
      {
        id: 'blackbox_vault',
        name: 'Black-Box Vault',
        classification: 'Encrypted Archive',
        coordinates: '88° 12′ S / 14° 22′ E',
        status: 'SEALED',
        loreSummary: 'Contains the original survey logs from the first frontier expedition.',
      },
    ],
    factionPresence: { station_authority: 80, survey_corps: 80, rescue_authority: 70, salvagers_guild: 70 },
  },
];

export function getSectorDossier(sectorId: string): SectorDossier | undefined {
  return SECTOR_DOSSIERS.find(d => d.sectorId === sectorId);
}
