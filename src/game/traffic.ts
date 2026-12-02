import type { TrafficRole, TrafficVessel } from './types';
import { seededRandom } from './model';

const VESSEL_CALLSIGNS: Record<TrafficRole, string[]> = {
  civilian: ['MV Horizon', 'SS Borealis', 'Freighter Dawn', 'Courier Vesta'],
  patrol: ['SEC-Vanguard', 'Kepler Patrol-04', 'Orbital Watch-2'],
  salvage: ['Guild Tug-11', 'Scrapper Rig-7', 'Magnetar Hauler'],
  responder: ['Med-Evac 01', 'Rescue Wing-3', 'Beacon Tender-9'],
};

export function createSectorTraffic(seed: number, count = 8): TrafficVessel[] {
  const rand = seededRandom(seed ^ 0x61c3);
  const roles: TrafficRole[] = ['civilian', 'patrol', 'salvage', 'responder'];
  const vessels: TrafficVessel[] = [];
  for (let i = 0; i < count; i++) {
    const role = roles[i % roles.length];
    const names = VESSEL_CALLSIGNS[role];
    const orbitRadius = 85 + rand() * 340;
    const orbitPhase = rand() * Math.PI * 2;
    const orbitSpeed = (0.04 + rand() * 0.06) * (rand() > 0.5 ? 1 : -1);
    const x = Math.cos(orbitPhase) * orbitRadius;
    const z = Math.sin(orbitPhase) * orbitRadius;
    vessels.push({
      id: `traffic_${i}`,
      name: names[i % names.length],
      role,
      position: { x, z },
      velocity: { x: 0, z: 0 },
      heading: orbitPhase + (orbitSpeed > 0 ? Math.PI / 2 : -Math.PI / 2),
      orbitRadius,
      orbitSpeed,
      orbitPhase,
      active: true,
    });
  }
  return vessels;
}

export function stepTraffic(vessels: TrafficVessel[], dt: number): void {
  for (const vessel of vessels) {
    if (!vessel.active) continue;
    const prevX = vessel.position.x;
    const prevZ = vessel.position.z;
    vessel.orbitPhase += vessel.orbitSpeed * dt;
    vessel.position.x = Math.cos(vessel.orbitPhase) * vessel.orbitRadius;
    vessel.position.z = Math.sin(vessel.orbitPhase) * vessel.orbitRadius;
    vessel.velocity.x = (vessel.position.x - prevX) / Math.max(0.001, dt);
    vessel.velocity.z = (vessel.position.z - prevZ) / Math.max(0.001, dt);
    vessel.heading = Math.atan2(vessel.velocity.x, -vessel.velocity.z);
  }
}
