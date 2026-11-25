import { getLivery, type LiveryId } from './livery';

export type CameraMode = 'chase' | 'overhead' | 'close';
export interface FlightSettings {
  camera: CameraMode;
  volume: number;
  steering: number;
  invertSteering: boolean;
  motion: 'system' | 'reduced' | 'full';
  contrast: boolean;
  largeText: boolean;
  livery: LiveryId;
}

const KEY = 'orbital-frontier:cockpit';
export const CAMERA_MODES: readonly CameraMode[] = ['chase', 'overhead', 'close'];

export function readFlightSettings(storage?: Pick<Storage, 'getItem'>): FlightSettings {
  try {
    const saved = JSON.parse((storage ?? localStorage).getItem(KEY) ?? '{}');
    return {
      camera: CAMERA_MODES.includes(saved?.camera) ? saved.camera : 'chase',
      volume: typeof saved?.volume === 'number' && Number.isFinite(saved.volume) ? Math.max(0, Math.min(1, saved.volume)) : 0.7,
      steering: typeof saved?.steering === 'number' && Number.isFinite(saved.steering) ? Math.max(0.5, Math.min(1, saved.steering)) : 1,
      invertSteering: saved?.invertSteering === true,
      motion: saved?.motion === 'reduced' || saved?.motion === 'full' ? saved.motion : 'system',
      contrast: saved?.contrast === true,
      largeText: saved?.largeText === true,
      livery: getLivery(saved?.livery).id,
    };
  } catch {
    return { camera: 'chase', volume: 0.7, steering: 1, invertSteering: false, motion: 'system', contrast: false, largeText: false, livery: 'pathfinder' };
  }
}

export function saveFlightSettings(settings: FlightSettings): void {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* Saving settings is best-effort. */ }
}

export function nextCameraMode(current: CameraMode): CameraMode {
  return CAMERA_MODES[(CAMERA_MODES.indexOf(current) + 1) % CAMERA_MODES.length];
}
