import type { PerformanceSettings } from './types';

export const PERFORMANCE_PRESETS: Record<PerformanceSettings['preset'], PerformanceSettings> = {
  low: {
    preset: 'low',
    fpsLimit: 30,
    adaptiveQuality: true,
    bloom: false,
    particles: 60,
    screenDistortion: false,
  },
  medium: {
    preset: 'medium',
    fpsLimit: 60,
    adaptiveQuality: true,
    bloom: false,
    particles: 120,
    screenDistortion: true,
  },
  high: {
    preset: 'high',
    fpsLimit: 60,
    adaptiveQuality: true,
    bloom: true,
    particles: 180,
    screenDistortion: true,
  },
  ultra: {
    preset: 'ultra',
    fpsLimit: 120,
    adaptiveQuality: false,
    bloom: true,
    particles: 260,
    screenDistortion: true,
  },
};

export function createDefaultPerformance(): PerformanceSettings {
  return { ...PERFORMANCE_PRESETS.high };
}

export class AdaptivePerformanceMonitor {
  private slowFrames = 0;
  private cooldown = 0;

  sampleFrame(frameMs: number, settings: PerformanceSettings, dt: number): boolean {
    if (!settings.adaptiveQuality) return false;
    this.cooldown = Math.max(0, this.cooldown - dt);
    if (this.cooldown > 0) return false;

    if (frameMs > 34) {
      this.slowFrames++;
      if (this.slowFrames >= 18) {
        this.slowFrames = 0;
        this.cooldown = 8;
        if (settings.bloom) {
          settings.bloom = false;
          return true;
        }
        if (settings.particles > 80) {
          settings.particles = 80;
          return true;
        }
      }
    } else {
      this.slowFrames = Math.max(0, this.slowFrames - 1);
    }
    return false;
  }
}

export interface DiagnosticRecovery {
  title: string;
  explanation: string;
  steps: string[];
}

export function diagnoseError(kind: 'webgl' | 'storage' | 'audio'): DiagnosticRecovery {
  if (kind === 'webgl') {
    return {
      title: 'Graphics Context Unavailable',
      explanation: 'Your browser could not initialize hardware-accelerated WebGL 2 for the 3D orbital view.',
      steps: [
        'Enable Hardware Acceleration in browser settings.',
        'Close extra GPU-heavy tabs and reload Orbital Frontier.',
        'Switch Visual Quality to Low if running on integrated or battery-saver graphics.',
      ],
    };
  }
  if (kind === 'storage') {
    return {
      title: 'Save Storage Restricted',
      explanation: 'Browser local storage is full or blocked (such as in strict private browsing).',
      steps: [
        'Export a Pilot Backup JSON file to keep your progress safely.',
        'Clear unused replay logs or older save slots.',
        'You can continue flying immediately; session progress remains active in memory.',
      ],
    };
  }
  return {
    title: 'Audio Synthesizer Standby',
    explanation: 'Browser autoplay policy paused Web Audio until you interact with the cockpit.',
    steps: ['Click anywhere or press any flight key to activate engine and radio audio.'],
  };
}
