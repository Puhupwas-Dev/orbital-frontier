import { expect, it } from 'vitest';
import * as THREE from 'three';
import { getLivery } from '../../src/game/livery';
import { paintShip } from '../../src/scene/paint';

it('repaints shared ship materials repeatedly without changing unrelated scenery', () => {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({ color: 0x111111 });
  material.name = 'hull';
  group.add(new THREE.Mesh(new THREE.BoxGeometry(), material), new THREE.Mesh(new THREE.BoxGeometry(), material));
  const untouched = new THREE.MeshBasicMaterial({ color: 0xff0000 });
  group.add(new THREE.Mesh(new THREE.BoxGeometry(), untouched));
  paintShip(group, getLivery('ember'));
  expect(material.color.getHex()).toBe(getLivery('ember').hull);
  paintShip(group, getLivery('glacier'));
  expect(material.color.getHex()).toBe(getLivery('glacier').hull);
  expect(untouched.color.getHex()).toBe(0xff0000);
  expect(getLivery('unknown').id).toBe('pathfinder');
});
