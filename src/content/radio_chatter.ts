import type { FactionId, MissionCategory } from '../game/types';

export interface ChatterLine {
  id: string;
  speaker: string;
  channel: string;
  category: MissionCategory | 'general' | 'emergency' | 'hazard';
  faction?: FactionId;
  text: string;
  priority: 'routine' | 'alert' | 'story';
}

export const CHATTER_LIBRARY: readonly ChatterLine[] = [
  { id: 'c01', speaker: 'Commander Vance', channel: 'KEPLER-ATC', category: 'general', faction: 'station_authority', text: 'Runway beacons are green. Keep your approach vector clean on return.', priority: 'routine' },
  { id: 'c02', speaker: 'Traffic Control', channel: 'KEPLER-ATC', category: 'general', faction: 'station_authority', text: 'Civilian freighter Borealis clearing outer lane—watch your lateral drift.', priority: 'routine' },
  { id: 'c03', speaker: 'Foreman Jax', channel: 'GUILD-NET', category: 'salvage', faction: 'salvagers_guild', text: 'Plenty of intact plating out there if you feather your tractor beam.', priority: 'routine' },
  { id: 'c04', speaker: 'Foreman Jax', channel: 'GUILD-NET', category: 'salvage', faction: 'salvagers_guild', text: 'Optional relics are pinging near the rim. High risk, high payout.', priority: 'story' },
  { id: 'c05', speaker: 'Captain Chen', channel: 'RESCUE-01', category: 'rescue', faction: 'rescue_authority', text: 'Life-pod transponders are weak. Lock tractor gently to avoid hull stress.', priority: 'routine' },
  { id: 'c06', speaker: 'Captain Chen', channel: 'RESCUE-01', category: 'rescue', faction: 'rescue_authority', text: 'Med-bay is prepped and pressurized. Bring those pilots home.', priority: 'story' },
  { id: 'c07', speaker: 'Dr. Lindqvist', channel: 'CORPS-LAB', category: 'scan', faction: 'survey_corps', text: 'Hold steady inside the anomaly perimeter until the harmonic scan reaches 100%.', priority: 'routine' },
  { id: 'c08', speaker: 'Dr. Lindqvist', channel: 'CORPS-LAB', category: 'scan', faction: 'survey_corps', text: 'That resonance pattern is repeating—record every node you can reach.', priority: 'story' },
  { id: 'c09', speaker: 'Dock Marshal', channel: 'KEPLER-ATC', category: 'delivery', faction: 'station_authority', text: 'Cryo-cargo stability is sensitive to hard impacts. Use your shield pulse near rocks.', priority: 'routine' },
  { id: 'c10', speaker: 'Ship AI', channel: 'SYS-ALERT', category: 'emergency', text: 'Thruster manifold pressure dropping. Hold Repair [R] to purge the line.', priority: 'alert' },
  { id: 'c11', speaker: 'Ship AI', channel: 'SYS-ALERT', category: 'emergency', text: 'Cryo-reserve line fracture detected. Seal valve immediately.', priority: 'alert' },
  { id: 'c12', speaker: 'Orbital Watch', channel: 'HAZARD-CH', category: 'hazard', text: 'Coronal flare incoming—radiator cooling will be reduced for 18 seconds.', priority: 'alert' },
  { id: 'c13', speaker: 'Orbital Watch', channel: 'HAZARD-CH', category: 'hazard', text: 'Ionized dust storm forming ahead. Expect scanner jitter.', priority: 'alert' },
  { id: 'c14', speaker: 'Patrol-04', channel: 'SEC-BAND', category: 'general', faction: 'station_authority', text: 'All quiet on the inner belt. Happy hunting, Pathfinder.', priority: 'routine' },
];

export function pickContextualChatter(
  category: MissionCategory | 'general' | 'emergency' | 'hazard',
  seed: number
): ChatterLine {
  const pool = CHATTER_LIBRARY.filter(c => c.category === category);
  const list = pool.length > 0 ? pool : CHATTER_LIBRARY;
  return list[Math.abs(seed) % list.length];
}
