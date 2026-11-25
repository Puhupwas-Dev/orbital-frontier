import * as THREE from 'three';
import { seededRandom } from '../game/model';

export const PALETTE = { mint: 0xadf5d7, amber: 0xe5b878, hull: 0x687c79, dark: 0x19272a };

export function glowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(220,255,240,1)');
  gradient.addColorStop(0.12, 'rgba(175,255,217,.9)');
  gradient.addColorStop(0.38, 'rgba(80,200,175,.2)');
  gradient.addColorStop(1, 'rgba(40,100,90,0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

export function createShip(texture: THREE.Texture): { group: THREE.Group; exhaust: THREE.Group } {
  const group = new THREE.Group();
  const alloy = new THREE.MeshStandardMaterial({ color: PALETTE.hull, metalness: 0.65, roughness: 0.38, flatShading: true });
  const dark = new THREE.MeshStandardMaterial({ color: PALETTE.dark, metalness: 0.5, roughness: 0.4 });
  const trim = new THREE.MeshStandardMaterial({ color: 0xd3dfd4, metalness: 0.6, roughness: 0.25 });
  const luminous = new THREE.MeshBasicMaterial({ color: PALETTE.mint });
  alloy.name = 'hull';
  trim.name = 'trim';
  luminous.name = 'engine';
  const hull = new THREE.BufferGeometry();
  hull.setAttribute('position', new THREE.Float32BufferAttribute([
    0, 0.3, -11, -2.8, -0.3, 4.5, 2.8, -0.3, 4.5, 0, -1.7, 3, 0, 2.2, -0.5,
  ], 3));
  hull.setIndex([0, 1, 4, 0, 4, 2, 0, 3, 1, 0, 2, 3, 1, 3, 2, 1, 2, 4]);
  hull.computeVertexNormals();
  group.add(new THREE.Mesh(hull, alloy));

  for (const side of [-1, 1]) {
    const wingShape = new THREE.Shape();
    wingShape.moveTo(side * 1.5, -4);
    wingShape.lineTo(side * 10, 4.5);
    wingShape.lineTo(side * 9.2, 6.2);
    wingShape.lineTo(side * 2, 3.5);
    wingShape.closePath();
    const wing = new THREE.Mesh(new THREE.ExtrudeGeometry(wingShape, { depth: 0.4, bevelEnabled: false }), alloy);
    wing.rotation.x = Math.PI / 2;
    group.add(wing);
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.8, 6, 8), dark);
    pod.rotation.x = Math.PI / 2;
    pod.position.set(side * 5.1, 0.2, 2.4);
    group.add(pod);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 4.6), trim);
    band.position.set(side * 4.8, 0.6, 0);
    group.add(band);
    const light = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.16, 0.2), luminous);
    light.position.set(side * 6.5, 0.4, 3.9);
    light.rotation.y = side * -0.45;
    group.add(light);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2, 2.8), dark);
    fin.position.set(side * 2.3, 1.3, 3.8);
    fin.rotation.z = side * -0.3;
    group.add(fin);
  }
  const canopy = new THREE.Mesh(new THREE.SphereGeometry(1.55, 12, 8), new THREE.MeshStandardMaterial({ color: 0x1e6c69, metalness: 0.8, roughness: 0.16, emissive: 0x0c2927, emissiveIntensity: 0.35 }));
  canopy.scale.set(0.76, 0.43, 2.2);
  canopy.material.name = 'canopy';
  canopy.position.set(0, 1.65, -2.6);
  group.add(canopy);
  const antenna = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 3), trim);
  antenna.position.set(0, 0.55, -9.5);
  group.add(antenna);

  const exhaust = new THREE.Group();
  for (const x of [-5.1, 5.1, 0]) {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.6, 5, 12, 1, true), new THREE.MeshBasicMaterial({ color: PALETTE.mint, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    flame.rotation.x = Math.PI / 2;
    flame.material.name = 'engine';
    flame.position.set(x, 0, 7.5);
    exhaust.add(flame);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, color: PALETTE.mint, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    sprite.position.set(x, 0, 5.2);
    sprite.material.name = 'engine';
    sprite.scale.set(4, 4, 1);
    exhaust.add(sprite);
  }
  group.add(exhaust);
  return { group, exhaust };
}

