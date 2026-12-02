import type {
  CertificationLevel,
  CertificationTrack,
  EquipmentDefinition,
  EquipmentId,
  PilotProfile,
  ShipDefinition,
  ShipId,
  ShipUpgrades,
  UpgradeKey,
} from './types';

export const SHIPS: readonly ShipDefinition[] = [
  {
    id: 'pathfinder',
    name: 'Pathfinder',
    callsign: 'PF-01',
    role: 'Balanced Survey Craft',
    description: 'Reliable frontier workhorse with balanced handling, clean visibility, and forgiving drift recovery.',
    cost: 0,
    unlockRank: 1,
    equipmentSlots: 2,
    baseStats: {
      maxSpeed: 62,
      acceleration: 32,
      turnRate: 1.65,
      hullMax: 100,
      fuelMax: 100,
      scannerRange: 220,
      cargoCapacity: 6,
      tractorPower: 1.0,
    },
  },
  {
    id: 'kestrel',
    name: 'Kestrel',
    callsign: 'KS-09',
    role: 'High-Speed Interceptor',
    description: 'Lightweight racing frame built for timed deliveries, tight canyon weaving, and rapid boost recovery.',
    cost: 2400,
    unlockRank: 2,
    equipmentSlots: 2,
    baseStats: {
      maxSpeed: 76,
      acceleration: 40,
      turnRate: 2.05,
      hullMax: 85,
      fuelMax: 115,
      scannerRange: 230,
      cargoCapacity: 5,
      tractorPower: 0.9,
    },
  },
  {
    id: 'titan',
    name: 'Titan Rig',
    callsign: 'TR-40',
    role: 'Heavy Salvage Tug',
    description: 'Reinforced industrial hull with dual-coil tractor mounts and expanded cargo bays for deep-field hauls.',
    cost: 4200,
    unlockRank: 3,
    equipmentSlots: 3,
    baseStats: {
      maxSpeed: 54,
      acceleration: 27,
      turnRate: 1.35,
      hullMax: 145,
      fuelMax: 120,
      scannerRange: 240,
      cargoCapacity: 10,
      tractorPower: 1.45,
    },
  },
  {
    id: 'specter',
    name: 'Specter',
    callsign: 'SP-17',
    role: 'Deep-Scan Recon Vessel',
    description: 'Long-range sensor frigate tuned for anomaly mapping, silent approaches, and precision lateral thrusters.',
    cost: 5800,
    unlockRank: 4,
    equipmentSlots: 3,
    baseStats: {
      maxSpeed: 68,
      acceleration: 35,
      turnRate: 1.85,
      hullMax: 95,
      fuelMax: 130,
      scannerRange: 340,
      cargoCapacity: 7,
      tractorPower: 1.15,
    },
  },
  {
    id: 'aegis',
    name: 'Aegis Responder',
    callsign: 'AR-88',
    role: 'Armored Rescue Corvette',
    description: 'Emergency response corvette with high-output shields, stabilized towing, and rapid field repair rigs.',
    cost: 7600,
    unlockRank: 5,
    equipmentSlots: 4,
    baseStats: {
      maxSpeed: 66,
      acceleration: 34,
      turnRate: 1.75,
      hullMax: 135,
      fuelMax: 135,
      scannerRange: 290,
      cargoCapacity: 8,
      tractorPower: 1.35,
    },
  },
];

export const UPGRADE_CATALOG: Record<
  UpgradeKey,
  { label: string; description: string; maxLevel: number; baseCost: number; stepCost: number; perLevelLabel: string }
> = {
  engines: {
    label: 'Main Thrusters',
    description: 'Increases cruise velocity, thrust acceleration, and lateral maneuver authority.',
    maxLevel: 5,
    baseCost: 650,
    stepCost: 550,
    perLevelLabel: '+8% Speed & Thrust',
  },
  shields: {
    label: 'Aegis Capacitor',
    description: 'Extends shield pulse duration and reinforces hull plating against asteroid impacts.',
    maxLevel: 5,
    baseCost: 700,
    stepCost: 600,
    perLevelLabel: '+12 Hull & +0.5s Shield',
  },
  fuel: {
    label: 'Cryo-Fuel Cells',
    description: 'Expands boost reserve capacity and improves radiator cooling efficiency.',
    maxLevel: 5,
    baseCost: 550,
    stepCost: 480,
    perLevelLabel: '+12% Fuel & Cooling',
  },
  scanner: {
    label: 'Deep-Field Array',
    description: 'Extends proximity radar range and accelerates anomaly scan lock-on.',
    maxLevel: 5,
    baseCost: 500,
    stepCost: 450,
    perLevelLabel: '+35 m Range',
  },
  cargo: {
    label: 'Cargo Compression',
    description: 'Stabilizes fragile salvage racks and boosts optional relic payout value.',
    maxLevel: 5,
    baseCost: 600,
    stepCost: 520,
    perLevelLabel: '+15% Salvage Value',
  },
  tractor: {
    label: 'Tractor Emitter',
    description: 'Increases tether grapple distance and pull force while lowering beam tension.',
    maxLevel: 5,
    baseCost: 620,
    stepCost: 540,
    perLevelLabel: '+14 m Range & Force',
  },
};

