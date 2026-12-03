import * as THREE from 'three';

export class CelestialBackdrop {
  readonly group = new THREE.Group();
  private nebulaMesh: THREE.Mesh;
  private orbitalRing: THREE.Mesh;
  private dustPoints: THREE.Points;
  private uniforms = {
    uTime: { value: 0 },
    uTintA: { value: new THREE.Color(0x0b1f1c) },
    uTintB: { value: new THREE.Color(0x162b38) },
  };

  constructor(scene: THREE.Scene) {
    // Procedural GLSL nebula dome
    const domeGeo = new THREE.SphereGeometry(3200, 24, 16);
    const domeMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      transparent: true,
      uniforms: this.uniforms,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uTintA;
        uniform vec3 uTintB;
        varying vec3 vWorldPos;
        void main() {
          float band = sin(vWorldPos.x * 3.5 + uTime * 0.04) * cos(vWorldPos.y * 4.2 - uTime * 0.03);
          float glow = smoothstep(-0.3, 0.85, band);
          vec3 col = mix(uTintA, uTintB, glow);
          gl_FragColor = vec4(col, 0.36);
        }
      `,
    });
    this.nebulaMesh = new THREE.Mesh(domeGeo, domeMat);
    this.group.add(this.nebulaMesh);

    // Distant orbital megastructure ring
    this.orbitalRing = new THREE.Mesh(
      new THREE.TorusGeometry(920, 4.5, 8, 96),
      new THREE.MeshBasicMaterial({ color: 0x35514a, transparent: true, opacity: 0.25 })
    );
    this.orbitalRing.rotation.x = Math.PI * 0.44;
    this.orbitalRing.rotation.y = 0.25;
    this.group.add(this.orbitalRing);

    // Drifting micro-dust motes
    const count = 320;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 900;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 80;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 900;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dustPoints = new THREE.Points(
      dustGeo,
      new THREE.PointsMaterial({ color: 0xadf5d7, size: 1.2, transparent: true, opacity: 0.22, depthWrite: false })
    );
    this.group.add(this.dustPoints);

    scene.add(this.group);
  }

  update(dt: number, reducedMotion: boolean): void {
    if (reducedMotion) return;
    this.uniforms.uTime.value += dt;
    this.orbitalRing.rotation.z += dt * 0.008;
    this.dustPoints.rotation.y += dt * 0.004;
  }
}
