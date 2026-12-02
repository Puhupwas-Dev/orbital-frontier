import type { FactionId, PilotProfile, SalvageKind } from './types';
import { getFactionTier } from './factions';

export interface CommodityQuote {
  kind: SalvageKind;
  label: string;
  basePrice: number;
  demandMultiplier: number;
}

export const SALVAGE_MARKET: readonly CommodityQuote[] = [
  { kind: 'core', label: 'Survey Core', basePrice: 150, demandMultiplier: 1.0 },
  { kind: 'cargo', label: 'Pressurized Cargo', basePrice: 180, demandMultiplier: 1.1 },
  { kind: 'research', label: 'Cryo-Sample Array', basePrice: 240, demandMultiplier: 1.25 },
  { kind: 'recorder', label: 'Flight Black Box', basePrice: 260, demandMultiplier: 1.3 },
  { kind: 'satellite', label: 'Relay Satellite', basePrice: 210, demandMultiplier: 1.15 },
  { kind: 'optional_relic', label: 'Prototype Relic', basePrice: 420, demandMultiplier: 1.4 },
  { kind: 'escape_pod', label: 'Escape Pod Bonus', basePrice: 310, demandMultiplier: 1.2 },
  { kind: 'anomaly', label: 'Harmonic Scan Data', basePrice: 220, demandMultiplier: 1.25 },
];

export function appraiseSalvageValue(
  kind: SalvageKind,
  profile: PilotProfile,
  factionId?: FactionId
): number {
  const quote = SALVAGE_MARKET.find(q => q.kind === kind) ?? SALVAGE_MARKET[0];
  const cargoBonus = 1 + (profile.upgrades.cargo - 1) * 0.15;
  const factionTier = factionId ? getFactionTier(profile.reputation[factionId] ?? 0, factionId) : 0;
  const factionMult = 1 + factionTier * 0.08;
  return Math.round(quote.basePrice * quote.demandMultiplier * cargoBonus * factionMult);
}

export function calculateDockyardDiscount(profile: PilotProfile): number {
  const guildTier = getFactionTier(profile.reputation.salvagers_guild ?? 0, 'salvagers_guild');
  const stationTier = getFactionTier(profile.reputation.station_authority ?? 0, 'station_authority');
  return Math.min(0.25, guildTier * 0.05 + stationTier * 0.03);
}
