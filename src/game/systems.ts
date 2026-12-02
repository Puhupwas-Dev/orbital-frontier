import type {
  EmergencyEventState,
  EmergencyKind,
  PowerAllocation,
  PowerSubsystem,
} from './types';

export const POWER_PRESETS: Record<'balanced' | 'pursuit' | 'defense' | 'salvage', PowerAllocation> = {
  balanced: { engines: 34, shields: 33, salvage: 33 },
  pursuit: { engines: 60, shields: 20, salvage: 20 },
  defense: { engines: 20, shields: 60, salvage: 20 },
  salvage: { engines: 20, shields: 20, salvage: 60 },
};

export function createDefaultPower(): PowerAllocation {
  return { ...POWER_PRESETS.balanced };
}

export function rebalancePower(
  current: PowerAllocation,
  target: PowerSubsystem,
  newValue: number
): PowerAllocation {
  const clamped = Math.max(10, Math.min(80, Math.round(newValue)));
  const remaining = 100 - clamped;
  const others = (['engines', 'shields', 'salvage'] as PowerSubsystem[]).filter(k => k !== target);
  const sumOthers = current[others[0]] + current[others[1]];
  let firstVal: number;
  let secondVal: number;
  if (sumOthers <= 0) {
    firstVal = Math.floor(remaining / 2);
    secondVal = remaining - firstVal;
  } else {
    firstVal = Math.max(10, Math.min(remaining - 10, Math.round((current[others[0]] / sumOthers) * remaining)));
    secondVal = remaining - firstVal;
  }
  return {
    ...current,
    [target]: clamped,
    [others[0]]: firstVal,
    [others[1]]: secondVal,
  };
}

export function powerRatio(power: PowerAllocation, key: PowerSubsystem): number {
  return Math.max(0.1, Math.min(0.8, power[key] / 100));
}

const EMERGENCY_TEMPLATES: Record<
  EmergencyKind,
  { label: string; description: string; severity: 'warning' | 'critical'; repairRequired: number; duration: number }
> = {
  engine_failure: {
    label: 'THRUSTER MANIFOLD FAULT',
    description: 'Main drive output reduced by 40%. Hold Repair to purge injector.',
    severity: 'critical',
    repairRequired: 2.2,
    duration: 28,
  },
  fuel_leak: {
    label: 'RESERVE LINE LEAK',
    description: 'Boost reserve is venting into space. Hold Repair to seal valve.',
    severity: 'warning',
    repairRequired: 1.8,
    duration: 25,
  },
  scanner_damage: {
    label: 'SCANNER ARRAY INTERFERENCE',
    description: 'Proximity scanner range degraded. Hold Repair to recalibrate.',
    severity: 'warning',
    repairRequired: 1.6,
    duration: 30,
  },
  hull_breach: {
    label: 'MICRO-HULL FRACTURE',
    description: 'Slow structural fatigue detected. Hold Repair to weld patch.',
    severity: 'critical',
    repairRequired: 2.5,
    duration: 22,
  },
};

export function createEmergency(kind: EmergencyKind, idSuffix = ''): EmergencyEventState {
  const tpl = EMERGENCY_TEMPLATES[kind];
  return {
    id: `${kind}${idSuffix ? '_' + idSuffix : ''}`,
    kind,
    label: tpl.label,
    description: tpl.description,
    severity: tpl.severity,
    active: true,
    repairProgress: 0,
    repairRequired: tpl.repairRequired,
    timeRemaining: tpl.duration,
  };
}

export function stepEmergencies(
  emergencies: EmergencyEventState[],
  repairing: boolean,
  dt: number,
  repairSpeedBonus = 0
): { repaired: EmergencyKind[]; activeKinds: Set<EmergencyKind> } {
  const repaired: EmergencyKind[] = [];
  const activeKinds = new Set<EmergencyKind>();

  const activeList = emergencies.filter(e => e.active);
  for (let i = 0; i < activeList.length; i++) {
    const em = activeList[i];
    em.timeRemaining = Math.max(0, em.timeRemaining - dt);
    if (repairing && i === 0) {
      em.repairProgress += dt * (1 + repairSpeedBonus);
      if (em.repairProgress >= em.repairRequired) {
        em.active = false;
        repaired.push(em.kind);
        continue;
      }
    }
    if (em.timeRemaining <= 0) {
      em.active = false;
      continue;
    }
    activeKinds.add(em.kind);
  }
  return { repaired, activeKinds };
}
