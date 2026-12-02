import * as THREE from 'three';

export interface SparkParticle {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
}

export class FlightFXManager {
  readonly group = new THREE.Group();
  private sparks: SparkParticle[] = [];
  private speedStreaks: THREE.LineSegments;
  private streakPositions: Float32Array;
  private tractorLine: THREE.Line;
  private tractorGeo: THREE.BufferGeometry;
  private distortionLevel = 0;

  constructor(private scene: THREE.Scene) {
    this.scene.add(this.group);

    // Pooled directional impact sparks / breakable debris
    const sparkGeo = new THREE.BoxGeometry(0.45, 0.45, 0.9);
    for (let i = 0; i < 48; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0xffb36b : 0xadf5d7,
        transparent: true,
        opacity: 0,
      });
      const mesh = new THREE.Mesh(sparkGeo, mat);
      mesh.visible = false;
      this.group.add(mesh);
      this.sparks.push({ mesh, velocity: new THREE.Vector3(), life: 0, maxLife: 0.7 });
    }

    // Speed streaks during boost
    const streakCount = 42;
    this.streakPositions = new Float32Array(streakCount * 6);
    const streakGeo = new THREE.BufferGeometry();
    streakGeo.setAttribute('position', new THREE.BufferAttribute(this.streakPositions, 3));
    this.speedStreaks = new THREE.LineSegments(
      streakGeo,
      new THREE.LineBasicMaterial({ color: 0xadf5d7, transparent: true, opacity: 0 })
    );
    this.speedStreaks.frustumCulled = false;
    this.group.add(this.speedStreaks);

    // Tractor beam tether line
    this.tractorGeo = new THREE.BufferGeometry();
    this.tractorGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
    this.tractorLine = new THREE.Line(
      this.tractorGeo,
      new THREE.LineBasicMaterial({ color: 0x7cc6fe, transparent: true, opacity: 0.85 })
    );
    this.tractorLine.visible = false;
    this.tractorLine.frustumCulled = false;
    this.group.add(this.tractorLine);
  }

  emitDirectionalImpact(x: number, z: number, nx: number, nz: number, count = 18, colorHex = 0xff9b5e): void {
    let spawned = 0;
    for (const sp of this.sparks) {
      if (sp.life > 0) continue;
      sp.life = 0.45 + Math.random() * 0.4;
      sp.maxLife = sp.life;
      sp.mesh.position.set(x, 0.5 + (Math.random() - 0.5) * 1.6, z);
      sp.mesh.visible = true;
      (sp.mesh.material as THREE.MeshBasicMaterial).color.setHex(colorHex);
      const spreadAngle = Math.atan2(nz, nx) + (Math.random() - 0.5) * 1.7;
      const spd = 16 + Math.random() * 28;
      sp.velocity.set(Math.cos(spreadAngle) * spd, (Math.random() - 0.3) * 12, Math.sin(spreadAngle) * spd);
      spawned++;
      if (spawned >= count) break;
    }
  }

  updateTractor(active: boolean, shipX: number, shipZ: number, targetX?: number, targetZ?: number, tension = 0): void {
    if (!active || targetX === undefined || targetZ === undefined) {
      this.tractorLine.visible = false;
      return;
    }
    this.tractorLine.visible = true;
    const pos = this.tractorGeo.getAttribute('position') as THREE.BufferAttribute;
    pos.setXYZ(0, shipX, 0.6, shipZ);
    pos.setXYZ(1, targetX, 0.6, targetZ);
    pos.needsUpdate = true;
    const mat = this.tractorLine.material as THREE.LineBasicMaterial;
    mat.color.setHex(tension > 0.78 ? 0xff9b6b : 0x7cc6fe);
  }

  update(
    dt: number,
    shipPos: { x: number; z: number },
    heading: number,
    boosting: boolean,
    speed: number,
    hazardNear: boolean,
    reducedMotion: boolean
  ): number {
    for (const sp of this.sparks) {
      if (sp.life <= 0) continue;
      sp.life -= dt;
      if (sp.life <= 0) {
        sp.mesh.visible = false;
        continue;
      }
      sp.mesh.position.addScaledVector(sp.velocity, dt);
      sp.mesh.rotation.x += dt * 8;
      sp.mesh.rotation.y += dt * 6;
      (sp.mesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0, sp.life / sp.maxLife);
    }

    // Speed streaks
    const streakMat = this.speedStreaks.material as THREE.LineBasicMaterial;
    if (reducedMotion || (!boosting && speed < 58)) {
      streakMat.opacity = Math.max(0, streakMat.opacity - dt * 3);
    } else {
      streakMat.opacity = Math.min(0.45, streakMat.opacity + dt * 2.5);
      const fx = Math.sin(heading);
      const fz = -Math.cos(heading);
      const rx = Math.cos(heading);
      const rz = Math.sin(heading);
      for (let i = 0; i < 42; i++) {
        const idx = i * 6;
        const side = ((i % 2 === 0 ? 1 : -1) * (8 + (i % 7) * 4));
        const forward = -30 + ((i * 11 + performance.now() * 0.08) % 85);
        const y = ((i % 5) - 2) * 3.5;
        const x0 = shipPos.x + rx * side + fx * forward;
        const z0 = shipPos.z + rz * side + fz * forward;
        const len = boosting ? 10 : 5;
        this.streakPositions[idx] = x0;
        this.streakPositions[idx + 1] = y;
        this.streakPositions[idx + 2] = z0;
        this.streakPositions[idx + 3] = x0 - fx * len;
        this.streakPositions[idx + 4] = y;
        this.streakPositions[idx + 5] = z0 - fz * len;
      }
      this.speedStreaks.geometry.getAttribute('position').needsUpdate = true;
    }

    const targetDistort = hazardNear && !reducedMotion ? 1 : 0;
    this.distortionLevel += (targetDistort - this.distortionLevel) * Math.min(1, dt * 4);
    return this.distortionLevel;
  }
}
