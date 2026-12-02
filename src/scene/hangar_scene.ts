export interface HangarDrone {
  id: number;
  x: number;
  y: number;
  phase: number;
  speed: number;
  task: 'welding' | 'scanning' | 'refueling';
}

export interface SteamVent {
  x: number;
  y: number;
  phase: number;
  active: boolean;
}

export class HangarActivityAnimator {
  private drones: HangarDrone[] = [
    { id: 1, x: 28, y: 34, phase: 0, speed: 0.9, task: 'welding' },
    { id: 2, x: 68, y: 42, phase: 2.1, speed: 0.7, task: 'scanning' },
    { id: 3, x: 48, y: 66, phase: 4.2, speed: 1.1, task: 'refueling' },
  ];
  private vents: SteamVent[] = [
    { x: 18, y: 82, phase: 0.3, active: true },
    { x: 82, y: 80, phase: 1.9, active: true },
  ];
  private timer = 0;

  step(dt: number, reducedMotion: boolean): { drones: HangarDrone[]; vents: SteamVent[]; lightPulse: number } {
    if (!reducedMotion) {
      this.timer += dt;
      for (const d of this.drones) {
        d.phase += dt * d.speed;
        d.x = 50 + Math.cos(d.phase) * (20 + d.id * 5);
        d.y = 46 + Math.sin(d.phase * 1.4) * 14;
      }
      for (const v of this.vents) {
        v.phase += dt * 1.6;
        v.active = Math.sin(v.phase) > -0.2;
      }
    }
    const lightPulse = reducedMotion ? 0.75 : 0.65 + 0.35 * Math.sin(this.timer * 2.2);
    return {
      drones: this.drones.map(d => ({ ...d })),
      vents: this.vents.map(v => ({ ...v })),
      lightPulse,
    };
  }
}
