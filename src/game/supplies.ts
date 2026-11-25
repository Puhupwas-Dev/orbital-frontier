import { closestApproach, distance, type Asteroid, type Core, type FlightState, type Vec2 } from './model';

export interface Supply extends Vec2 {
  id: number;
  kind: 'repair' | 'reserve';
  collected: boolean;
}

export function generateSupplies(cores: Core[], asteroids: Asteroid[]): Supply[] {
  return cores.filter(core => core.id % 2 === 1).flatMap((core, index) => {
    const supply: Supply = { id: index, x: core.x + 18, z: core.z + 18, kind: index % 2 ? 'reserve' : 'repair', collected: false };
    return asteroids.every(rock => distance(supply, rock) > rock.radius + 10) ? [supply] : [];
  });
}

export function recoverSupplies(state: FlightState, previous: Vec2): Supply[] {
  const recovered: Supply[] = [];
  for (const supply of state.supplies) {
    if (supply.collected || closestApproach(previous, state.position, supply) >= 10) continue;
    // Leave the pickup in place so it can be collected after the resource is spent.
    if (supply.kind === 'repair' && state.hull >= 100) continue;
    if (supply.kind === 'reserve' && state.fuel >= 100) continue;
    supply.collected = true;
    if (supply.kind === 'repair') state.hull = Math.min(100, state.hull + 25);
    else state.fuel = Math.min(100, state.fuel + 45);
    recovered.push(supply);
  }
  return recovered;
}
