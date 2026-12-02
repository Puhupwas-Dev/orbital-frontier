import type { CampaignChapter, EnvironmentalLog, PilotProfile } from './types';

export const CAMPAIGN_CHAPTERS: readonly CampaignChapter[] = [
  {
    id: 'ch1_dark_beacons',
    chapter: 1,
    title: 'Silent Relays',
    faction: 'station_authority',
    sectorId: 'first_light_belt',
    missionCategory: 'salvage',
    briefing: 'Three orbital relay beacons in First Light Belt stopped transmitting simultaneously. Recover their flight recorders before the solar wind scrambles their memory cores.',
    dispatcherIntro: 'Pathfinder, Commander Vance here. Something cleanly severed our inner-ring relays. Bring those recorders back intact.',
    objectiveSummary: 'Recover survey relays & flight recorders in First Light Belt',
    rewardCredits: 900,
    rewardReputation: 15,
    consequenceNote: 'Recorders reveal a rhythmic gravitational pulse originating beyond Haven Corridor.',
  },
  {
    id: 'ch2_haven_sos',
    chapter: 2,
    title: 'Adrift in Haven',
    faction: 'rescue_authority',
    sectorId: 'haven_corridor',
    missionCategory: 'rescue',
    briefing: 'A Survey Corps shuttle lost main power while investigating the pulse. Locate their escape pods in Haven Corridor and escort them home.',
    dispatcherIntro: 'Captain Chen is holding the med-bay open. Those scientists saw what triggered the blackout—don’t leave them out there.',
    objectiveSummary: 'Rescue stranded Survey Corps pods in Haven Corridor',
    rewardCredits: 1200,
    rewardReputation: 20,
    prerequisiteChapter: 1,
    consequenceNote: 'Rescued crew provides coordinates to the abandoned Echo Research Outpost.',
  },
  {
    id: 'ch3_cinder_ledger',
    chapter: 3,
    title: 'The Cinder Ledger',
    faction: 'salvagers_guild',
    sectorId: 'cinder_drift',
    missionCategory: 'salvage',
    briefing: 'Foreman Jax reports an unregistered freighter broke apart in Cinder Drift carrying prototype harmonic dampeners.',
    dispatcherIntro: 'Someone was hauling restricted dampeners without a flight plan. Salvage the cargo manifests before the Guild strips the hull.',
    objectiveSummary: 'Recover manifests and dampener coils in Cinder Drift',
    rewardCredits: 1500,
    rewardReputation: 22,
    prerequisiteChapter: 2,
    consequenceNote: 'Manifests link the shipment to an unauthorized deep-orbit experiment at Echo Outpost.',
  },
  {
    id: 'ch4_echo_harmonic',
    chapter: 4,
    title: 'Echoes Beneath the Dust',
    faction: 'survey_corps',
    sectorId: 'echo_station',
    missionCategory: 'scan',
    briefing: 'Scan the harmonic anomalies surrounding Echo Research Outpost and reactivate its dormant beacon to download the final research log.',
    dispatcherIntro: 'Director Lindqvist is watching live telemetry. Fly steady through the storm and map every harmonic node.',
    objectiveSummary: 'Scan harmonic anomalies around Echo Research Outpost',
    rewardCredits: 1850,
    rewardReputation: 28,
    prerequisiteChapter: 3,
    consequenceNote: 'Triangulation pinpoints a pre-collapse structure inside the Kepler Abyssal Ring.',
  },
  {
    id: 'ch5_abyssal_gate',
    chapter: 5,
    title: 'The Frontier Gate',
    faction: 'station_authority',
    sectorId: 'kepler_abyss',
    missionCategory: 'delivery',
    briefing: 'Carry the calibrated dampener core into the Kepler Abyssal Ring, stabilize the relic gate, and return before the gravitational surge closes the corridor.',
    dispatcherIntro: 'All four factions are on the same frequency tonight, Pathfinder. Bring the frontier home.',
    objectiveSummary: 'Stabilize the Archon Relic Gate and return to Kepler Central Dock',
    rewardCredits: 2800,
    rewardReputation: 40,
    prerequisiteChapter: 4,
    consequenceNote: 'The Anomaly stabilizes into a permanent deep-space transit beacon, opening the outer frontier.',
  },
];

export const ENVIRONMENTAL_LOGS: readonly EnvironmentalLog[] = [
  {
    id: 'log_first_light_belt_0',
    title: 'Relay Buoy 04 — Maintenance Log',
    author: 'Tech. Officer R. Patel',
    sectorId: 'first_light_belt',
    timestamp: 'CYCLE 412.08',
    excerpt: 'Sub-carrier noise spiked at 03:00 UTC. Not solar static—clean 14 Hz intervals, repeating every 90 seconds.',
    discovered: false,
  },
  {
    id: 'log_haven_corridor_0',
    title: 'Shuttle Icarus — Black Box Fragment',
    author: 'Pilot K. Alvarez',
    sectorId: 'haven_corridor',
    timestamp: 'CYCLE 413.19',
    excerpt: 'Nav compass spun 180 degrees without thruster input. Pods jettisoned cleanly. Hoping Rescue Authority catches our flare.',
    discovered: false,
  },
  {
    id: 'log_cinder_drift_0',
    title: 'Barge Meridian — Cargo Manifest',
    author: 'Quartermaster H. Cole',
    sectorId: 'cinder_drift',
    timestamp: 'CYCLE 414.02',
    excerpt: 'Six dampener coils loaded under sealed Station Authority clearance. Destination scrubbed from public ledger.',
    discovered: false,
  },
  {
    id: 'log_echo_station_0',
    title: 'Echo Outpost — Director’s Voice Note',
    author: 'Dr. S. Lindqvist',
    sectorId: 'echo_station',
    timestamp: 'CYCLE 415.11',
    excerpt: 'The monolith isn’t a rock formation. It’s a passive orbital anchor—and it’s answering our calibration pings.',
    discovered: false,
  },
  {
    id: 'log_kepler_abyss_0',
    title: 'Archon Gate — Final Telemetry',
    author: 'Automated Beacon',
    sectorId: 'kepler_abyss',
    timestamp: 'CYCLE 416.00',
    excerpt: 'Harmonic resonance synchronized. Outer corridor cleared for frontier navigation.',
    discovered: false,
  },
];

export function nextCampaignChapter(profile: PilotProfile): CampaignChapter | null {
  return CAMPAIGN_CHAPTERS.find(c => c.chapter === profile.campaignProgress + 1) ?? null;
}

export function completeCampaignChapter(profile: PilotProfile, chapterNumber: number): CampaignChapter | null {
  const chapter = CAMPAIGN_CHAPTERS.find(c => c.chapter === chapterNumber);
  if (!chapter) return null;
  if (profile.campaignProgress < chapterNumber) {
    profile.campaignProgress = chapterNumber;
    profile.credits += chapter.rewardCredits;
    profile.reputation[chapter.faction] = (profile.reputation[chapter.faction] ?? 0) + chapter.rewardReputation;
    if (!profile.storyFlags.includes(`completed_${chapter.id}`)) {
      profile.storyFlags.push(`completed_${chapter.id}`);
    }
  }
  return chapter;
}

export function discoverEnvironmentalLog(profile: PilotProfile, logId: string): EnvironmentalLog | null {
  const log = ENVIRONMENTAL_LOGS.find(l => l.id === logId);
  if (!log) return null;
  if (!profile.discoveredLogs.includes(logId)) {
    profile.discoveredLogs.push(logId);
  }
  return { ...log, discovered: true };
}
