import type { DifficultyPreset, DifficultySettings } from './types';

export const DIFFICULTY_PRESETS: Record<Exclude<DifficultyPreset, 'custom'>, DifficultySettings> = {
  cadet: {
    preset: 'cadet',
    hazardIntensity: 0.6,
    timerMultiplier: 1.4,
    damageMultiplier: 0.4,
    dockingAssist: true,
    flightAssist: true,
    emergencyFrequency: 0.35,
  },
  frontier: {
    preset: 'frontier',
    hazardIntensity: 1.0,
    timerMultiplier: 1.0,
    damageMultiplier: 1.0,
    dockingAssist: true,
    flightAssist: true,
    emergencyFrequency: 1.0,
  },
  veteran: {
    preset: 'veteran',
    hazardIntensity: 1.35,
    timerMultiplier: 0.85,
    damageMultiplier: 1.4,
    dockingAssist: false,
    flightAssist: true,
    emergencyFrequency: 1.4,
  },
  hardcore: {
    preset: 'hardcore',
    hazardIntensity: 1.75,
    timerMultiplier: 0.7,
    damageMultiplier: 1.85,
    dockingAssist: false,
    flightAssist: false,
    emergencyFrequency: 1.8,
  },
};

export function createDefaultDifficulty(): DifficultySettings {
  return { ...DIFFICULTY_PRESETS.frontier };
}

export function applyDifficultyPreset(preset: Exclude<DifficultyPreset, 'custom'>): DifficultySettings {
  return { ...DIFFICULTY_PRESETS[preset] };
}

export function clampDifficulty(settings: Partial<DifficultySettings>): DifficultySettings {
  const base = createDefaultDifficulty();
  const clampNum = (v: number | undefined, min: number, max: number, fallback: number): number => {
    if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
    return Math.max(min, Math.min(max, v));
  };
  return {
    preset: settings.preset ?? base.preset,
    hazardIntensity: clampNum(settings.hazardIntensity, 0.5, 2.0, base.hazardIntensity),
    timerMultiplier: clampNum(settings.timerMultiplier, 0.6, 1.6, base.timerMultiplier),
    damageMultiplier: clampNum(settings.damageMultiplier, 0.25, 2.0, base.damageMultiplier),
    dockingAssist: typeof settings.dockingAssist === 'boolean' ? settings.dockingAssist : base.dockingAssist,
    flightAssist: typeof settings.flightAssist === 'boolean' ? settings.flightAssist : base.flightAssist,
    emergencyFrequency: clampNum(settings.emergencyFrequency, 0, 2.0, base.emergencyFrequency),
  };
}

export function difficultyRewardMultiplier(settings: DifficultySettings): number {
  const hazardFactor = settings.hazardIntensity * 0.28;
  const timerFactor = (1.6 - settings.timerMultiplier) * 0.35;
  const damageFactor = settings.damageMultiplier * 0.22;
  const assistBonus = (settings.dockingAssist ? 0 : 0.12) + (settings.flightAssist ? 0 : 0.15);
  const raw = 0.65 + hazardFactor + timerFactor + damageFactor + assistBonus;
  return Math.round(Math.max(0.6, Math.min(2.2, raw)) * 100) / 100;
}

export function describeDifficulty(settings: DifficultySettings): string {
  const mult = difficultyRewardMultiplier(settings);
  return `${settings.preset.toUpperCase()} · ${Math.round(mult * 100)}% PAYOUT · DMG ×${settings.damageMultiplier.toFixed(2)}`;
}