export const EQUIPMENT_CATALOG: readonly EquipmentDefinition[] = [
  {
    id: 'reinforced_shield_core',
    name: 'Reinforced Shield Core',
    category: 'defense',
    description: 'Adds +1.4s to shield pulse duration and dampens collision knockback.',
    tradeoff: '-2 cargo capacity',
    cost: 1200,
    modifiers: { shieldDurationBonus: 1.4, cargoDelta: -2 },
  },
  {
    id: 'deep_scan_array',
    name: 'Harmonic Scan Array',
    category: 'salvage',
    description: 'Extends scanner radius by +90 m and reveals hidden relic signatures.',
    tradeoff: '-1 cargo capacity',
    cost: 1350,
    modifiers: { scannerRangeBonus: 90, cargoDelta: -1 },
  },
  {
    id: 'mag_grapple_coil',
    name: 'Mag-Grapple Coil',
    category: 'salvage',
    description: 'Adds +28 m tractor beam range and +35% pull authority on heavy wrecks.',
    tradeoff: 'Higher beam heat draw',
    cost: 1500,
    modifiers: { tractorRangeBonus: 28, tractorForceBonus: 0.35 },
  },
  {
    id: 'expanded_cargo_rack',
    name: 'Modular Cargo Rack',
    category: 'utility',
    description: 'Bolts external salvage clamps onto the hull for +3 extra cargo capacity.',
    tradeoff: 'Slightly wider turn radius',
    cost: 1100,
    modifiers: { cargoDelta: 3, driftControlBonus: -0.1 },
  },
  {
    id: 'emergency_repair_rig',
    name: 'Auto-Weld Repair Rig',
    category: 'utility',
    description: 'Doubles in-flight emergency repair speed for fuel leaks and manifold faults.',
    tradeoff: '-1 cargo capacity',
    cost: 1450,
    modifiers: { repairSpeedBonus: 0.9, cargoDelta: -1 },
  },
  {
    id: 'overdrive_capacitor',
    name: 'Overdrive Capacitor',
    category: 'propulsion',
    description: 'Reduces boost fuel consumption by 22% and cools thrusters faster.',
    tradeoff: 'None',
    cost: 1700,
    modifiers: { boostEfficiencyBonus: 0.22 },
  },
  {
    id: 'stealth_baffle',
    name: 'Ion Signature Baffle',
    category: 'utility',
    description: 'Reduces electrical storm interference and stabilizes sensor lock.',
    tradeoff: '-1 cargo capacity',
    cost: 1300,
    modifiers: { scannerRangeBonus: 40, cargoDelta: -1 },
  },
  {
    id: 'stabilizer_fins',
    name: 'Vector Stabilizer Fins',
    category: 'propulsion',
    description: 'Improves lateral drift recovery and precision docking corridor control.',
    tradeoff: 'None',
    cost: 1250,
    modifiers: { driftControlBonus: 0.45 },
  },
];

export const CERTIFICATIONS: readonly CertificationLevel[] = [
  { track: 'salvage', tier: 1, title: 'Apprentice Scavenger', requirement: 'Complete 2 salvage contracts', rewardCredits: 400, rewardTitle: '+5% Salvage Payout' },
  { track: 'salvage', tier: 2, title: 'Master Recovery Specialist', requirement: 'Recover 10 optional relics', rewardCredits: 1200, rewardTitle: 'Salvage Crest Decal' },
  { track: 'rescue', tier: 1, title: 'Orbital First Responder', requirement: 'Rescue 3 stranded pilots', rewardCredits: 500, rewardTitle: 'Rescue Cross Decal' },
  { track: 'rescue', tier: 2, title: 'Vanguard Lifesaver', requirement: 'Rescue 10 stranded pilots', rewardCredits: 1500, rewardTitle: '+10% Rescue Bonus' },
  { track: 'racing', tier: 1, title: 'Canyon Runner', requirement: 'Clear a timed delivery with >60s left', rewardCredits: 450, rewardTitle: 'Cobalt Engine Flame' },
  { track: 'racing', tier: 2, title: 'Apex Interceptor', requirement: 'Reach 105 m/s top speed', rewardCredits: 1300, rewardTitle: 'Stripe Livery Unlock' },
  { track: 'exploration', tier: 1, title: 'Frontier Cartographer', requirement: 'Discover 4 sectors', rewardCredits: 450, rewardTitle: 'Compass Decal' },
  { track: 'exploration', tier: 2, title: 'Kepler Pathfinder', requirement: 'Discover all 10 sectors', rewardCredits: 1800, rewardTitle: 'Orbital Pattern Unlock' },
];

