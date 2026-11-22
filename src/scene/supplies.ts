import * as THREE from 'three';
import type { Supply } from '../game/supplies';

export function createSupply(supply: Supply): THREE.Group {
  const group = new THREE.Group();
  const color = supply.kind === 'repair' ? 0xe5b878 : 0x8ebfff;
  const material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, metalness: 0.5, roughness: 0.3 });
  const body = new THREE.Mesh(new THREE.OctahedronGeometry(3), material);
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(5, 0.15, 6, 32), new THREE.MeshBasicMaterial({ color }));
  orbit.rotation.x = Math.PI / 2;
  group.add(body, orbit);
  group.position.set(supply.x, 3, supply.z);
  return group;
}
