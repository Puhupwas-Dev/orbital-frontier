import type { FlightState } from './types';
import { speed } from './model';

export interface TelemetrySample {
  elapsed: number;
  speed: number;
  hull: number;
  fuel: number;
  heat: number;
  driftFactor: number;
  powerEngines: number;
  powerShields: number;
  powerSalvage: number;
}

export interface FlightGradeSummary {
  grade: 'S' | 'A' | 'B' | 'C' | 'D';
  efficiencyScore: number;
  safetyScore: number;
  speedScore: number;
  notes: string[];
}

export class TelemetryRecorder {
  private samples: TelemetrySample[] = [];
  private timer = 0;

  record(state: FlightState, dt: number): void {
    this.timer += dt;
    if (this.timer < 0.5) return;
    this.timer = 0;
    this.samples.push({
      elapsed: Math.round(state.elapsed * 10) / 10,
      speed: Math.round(speed(state) * 10) / 10,
      hull: Math.round(state.hull),
      fuel: Math.round(state.fuel),
      heat: Math.round(state.heat),
      driftFactor: Math.round(state.maneuver.driftFactor * 100) / 100,
      powerEngines: state.power.engines,
      powerShields: state.power.shields,
      powerSalvage: state.power.salvage,
    });
    if (this.samples.length > 1200) this.samples.shift();
  }

  getSamples(): readonly TelemetrySample[] {
    return this.samples;
  }

  averageSpeed(): number {
    if (this.samples.length === 0) return 0;
    return this.samples.reduce((acc, s) => acc + s.speed, 0) / this.samples.length;
  }

  peakHeat(): number {
    if (this.samples.length === 0) return 0;
    return Math.max(...this.samples.map(s => s.heat));
  }

  clear(): void {
    this.samples = [];
    this.timer = 0;
  }
}

export function gradeFlightPerformance(state: FlightState): FlightGradeSummary {
  const safetyScore = Math.max(0, Math.round(100 - state.metrics.damageTaken * 1.4));
  const timeRatio = state.mission.practice
    ? 1
    : Math.max(0, 1 - state.elapsed / Math.max(1, state.mission.duration));
  const speedScore = Math.min(100, Math.round(55 + timeRatio * 45 + (state.metrics.maxSpeed > 90 ? 10 : 0)));
  const efficiencyScore = Math.min(100, Math.round(65 + state.optionalCollected * 15 - state.metrics.emergenciesRepaired * 5));

  const avg = (safetyScore + speedScore + efficiencyScore) / 3;
  const grade: FlightGradeSummary['grade'] =
    state.phase !== 'complete' ? 'D' : avg >= 90 ? 'S' : avg >= 78 ? 'A' : avg >= 64 ? 'B' : 'C';

  const notes: string[] = [];
  if (state.metrics.damageTaken === 0 && state.phase === 'complete') notes.push('Zero-damage hull rating.');
  if (state.optionalCollected > 0) notes.push(`Recovered ${state.optionalCollected} optional bonus relic(s).`);
  if (state.metrics.emergenciesRepaired > 0) notes.push(`Resolved ${state.metrics.emergenciesRepaired} in-flight emergency.`);
  if (state.metrics.debrisCleared > 0) notes.push(`Cleared ${state.metrics.debrisCleared} loose debris hazards.`);

  return { grade, efficiencyScore, safetyScore, speedScore, notes };
}
