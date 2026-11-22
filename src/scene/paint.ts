import * as THREE from 'three';
import type { Livery } from '../game/livery';

/** Named materials allow repainting repeatedly without matching previous colors. */
export function paintShip(ship: THREE.Group, livery: Livery): void {
  const painted = new Set<THREE.Material>();
  ship.traverse(object => {
    if (!(object instanceof THREE.Mesh || object instanceof THREE.Sprite)) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (painted.has(material)) continue;
      painted.add(material);
      const color = material.name === 'hull' ? livery.hull : material.name === 'trim' ? livery.trim : material.name === 'engine' ? livery.engine : material.name === 'canopy' ? livery.canopy : undefined;
      if (color === undefined) continue;
      if (material instanceof THREE.MeshStandardMaterial || material instanceof THREE.MeshBasicMaterial || material instanceof THREE.SpriteMaterial) material.color.setHex(color);
      if (material.name === 'canopy' && material instanceof THREE.MeshStandardMaterial) material.emissive.setHex(livery.canopy).multiplyScalar(0.25);
    }
  });
}