export function createDefaultProfile(callsign = 'PATHFINDER-01'): PilotProfile {
  return {
    callsign,
    credits: 1200,
    xp: 0,
    rank: 1,
    activeShip: 'pathfinder',
    unlockedShips: ['pathfinder'],
    upgrades: { engines: 1, shields: 1, fuel: 1, scanner: 1, cargo: 1, tractor: 1 },
    equipped: [],
    appearance: {
      liveryId: 'frontier',
      pattern: 'solid',
      decal: 'none',
      engineColor: 'mint',
      cockpitTheme: 'mint_ops',
      shipName: 'Pathfinder',
    },
    reputation: {
      survey_corps: 10,
      rescue_authority: 10,
      salvagers_guild: 10,
      station_authority: 10,
    },
    certifications: {
      rescue: 0,
      racing: 0,
      exploration: 0,
      salvage: 0,
    },
    campaignProgress: 0,
    storyFlags: [],
    discoveredSectors: ['kepler_hub', 'first_light_belt'],
    clearedSectors: [],
    discoveredLogs: [],
    rescuedPilots: 0,
    totalContracts: 0,
    totalOptionalCargo: 0,
    unlockedCosmetics: ['solid', 'mint'],
    completedChallenges: [],
  };
}

export function getShipDefinition(shipId: ShipId): ShipDefinition {
  return SHIPS.find(s => s.id === shipId) ?? SHIPS[0];
}

export function getUpgradeCost(key: UpgradeKey, currentLevel: number): number {
  const def = UPGRADE_CATALOG[key];
  if (currentLevel >= def.maxLevel) return Infinity;
  return def.baseCost + (currentLevel - 1) * def.stepCost;
}

export function purchaseUpgrade(profile: PilotProfile, key: UpgradeKey): { ok: boolean; reason?: string } {
  const level = profile.upgrades[key];
  const def = UPGRADE_CATALOG[key];
  if (level >= def.maxLevel) return { ok: false, reason: 'Already at maximum level.' };
  const cost = getUpgradeCost(key, level);
  if (profile.credits < cost) return { ok: false, reason: `Need ${cost - profile.credits} more credits.` };
  profile.credits -= cost;
  profile.upgrades[key] = level + 1;
  return { ok: true };
}

export function purchaseShip(profile: PilotProfile, shipId: ShipId): { ok: boolean; reason?: string } {
  const ship = getShipDefinition(shipId);
  if (profile.unlockedShips.includes(shipId)) {
    profile.activeShip = shipId;
    return { ok: true };
  }
  if (profile.rank < ship.unlockRank) {
    return { ok: false, reason: `Requires Pilot Rank ${ship.unlockRank}.` };
  }
  if (profile.credits < ship.cost) {
    return { ok: false, reason: `Need ${ship.cost - profile.credits} more credits.` };
  }
  profile.credits -= ship.cost;
  profile.unlockedShips.push(shipId);
  profile.activeShip = shipId;
  return { ok: true };
}

export function toggleEquipment(profile: PilotProfile, equipmentId: EquipmentId): { ok: boolean; reason?: string } {
  const idx = profile.equipped.indexOf(equipmentId);
  if (idx >= 0) {
    profile.equipped.splice(idx, 1);
    return { ok: true };
  }
  const ship = getShipDefinition(profile.activeShip);
  if (profile.equipped.length >= ship.equipmentSlots) {
    return { ok: false, reason: `${ship.name} supports ${ship.equipmentSlots} equipment slots. Unequip an item first.` };
  }
  const eq = EQUIPMENT_CATALOG.find(e => e.id === equipmentId);
  if (!eq) return { ok: false, reason: 'Unknown equipment.' };
  const ownedKey = `eq:${equipmentId}`;
  if (!profile.unlockedCosmetics.includes(ownedKey)) {
    if (profile.credits < eq.cost) return { ok: false, reason: `Need ${eq.cost - profile.credits} more credits.` };
    profile.credits -= eq.cost;
    profile.unlockedCosmetics.push(ownedKey);
  }
  profile.equipped.push(equipmentId);
  return { ok: true };
}

