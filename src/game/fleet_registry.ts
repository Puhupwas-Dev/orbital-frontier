import type { ShipId } from './types';

export type HullZone = 'fore' | 'port' | 'starboard' | 'stern' | 'reactor';

export interface HullZoneStatus {
  zone: HullZone;
  label: string;
  integrity: number;
  critical: boolean;
}

export interface FleetBlueprint {
  shipId: ShipId;
  lengthMeters: number;
  beamMeters: number;
  dryMassTons: number;
  thrusterCount: number;
  reactorOutputMW: number;
  manufacturer: string;
}

export const FLEET_BLUEPRINTS: Record<ShipId, FleetBlueprint> = {
  pathfinder: {
    shipId: 'pathfinder',
    lengthMeters: 18.4,
    beamMeters: 14.2,
    dryMassTons: 42,
    thrusterCount: 3,
    reactorOutputMW: 120,
    manufacturer: 'Kepler Orbital Works',
  },
  kestrel: {
    shipId: 'kestrel',
    lengthMeters: 15.1,
    beamMeters: 11.8,
    dryMassTons: 29,
    thrusterCount: 4,
    reactorOutputMW: 145,
    manufacturer: 'Valkyrie Aero-Propulsion',
  },
  titan: {
    shipId: 'titan',
    lengthMeters: 26.8,
    beamMeters: 21.0,
    dryMassTons: 94,
    thrusterCount: 6,
    reactorOutputMW: 210,
    manufacturer: 'Solstice Heavy Industries',
  },
  specter: {
    shipId: 'specter',
    lengthMeters: 19.6,
    beamMeters: 16.5,
    dryMassTons: 38,
    thrusterCount: 4,
    reactorOutputMW: 165,
    manufacturer: 'Lindqvist Applied Physics',
  },
  aegis: {
    shipId: 'aegis',
    lengthMeters: 23.2,
    beamMeters: 18.4,
    dryMassTons: 68,
    thrusterCount: 5,
    reactorOutputMW: 195,
    manufacturer: 'Haven Emergency Systems',
  },
};

export function estimateHullZones(overallHullPct: number): HullZoneStatus[] {
  const clamped = Math.max(0, Math.min(100, overallHullPct));
  const zones: { zone: HullZone; label: string; bias: number }[] = [
    { zone: 'fore', label: 'Fore Nose Cone', bias: -4 },
    { zone: 'port', label: 'Port Wing & RCS', bias: 2 },
    { zone: 'starboard', label: 'Starboard Wing & RCS', bias: 1 },
    { zone: 'stern', label: 'Stern Thruster Bell', bias: 3 },
    { zone: 'reactor', label: 'Core Reactor Housing', bias: 5 },
  ];
  return zones.map(z => {
    const val = clamped === 100 ? 100 : Math.max(0, Math.min(100, Math.round(clamped + z.bias)));
    return {
      zone: z.zone,
      label: z.label,
      integrity: val,
      critical: val < 35,
    };
  });
}

export function estimateRepairCost(hullPct: number): number {
  const missing = Math.max(0, 100 - hullPct);
  return Math.round(missing * 4.5);
}
