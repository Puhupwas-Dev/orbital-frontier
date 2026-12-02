import type { ActiveEnvironmentalEvent, EnvironmentalEventKind, FlightState, Vec2 } from './types';
import { seededRandom } from './model';

const EVENT_CATALOG: Record<EnvironmentalEventKind, { label: string; description: string; duration: number; radius: number }> = {
  meteor_shower: {
    label: 'METEOR SHOWER',
    description: 'High-velocity micro-meteors sweeping across the orbital lane.',
    duration: 24,
    radius: 170,
  },
  electrical_storm: {
    label: 'ELECTRICAL STORM',
    description: 'Ionized dust cloud causing scanner jitter and shield drain.',
    duration: 22,
    radius: 145,
  },
  solar_flare: {
    label: 'SOLAR FLARE',
    description: 'Coronal radiation surge increasing thruster heat buildup.',
    duration: 18,
    radius: 580,
  },
  debris_surge: {
    label: 'UNSTABLE DEBRIS FIELD',
    description: 'Turbulent wreck fragments shifting orbital trajectories.',
    duration: 26,
    radius: 160,
  },
};

export function spawnEnvironmentalEvent(
  kind: EnvironmentalEventKind,
  center: Vec2,
  intensity = 1,
  idSuffix = '0'
): ActiveEnvironmentalEvent {
  const tpl = EVENT_CATALOG[kind];
  return {
    id: `${kind}_${idSuffix}`,
    kind,
    label: tpl.label,
    description: tpl.description,
    elapsed: 0,
    duration: tpl.duration,
    intensity: Math.max(0.5, Math.min(2, intensity)),
    center: { ...center },
    radius: tpl.radius,
  };
}

export function stepEnvironmentalEvents(
  state: FlightState,
  dt: number,
  hazardIntensity: number
): { spawned: EnvironmentalEventKind | null; insideStorm: boolean; insideFlare: boolean } {
  let spawned: EnvironmentalEventKind | null = null;
  let insideStorm = false;
  let insideFlare = false;

  for (const ev of state.envEvents) {
    ev.elapsed += dt;
    const dist = Math.hypot(state.position.x - ev.center.x, state.position.z - ev.center.z);
    if (dist <= ev.radius) {
      if (ev.kind === 'electrical_storm') {
        insideStorm = true;
        state.fuel = Math.max(0, state.fuel - 2.5 * ev.intensity * dt);
      } else if (ev.kind === 'solar_flare') {
        insideFlare = true;
        state.heat = Math.min(100, state.heat + 6.5 * ev.intensity * dt);
      } else if (ev.kind === 'meteor_shower' && state.shieldTime <= 0 && state.immunity <= 0) {
        // Gentle lateral buffeting in meteor shower
        state.velocity.x += Math.sin(ev.elapsed * 9) * 4 * ev.intensity * dt;
      }
    }
  }

  state.envEvents = state.envEvents.filter(e => e.elapsed < e.duration);

  if (!state.mission.practice && state.envEvents.length === 0 && state.elapsed > 18) {
    const cycle = Math.floor(state.elapsed / 38);
    if (cycle > 0 && Math.abs(state.elapsed - cycle * 38) < dt * 1.5) {
      const rand = seededRandom(state.mission.seed + cycle * 97);
      const kinds: EnvironmentalEventKind[] = ['meteor_shower', 'electrical_storm', 'solar_flare', 'debris_surge'];
      const kind = kinds[Math.floor(rand() * kinds.length)];
      const angle = rand() * Math.PI * 2;
      const dist = kind === 'solar_flare' ? 0 : 90 + rand() * 140;
      const center = { x: Math.sin(angle) * dist, z: -Math.cos(angle) * dist };
      state.envEvents.push(spawnEnvironmentalEvent(kind, center, hazardIntensity, String(cycle)));
      spawned = kind;
    }
  }

  return { spawned, insideStorm, insideFlare };
}
