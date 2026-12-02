import type { Asteroid, Vec2 } from './types';

export class SpatialHashGrid<T extends Vec2> {
  private cells = new Map<string, T[]>();

  constructor(private cellSize = 60) {}

  private key(cx: number, cz: number): string {
    return `${cx},${cz}`;
  }

  clear(): void {
    this.cells.clear();
  }

  insert(item: T): void {
    const cx = Math.floor(item.x / this.cellSize);
    const cz = Math.floor(item.z / this.cellSize);
    const k = this.key(cx, cz);
    let bucket = this.cells.get(k);
    if (!bucket) {
      bucket = [];
      this.cells.set(k, bucket);
    }
    bucket.push(item);
  }

  build(items: readonly T[]): void {
    this.clear();
    for (const item of items) this.insert(item);
  }

  queryRadius(center: Vec2, radius: number): T[] {
    const minX = Math.floor((center.x - radius) / this.cellSize);
    const maxX = Math.floor((center.x + radius) / this.cellSize);
    const minZ = Math.floor((center.z - radius) / this.cellSize);
    const maxZ = Math.floor((center.z + radius) / this.cellSize);
    const result: T[] = [];
    const rSq = radius * radius;
    for (let cx = minX; cx <= maxX; cx++) {
      for (let cz = minZ; cz <= maxZ; cz++) {
        const bucket = this.cells.get(this.key(cx, cz));
        if (!bucket) continue;
        for (const item of bucket) {
          const dx = item.x - center.x;
          const dz = item.z - center.z;
          if (dx * dx + dz * dz <= rSq) result.push(item);
        }
      }
    }
    return result;
  }
}

export function segmentCircleIntersect(
  start: Vec2,
  end: Vec2,
  center: Vec2,
  radius: number
): { hit: boolean; t: number; distance: number } {
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const lenSq = dx * dx + dz * dz;
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((center.x - start.x) * dx + (center.z - start.z) * dz) / lenSq));
  const px = start.x + dx * t;
  const pz = start.z + dz * t;
  const dist = Math.hypot(px - center.x, pz - center.z);
  return { hit: dist <= radius, t, distance: dist };
}

export function computeNearMisses(
  pos: Vec2,
  vel: Vec2,
  asteroids: readonly Asteroid[],
  threshold = 8
): number {
  const spd = Math.hypot(vel.x, vel.z);
  if (spd < 28) return 0;
  let count = 0;
  for (const a of asteroids) {
    if (a.destroyed) continue;
    const d = Math.hypot(a.x - pos.x, a.z - pos.z) - a.radius;
    if (d > 2.7 && d < threshold) count++;
  }
  return count;
}

export function normalizeAngleSigned(angle: number): number {
  let a = angle % (Math.PI * 2);
  if (a > Math.PI) a -= Math.PI * 2;
  if (a < -Math.PI) a += Math.PI * 2;
  return a;
}

export function projectPointAhead(pos: Vec2, heading: number, dist: number): Vec2 {
  return {
    x: pos.x + Math.sin(heading) * dist,
    z: pos.z - Math.cos(heading) * dist,
  };
}
