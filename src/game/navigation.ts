import { distance, type FlightState, type Vec2 } from './model';

export interface NavigationTarget extends Vec2 {
  id: number | null;
  label: string;
}

/** Returns the shortest signed turn. Positive angles turn clockwise in the flight plane. */
export function bearingTo(position: Vec2, heading: number, target: Vec2): number {
  const absolute = Math.atan2(target.x - position.x, position.z - target.z);
  return Math.atan2(Math.sin(absolute - heading), Math.cos(absolute - heading));
}

export function steeringAdvice(bearing: number): string {
  const degrees = Math.round(Math.abs(bearing) * 180 / Math.PI);
  if (degrees < 8) return 'On course';
  return `Turn ${bearing > 0 ? 'right' : 'left'} ${degrees}°`;
}

export class Targeting {
  private selected: number | null = null;

  reset(): void {
    this.selected = null;
  }

  select(state: FlightState, id: number): boolean {
    if (!state.cores.some(core => core.id === id && !core.collected)) return false;
    this.selected = id;
    return true;
  }

  target(state: FlightState): NavigationTarget {
    const remaining = state.cores.filter(core => !core.collected);
    if (!remaining.length) return { id: null, x: 0, z: 0, label: 'Extraction station' };
    let core = remaining.find(candidate => candidate.id === this.selected);
    if (!core) {
      core = remaining.reduce((nearest, candidate) =>
        distance(candidate, state.position) < distance(nearest, state.position) ? candidate : nearest);
      this.selected = core.id;
    }
    return { id: core.id, x: core.x, z: core.z, label: `Survey core ${core.id + 1}` };
  }

  cycle(state: FlightState): NavigationTarget {
    const current = this.target(state);
    const remaining = state.cores.filter(core => !core.collected);
    if (remaining.length) {
      const index = remaining.findIndex(core => core.id === current.id);
      this.selected = remaining[(index + 1) % remaining.length].id;
    }
    return this.target(state);
  }
}
