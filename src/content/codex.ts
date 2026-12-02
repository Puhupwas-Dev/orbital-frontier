import type { FactionId } from '../game/types';

export type CodexCategory = 'vessels' | 'factions' | 'sectors' | 'hazards' | 'protocols' | 'anomalies';

export interface CodexEntry {
  id: string;
  category: CodexCategory;
  title: string;
  subtitle: string;
  faction?: FactionId;
  clearanceLevel: 1 | 2 | 3;
  summary: string;
  sections: { heading: string; body: string }[];
  tags: string[];
}

export const CODEX_ENTRIES: readonly CodexEntry[] = [
  {
    id: 'codex_pathfinder_frame',
    category: 'vessels',
    title: 'Pathfinder PF-01 Survey Frame',
    subtitle: 'Standard-issue Kepler orbital utility craft',
    faction: 'survey_corps',
    clearanceLevel: 1,
    summary: 'Modular twin-nacelle survey hull engineered for low-mass orbital maneuvering, tractor beam towing, and rapid docking.',
    sections: [
      {
        heading: 'Propulsion & Attitude Control',
        body: 'Twin vectoring cryo-thrusters deliver balanced forward thrust and crisp rotational authority. Lateral RCS ports allow controlled strafing during close-quarters salvage.',
      },
      {
        heading: 'Power Bus Architecture',
        body: 'A 100-unit tri-bus distributor routes reactor output across Engines, Shields, and Salvage emitters. Pilots can shift allocations dynamically mid-flight.',
      },
      {
        heading: 'Field Maintainability',
        body: 'Accessible manifold valves and modular radiator fins enable in-flight emergency purges when micro-debris compromises thruster lines.',
      },
    ],
    tags: ['pathfinder', 'survey', 'ship', 'propulsion'],
  },
  {
    id: 'codex_kestrel_interceptor',
    category: 'vessels',
    title: 'Kestrel KS-09 Interceptor',
    subtitle: 'High-velocity courier and canyon runner',
    faction: 'station_authority',
    clearanceLevel: 2,
    summary: 'Stripped-down delta frame prioritizing top speed, rapid boost recovery, and aggressive turn rates for timed deliveries.',
    sections: [
      {
        heading: 'Aerospike Boosters',
        body: 'High-pressure injectors push cruise velocity beyond 75 m/s, with overdrive boost peaks exceeding 135 m/s.',
      },
      {
        heading: 'Hull Tradeoffs',
        body: 'Lightened composite plating reduces baseline hull integrity, rewarding disciplined evasion and shield timing.',
      },
    ],
    tags: ['kestrel', 'interceptor', 'racing', 'delivery'],
  },
  {
    id: 'codex_titan_rig',
    category: 'vessels',
    title: 'Titan TR-40 Heavy Salvage Tug',
    subtitle: 'Industrial recovery and wreck-hauling barge',
    faction: 'salvagers_guild',
    clearanceLevel: 2,
    summary: 'Armored twin-boom tug equipped with high-output tractor emitters and expanded modular cargo bays.',
    sections: [
      {
        heading: 'Dual-Coil Tractor Array',
        body: 'Generates 45% higher tether pull authority, stabilizing heavy satellites and pressurized cargo pods without excessive line tension.',
      },
      {
        heading: 'Reinforced Bulkheads',
        body: '145 baseline hull integrity absorbs glancing asteroid impacts during dense debris-field operations.',
      },
    ],
    tags: ['titan', 'salvage', 'tractor', 'cargo'],
  },
  {
    id: 'codex_specter_recon',
    category: 'vessels',
    title: 'Specter SP-17 Deep-Scan Recon',
    subtitle: 'Long-range harmonic sensor frigate',
    faction: 'survey_corps',
    clearanceLevel: 3,
    summary: 'Stealth-baffled reconnaissance craft with extended proximity radar and stabilized anomaly lock-on.',
    sections: [
      {
        heading: 'Harmonic Dish',
        body: '340-meter baseline scanner range detects faint distress beacons, optional relics, and gravitational shear pockets early.',
      },
      {
        heading: 'Ion Baffling',
        body: 'Reduces electrical storm interference and keeps telemetry clean during solar flare surges.',
      },
    ],
    tags: ['specter', 'scanner', 'anomaly', 'recon'],
  },
  {
    id: 'codex_aegis_responder',
    category: 'vessels',
    title: 'Aegis AR-88 Rescue Corvette',
    subtitle: 'Armored orbital search-and-rescue platform',
    faction: 'rescue_authority',
    clearanceLevel: 3,
    summary: 'Four-slot emergency corvette built to tow fragile escape pods through meteor showers and unstable debris lanes.',
    sections: [
      {
        heading: 'Stabilized Tow Cradle',
        body: 'Dampens tractor line oscillation so fragile life-pods suffer minimal structural stress during high-speed extraction.',
      },
      {
        heading: 'Redundant Shield Matrix',
        body: 'Four equipment slots allow simultaneous defense, deep-scan, and auto-weld repair rigs.',
      },
    ],
    tags: ['aegis', 'rescue', 'shields', 'corvette'],
  },
  {
    id: 'codex_tractor_physics',
    category: 'protocols',
    title: 'Tether & Tractor Beam Operations',
    subtitle: 'Momentum management during orbital salvage',
    clearanceLevel: 1,
    summary: 'Proper tractor beam usage balances pull force, vessel momentum, and cargo tension to avoid snapping fragile payloads.',
    sections: [
      {
        heading: 'Tether Tension',
        body: 'Pulling while accelerating sharply away from a target spikes line tension. Feather thrust or match velocity before reeling in fragile cryo-cargo.',
      },
      {
        heading: 'Power Allocation',
        body: 'Routing 60% power to Salvage extends grapple range and lowers emitter heat buildup.',
      },
    ],
    tags: ['tractor', 'tether', 'salvage', 'physics'],
  },
  {
    id: 'codex_docking_corridor',
    category: 'protocols',
    title: 'Station Landing Corridor Protocol',
    subtitle: 'Approach vector, speed gates, and docking assist',
    faction: 'station_authority',
    clearanceLevel: 1,
    summary: 'All returning craft must enter the amber landing corridor within 23 meters of the anchor and brake below 12 m/s.',
    sections: [
      {
        heading: 'Corridor Alignment',
        body: 'Center your lateral offset within 11 meters and align your nose toward the station beacon. Docking Assist gently dampens lateral drift when enabled.',
      },
      {
        heading: 'Hard-Deck Cutoff',
        body: 'Approaching above 12 m/s prevents magnetic capture clamps from engaging.',
      },
    ],
    tags: ['docking', 'station', 'corridor', 'protocol'],
  },
  {
    id: 'codex_environmental_hazards',
    category: 'hazards',
    title: 'Frontier Environmental Phenomena',
    subtitle: 'Meteor showers, electrical storms, and solar flares',
    clearanceLevel: 2,
    summary: 'The Kepler Expanse experiences periodic orbital weather events that challenge navigation and ship systems.',
    sections: [
      {
        heading: 'Electrical Storms',
        body: 'Ionized dust clouds drain boost reserve and introduce scanner jitter. Maintain shield reserve when crossing storm boundaries.',
      },
      {
        heading: 'Solar Flares',
        body: 'Coronal surges elevate thruster radiator temperatures across the entire sector. Avoid sustained boost until the flare subsides.',
      },
      {
        heading: 'Meteor Showers & Debris Surges',
        body: 'High-velocity micro-meteors buffet unshielded hulls. Use lateral thrusters and dash bursts to clear dense lanes.',
      },
    ],
    tags: ['hazards', 'storm', 'flare', 'meteor'],
  },
  {
    id: 'codex_kepler_anomaly',
    category: 'anomalies',
    title: 'The Kepler Harmonic Anomaly',
    subtitle: 'Classified Survey Corps dossier',
    faction: 'survey_corps',
    clearanceLevel: 3,
    summary: 'A rhythmic 14 Hz gravitational resonance emanating from the Kepler Abyssal Ring, responsible for inner-ring relay blackouts.',
    sections: [
      {
        heading: 'Initial Detection',
        body: 'First logged by Relay Buoy 04 in Cycle 412. Subsequent expeditions traced harmonic nodes through Haven Corridor and Echo Outpost.',
      },
      {
        heading: 'Archon Relic Gate',
        body: 'Deep-field scans revealed an ancient passive orbital anchor. Stabilizing its resonance opens safe transit across the outer frontier.',
      },
    ],
    tags: ['anomaly', 'campaign', 'kepler', 'mystery'],
  },
];

export function searchCodex(query: string, category?: CodexCategory): CodexEntry[] {
  const q = query.trim().toLowerCase();
  return CODEX_ENTRIES.filter(entry => {
    if (category && entry.category !== category) return false;
    if (!q) return true;
    return (
      entry.title.toLowerCase().includes(q) ||
      entry.subtitle.toLowerCase().includes(q) ||
      entry.summary.toLowerCase().includes(q) ||
      entry.tags.some(t => t.includes(q))
    );
  });
}

export function getCodexEntry(id: string): CodexEntry | undefined {
  return CODEX_ENTRIES.find(e => e.id === id);
}
