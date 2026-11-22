export type CameraMode = 'chase' | 'overhead' | 'close';
export interface FlightSettings {
  camera: CameraMode;
}

const KEY = 'orbital-frontier:cockpit';
export const CAMERA_MODES: readonly CameraMode[] = ['chase', 'overhead', 'close'];

export function readFlightSettings(storage?: Pick<Storage, 'getItem'>): FlightSettings {
  try {
    const saved = JSON.parse((storage ?? localStorage).getItem(KEY) ?? '{}');
    return { camera: CAMERA_MODES.includes(saved?.camera) ? saved.camera : 'chase' };
  } catch {
    return { camera: 'chase' };
  }
}

export function saveFlightSettings(settings: FlightSettings): void {
  try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* Optional persistence. */ }
}

export function nextCameraMode(current: CameraMode): CameraMode {
  return CAMERA_MODES[(CAMERA_MODES.indexOf(current) + 1) % CAMERA_MODES.length];
}
