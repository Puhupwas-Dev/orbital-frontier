import type { Core, Vec2 } from './types';

export type WingmanRole = 'scout' | 'repair' | 'tractor';

export interface WingmanDrone {
  id: string;
  name: string;
  role: WingmanRole;
  position: Vec2;
  heading: number;
  orbitPhase: number;
  energy: number;
  active: boolean;
  statusText: string;
}

export function createWingmanSquadron(): WingmanDrone[] {
  return [
    {
      id: 'drone_scout',
      name: 'Vesper-1',
      role: 'scout',
      position: { x: -12, z: -8 },
      heading: 0,
      orbitPhase: 0,
      energy: 100,
      active: true,
      statusText: 'Scanning ahead',
    },
    {
      id: 'drone_repair',
      name: 'Patch-2',
      role: 'repair',
      position: { x: 12, z: -8 },
      heading: 0,
      orbitPhase: Math.PI,
      energy: 100,
      active: true,
      statusText: 'Hull monitor standby',
    },
  ];
}

export function stepWingmanSquadron(
  drones: WingmanDrone[],
  shipPos: Vec2,
  shipHull: number,
  maxHull: number,
  cores: Core[],
  dt: number
): { hullRepaired: number; spottedTargetId: number | null } {
  let hullRepaired = 0;
  let spottedTargetId: number | null = null;

  for (const drone of drones) {
    if (!drone.active) continue;
    drone.orbitPhase += dt * 1.4;
    const offsetRadius = drone.role === 'scout' ? 22 : 15;
    const targetX = shipPos.x + Math.cos(drone.orbitPhase) * offsetRadius;
    const targetZ = shipPos.z + Math.sin(drone.orbitPhase) * offsetRadius;

    const dx = targetX - drone.position.x;
    const dz = targetZ - drone.position.z;
    drone.position.x += dx * Math.min(1, dt * 4.5);
    drone.position.z += dz * Math.min(1, dt * 4.5);
    drone.heading = Math.atan2(dx, -dz);

    if (drone.role === 'repair' && shipHull < maxHull * 0.75 && drone.energy > 5) {
      const rate = 1.4 * dt;
      hullRepaired += rate;
      drone.energy = Math.max(0, drone.energy - 3.5 * dt);
      drone.statusText = 'Welding micro-fractures';
    } else if (drone.role === 'scout') {
      drone.energy = Math.min(100, drone.energy + 2 * dt);
      const nearest = cores.find(c => !c.collected && Math.hypot(c.x - shipPos.x, c.z - shipPos.z) < 160);
      if (nearest) {
        spottedTargetId = nearest.id;
        drone.statusText = `Marking ${nearest.label ?? 'target'}`;
      } else {
        drone.statusText = 'Sweeping perimeter';
      }
    } else {
      drone.energy = Math.min(100, drone.energy + 3 * dt);
      drone.statusText = 'Escort nominal';
    }
  }

  return { hullRepaired, spottedTargetId };
}