export function createRockGeometry(seed: number): THREE.BufferGeometry {
  const random = seededRandom(seed);
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const positions = geometry.getAttribute('position');
  // Quantize vertices before hashing so matching face corners share a key.
  const displacements = new Map<string, number>();
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
    const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    if (!displacements.has(key)) displacements.set(key, 0.75 + random() * 0.32);
    const scale = displacements.get(key)!;
    positions.setXYZ(i, x * scale, y * scale * 0.88, z * scale);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createCore(texture: THREE.Texture): THREE.Group {
  const group = new THREE.Group();
  const center = new THREE.Mesh(new THREE.OctahedronGeometry(2.2), new THREE.MeshStandardMaterial({ color: PALETTE.mint, emissive: PALETTE.mint, emissiveIntensity: 1.6, metalness: 0.4, roughness: 0.2 }));
  group.add(center);
  const hoop = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.09, 6, 48), new THREE.MeshBasicMaterial({ color: PALETTE.mint, transparent: true, opacity: 0.6 }));
  hoop.rotation.x = Math.PI / 2;
  group.add(hoop);
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, color: PALETTE.mint, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.45 }));
  sprite.scale.set(19, 19, 1);
  group.add(sprite);
  return group;
}

export function createStation(): THREE.Group {
  const group = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: 0x566661, metalness: 0.7, roughness: 0.45 });
  const trim = new THREE.MeshStandardMaterial({ color: PALETTE.mint, emissive: PALETTE.mint, emissiveIntensity: 0.65, metalness: 0.5, roughness: 0.3 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(20, 1.1, 8, 64), metal);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -6;
  group.add(ring);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(18.5, 0.17, 6, 64), trim);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = -5.5;
  group.add(innerRing);
  for (let i = 0; i < 8; i++) {
    const angle = i / 8 * Math.PI * 2;
    const module = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 7), metal);
    module.position.set(Math.sin(angle) * 20, -6, Math.cos(angle) * 20);
    module.rotation.y = angle;
    group.add(module);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), trim);
    beacon.position.set(Math.sin(angle) * 20, -3, Math.cos(angle) * 20);
    group.add(beacon);
  }
  for (const side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 6), new THREE.MeshStandardMaterial({ color: 0x192f3c, metalness: 0.75, roughness: 0.3 }));
    panel.position.set(side * 34, -7, 0);
    group.add(panel);
    const spine = new THREE.Mesh(new THREE.BoxGeometry(25, 0.45, 0.45), metal);
    spine.position.set(side * 29, -6.6, 0);
    group.add(spine);
  }
  return group;
}

const planetVertex = `
varying vec3 vPosition;
varying vec3 vNormal;
void main() {
  vPosition = position;
  vNormal = normalize(normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const planetFragment = `
varying vec3 vPosition;
varying vec3 vNormal;
float hash(vec3 p) { return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
float noise(vec3 p) {
  vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float fbm(vec3 p) { float n=0.0, a=0.5; for(int i=0;i<5;i++){ n+=a*noise(p); p=p*2.03+17.0; a*=0.5;} return n; }
void main() {
  vec3 p=normalize(vPosition);
  float terrain=fbm(p*4.3);
  float detail=fbm(p*27.0);
  vec3 ocean=vec3(.10,.19,.18);
  vec3 land=mix(vec3(.26,.30,.23),vec3(.51,.49,.34),detail);
  vec3 color=mix(ocean,land,smoothstep(.40,.54,terrain));
  float cloud=smoothstep(.58,.74,fbm(p*9.0+vec3(5.0)));
  color=mix(color,vec3(.61,.65,.56),cloud*.7);
  float light=dot(normalize(vNormal),normalize(vec3(-.6,.45,1.0)));
  float terminator=smoothstep(-.2,.4,light);
  color*=.045+terminator*.93;
  color+=vec3(.04,.12,.11)*pow(1.0-abs(dot(normalize(vNormal),vec3(0,0,1))),3.0)*terminator;
  gl_FragColor=vec4(color,1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function createPlanet(): THREE.Group {
  const group = new THREE.Group();
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(225, 96, 64), new THREE.ShaderMaterial({ vertexShader: planetVertex, fragmentShader: planetFragment }));
  sphere.rotation.set(0.1, -0.3, 0.2);
  group.add(sphere);
  const rings = new THREE.Group();
  rings.rotation.set(1.24, 0.2, -0.34);
  const random = seededRandom(2414);
  for (let i = 0; i < 32; i++) {
    const inner = 280 + i * 3.5;
    const ring = new THREE.Mesh(new THREE.RingGeometry(inner, inner + 2.4, 180), new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0x777b68 : 0x404c45, side: THREE.DoubleSide, transparent: true, opacity: 0.16 + random() * 0.24, depthWrite: false, fog: false }));
    rings.add(ring);
  }
  group.add(rings);
  group.scale.setScalar(2);
  group.position.set(530, -200, -1360);
  return group;
}