export interface ComputedShipStats {
  maxSpeed: number;
  acceleration: number;
  turnRate: number;
  hullMax: number;
  fuelMax: number;
  scannerRange: number;
  cargoCapacity: number;
  tractorRange: number;
  tractorForceBonus: number;
  shieldDurationBonus: number;
  repairSpeedBonus: number;
  boostEfficiencyBonus: number;
  driftControlBonus: number;
  salvageValueBonus: number;
}

export function computeEffectiveShipStats(profile: PilotProfile): ComputedShipStats {
  const ship = getShipDefinition(profile.activeShip);
  const u: ShipUpgrades = profile.upgrades;

  let maxSpeed = ship.baseStats.maxSpeed * (1 + (u.engines - 1) * 0.08);
  let acceleration = ship.baseStats.acceleration * (1 + (u.engines - 1) * 0.08);
  const turnRate = ship.baseStats.turnRate * (1 + (u.engines - 1) * 0.04);
  const hullMax = ship.baseStats.hullMax + (u.shields - 1) * 12;
  const fuelMax = ship.baseStats.fuelMax * (1 + (u.fuel - 1) * 0.12);
  let scannerRange = ship.baseStats.scannerRange + (u.scanner - 1) * 35;
  let cargoCapacity = ship.baseStats.cargoCapacity;
  let tractorRange = 72 * ship.baseStats.tractorPower + (u.tractor - 1) * 14;
  let tractorForceBonus = (u.tractor - 1) * 0.12;
  let shieldDurationBonus = (u.shields - 1) * 0.5;
  let repairSpeedBonus = 0;
  let boostEfficiencyBonus = (u.fuel - 1) * 0.05;
  let driftControlBonus = 0;
  const salvageValueBonus = (u.cargo - 1) * 0.15;

  for (const eqId of profile.equipped) {
    const eq = EQUIPMENT_CATALOG.find(e => e.id === eqId);
    if (!eq) continue;
    const m = eq.modifiers;
    if (m.shieldDurationBonus) shieldDurationBonus += m.shieldDurationBonus;
    if (m.cargoDelta) cargoCapacity = Math.max(2, cargoCapacity + m.cargoDelta);
    if (m.scannerRangeBonus) scannerRange += m.scannerRangeBonus;
    if (m.tractorRangeBonus) tractorRange += m.tractorRangeBonus;
    if (m.tractorForceBonus) tractorForceBonus += m.tractorForceBonus;
    if (m.repairSpeedBonus) repairSpeedBonus += m.repairSpeedBonus;
    if (m.boostEfficiencyBonus) boostEfficiencyBonus += m.boostEfficiencyBonus;
    if (m.driftControlBonus) driftControlBonus += m.driftControlBonus;
  }

  return {
    maxSpeed: Math.round(maxSpeed),
    acceleration: Math.round(acceleration * 10) / 10,
    turnRate: Math.round(turnRate * 100) / 100,
    hullMax,
    fuelMax: Math.round(fuelMax),
    scannerRange,
    cargoCapacity,
    tractorRange: Math.round(tractorRange),
    tractorForceBonus,
    shieldDurationBonus,
    repairSpeedBonus,
    boostEfficiencyBonus,
    driftControlBonus,
    salvageValueBonus,
  };
}

export function awardPilotXp(profile: PilotProfile, xpGain: number): { leveledUp: boolean; newRank: number } {
  profile.xp += Math.max(0, Math.round(xpGain));
  const newRank = Math.max(1, Math.floor(1 + Math.sqrt(profile.xp / 350)));
  const leveledUp = newRank > profile.rank;
  profile.rank = newRank;
  return { leveledUp, newRank };
}

export function evaluateCertifications(profile: PilotProfile, lastMaxSpeed = 0, lastRemainingSeconds = 0): CertificationLevel[] {
  const newlyEarned: CertificationLevel[] = [];
  const grant = (track: CertificationTrack, tier: number): void => {
    if (profile.certifications[track] < tier) {
      profile.certifications[track] = tier;
      const cert = CERTIFICATIONS.find(c => c.track === track && c.tier === tier);
      if (cert) {
        profile.credits += cert.rewardCredits;
        newlyEarned.push(cert);
      }
    }
  };

  if (profile.totalContracts >= 2) grant('salvage', 1);
  if (profile.totalOptionalCargo >= 10) grant('salvage', 2);
  if (profile.rescuedPilots >= 3) grant('rescue', 1);
  if (profile.rescuedPilots >= 10) grant('rescue', 2);
  if (lastRemainingSeconds >= 60 && profile.totalContracts >= 1) grant('racing', 1);
  if (lastMaxSpeed >= 105) grant('racing', 2);
  if (profile.discoveredSectors.length >= 4) grant('exploration', 1);
  if (profile.discoveredSectors.length >= 10) grant('exploration', 2);

  return newlyEarned;
}
