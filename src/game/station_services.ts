import type { FactionId, PilotProfile, SalvageKind } from './types';
import { calculateDockyardDiscount } from './economy';
import { getFactionTier } from './factions';

export interface RepairQuote {
  missingHull: number;
  baseCost: number;
  discountPct: number;
  finalCost: number;
  estimatedMinutes: number;
  canAfford: boolean;
}

export interface DecodedTelemetryResult {
  logTitle: string;
  bonusCredits: number;
  reputationGain: number;
  faction: FactionId;
  summary: string;
}

export interface MarketListing {
  kind: SalvageKind;
  label: string;
  unitPrice: number;
  trend: 'rising' | 'steady' | 'high_demand';
  sectorBonusPct: number;
}

export function quoteHullRepair(
  currentHull: number,
  maxHull: number,
  profile: PilotProfile
): RepairQuote {
  const missingHull = Math.max(0, Math.round(maxHull - currentHull));
  const baseCost = missingHull * 6;
  const discountRate = calculateDockyardDiscount(profile);
  const finalCost = Math.max(0, Math.round(baseCost * (1 - discountRate)));
  return {
    missingHull,
    baseCost,
    discountPct: Math.round(discountRate * 100),
    finalCost,
    estimatedMinutes: Math.max(1, Math.ceil(missingHull / 15)),
    canAfford: profile.credits >= finalCost,
  };
}

export function executeHullRepair(
  currentHull: number,
  maxHull: number,
  profile: PilotProfile
): { ok: boolean; newHull: number; costPaid: number; reason?: string } {
  const quote = quoteHullRepair(currentHull, maxHull, profile);
  if (quote.missingHull === 0) {
    return { ok: true, newHull: maxHull, costPaid: 0 };
  }
  if (!quote.canAfford) {
    return {
      ok: false,
      newHull: currentHull,
      costPaid: 0,
      reason: `Need ${quote.finalCost - profile.credits} more credits for full hull restoration.`,
    };
  }
  profile.credits -= quote.finalCost;
  return { ok: true, newHull: maxHull, costPaid: quote.finalCost };
}

export function quoteCryoRefuel(currentFuel: number, maxFuel: number, profile: PilotProfile): {
  missingFuel: number;
  cost: number;
  canAfford: boolean;
} {
  const missingFuel = Math.max(0, Math.round(maxFuel - currentFuel));
  const stationTier = getFactionTier(profile.reputation.station_authority ?? 0, 'station_authority');
  const perUnit = stationTier >= 2 ? 1.5 : 2.5;
  const cost = Math.round(missingFuel * perUnit);
  return {
    missingFuel,
    cost,
    canAfford: profile.credits >= cost,
  };
}

export function decodeBlackBoxPacket(
  packetSeed: number,
  profile: PilotProfile
): DecodedTelemetryResult {
  const factions: FactionId[] = ['survey_corps', 'rescue_authority', 'salvagers_guild', 'station_authority'];
  const faction = factions[Math.abs(packetSeed) % factions.length];
  const bonusCredits = 160 + (Math.abs(packetSeed * 31) % 240);
  const reputationGain = 4 + (Math.abs(packetSeed) % 5);

  profile.credits += bonusCredits;
  profile.reputation[faction] = Math.min(200, (profile.reputation[faction] ?? 0) + reputationGain);

  const titles = [
    'Encrypted Beacon Ephemeris',
    'Orbital Drift Vector Log',
    'Auxiliary Thruster Diagnostic',
    'Deep-Belt Harmonic Trace',
  ];
  const logTitle = titles[Math.abs(packetSeed) % titles.length];

  return {
    logTitle,
    bonusCredits,
    reputationGain,
    faction,
    summary: `Decoded ${logTitle}: +${bonusCredits} CR and +${reputationGain} ${faction.replace('_', ' ')} standing.`,
  };
}

export function getSectorMarketBoard(sectorId: string, seed: number): MarketListing[] {
  const baseItems: { kind: SalvageKind; label: string; base: number }[] = [
    { kind: 'cargo', label: 'Pressurized Cargo Pod', base: 195 },
    { kind: 'research', label: 'Cryo-Sample Array', base: 265 },
    { kind: 'recorder', label: 'Flight Black Box', base: 290 },
    { kind: 'satellite', label: 'Relay Satellite Core', base: 230 },
    { kind: 'optional_relic', label: 'Prototype Relic', base: 460 },
  ];

  return baseItems.map((item, idx) => {
    const hash = Math.abs(seed + sectorId.length * 17 + idx * 53);
    const mod = 0.85 + (hash % 40) / 100;
    const unitPrice = Math.round(item.base * mod);
    const trend: MarketListing['trend'] = mod > 1.12 ? 'high_demand' : mod > 0.98 ? 'rising' : 'steady';
    return {
      kind: item.kind,
      label: item.label,
      unitPrice,
      trend,
      sectorBonusPct: Math.round((mod - 1) * 100),
    };
  });
}
