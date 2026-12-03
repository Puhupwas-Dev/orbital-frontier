import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { createCore, createPlanet, createRockGeometry, createShip, createStation, glowTexture, PALETTE } from './assets';
import { createFlight, seededRandom, speed, type FlightState, type Vec2 } from '../game/model';
import type { CameraMode, FlightSettings } from '../game/settings';
import { createSupply } from './supplies';
import type { PhotoCamera } from '../ui/photo';
import { paintShip } from './paint';
import type { Livery } from '../game/livery';
import { FlightFXManager } from './fx';
import { CelestialBackdrop } from './celestial';
import type { PerformanceSettings } from '../game/types';

interface Particle { velocity: THREE.Vector3; life: number }

export class OrbitalWorld {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(48, 1, 0.5, 7000);
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private ship: ReturnType<typeof createShip>;
  private rocks = new THREE.Group();
  private coreGroups: THREE.Group[] = [];
  private supplyGroups: THREE.Group[] = [];
  private trafficGroups: THREE.Group[] = [];
  private landmarkGroups: THREE.Group[] = [];
  private debrisGroups: THREE.Group[] = [];
  private planet: THREE.Group;
  private station: THREE.Group;
  private stationCrane: THREE.Mesh;
  private runwayLights: THREE.Mesh[] = [];
  private sunLight: THREE.DirectionalLight;
  private particles: THREE.Points;
  private particleData: Particle[] = [];
  private fx: FlightFXManager;
  private celestial: CelestialBackdrop;
  private targetCamera = new THREE.Vector3();
  private targetLook = new THREE.Vector3();
  private cameraLook = new THREE.Vector3();
  private projectedTarget = new THREE.Vector3();
  private menu = true;
  private cameraMode: CameraMode = 'chase';
  private photoCamera: PhotoCamera | null = null;
  private photoFov = 48;
  private shieldBubble = new THREE.Mesh(
    new THREE.SphereGeometry(9, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xadf5d7, transparent: true, opacity: 0.16, wireframe: true, depthWrite: false })
  );
  private quality: 'high' | 'low';
  private shake = 0;
  private time = 0;
  private texture: THREE.Texture;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private distortionCallback?: (level: number) => void;

  constructor(private container: HTMLElement, quality: 'high' | 'low') {
    this.quality = quality;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x080c10);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.domElement.setAttribute('aria-label', '3D orbital flight environment');
    this.renderer.domElement.setAttribute('role', 'img');
    this.container.appendChild(this.renderer.domElement);

    this.scene.fog = new THREE.FogExp2(0x080c10, 0.0014);
    this.scene.add(new THREE.HemisphereLight(0xadcac3, 0x182630, 1.9));
    this.sunLight = new THREE.DirectionalLight(0xf7e6c5, 3.2);
    this.sunLight.position.set(-120, 180, 80);
    this.scene.add(this.sunLight);
    const fill = new THREE.DirectionalLight(0x8cd7c8, 1.3);
    fill.position.set(70, 25, -40);
    this.scene.add(fill);

    this.texture = glowTexture();
    this.ship = createShip(this.texture);
    this.ship.group.add(this.shieldBubble);
    this.shieldBubble.visible = false;
    this.ship.group.scale.setScalar(0.65);
    this.scene.add(this.ship.group);

    this.planet = createPlanet();
    this.scene.add(this.planet);

    this.station = createStation();
    // Living station additions: moving cargo crane & blinking runway lights
    this.stationCrane = new THREE.Mesh(
      new THREE.BoxGeometry(18, 0.8, 1.1),
      new THREE.MeshStandardMaterial({ color: 0xe5b878, metalness: 0.6, roughness: 0.35 })
    );
    this.stationCrane.position.set(0, 6.5, 0);
    this.station.add(this.stationCrane);
    for (let i = 0; i < 6; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const zPos = -14 - Math.floor(i / 2) * 11;
      const light = new THREE.Mesh(
        new THREE.SphereGeometry(0.45, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xadf5d7 })
      );
      light.position.set(side * 9.5, 0.6, zPos);
      this.station.add(light);
      this.runwayLights.push(light);
    }
    this.scene.add(this.station);
    this.scene.add(this.rocks);
    this.createStars();

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(180 * 3), 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(180 * 3), 3));
    this.particles = new THREE.Points(
      geometry,
      new THREE.PointsMaterial({ size: 1.5, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.particles.frustumCulled = false;
    this.particleData = Array.from({ length: 180 }, () => ({ velocity: new THREE.Vector3(), life: 0 }));
    this.scene.add(this.particles);

    this.fx = new FlightFXManager(this.scene);
    this.celestial = new CelestialBackdrop(this.scene);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.36, 0.55, 1);
    this.composer.addPass(this.bloom);
    this.setQuality(quality);
    this.load(createFlight('survey'));
    this.camera.position.set(-38, 28, 88);
    this.cameraLook.set(16, 0, -25);
    this.camera.lookAt(this.cameraLook);
    window.addEventListener('resize', this.resize);
    this.resize();
  }

  onDistortionChange(cb: (level: number) => void): void {
    this.distortionCallback = cb;
  }

  private createStars(): void {
    const random = seededRandom(84289);
    const positions: number[] = [], colors: number[] = [];
    for (let i = 0; i < 4200; i++) {
      const azimuth = random() * Math.PI * 2;
      const elevation = Math.acos(random() * 2 - 1);
      const radius = 1600 + random() * 1400;
      positions.push(Math.sin(elevation) * Math.cos(azimuth) * radius, Math.cos(elevation) * radius, Math.sin(elevation) * Math.sin(azimuth) * radius);
      const light = 0.25 + random() * 0.7;
      colors.push(light * 0.85, light, light * 0.95);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    this.scene.add(new THREE.Points(geometry, new THREE.PointsMaterial({ size: 1.8, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0.7, fog: false, depthWrite: false })));

    const beltPositions: number[] = [];
    for (let i = 0; i < 1600; i++) {
      const x = (random() - 0.5) * 3600;
      beltPositions.push(x, Math.sin(x / 2200) * 900 + (random() - 0.5) * 230, -1800 - random() * 650);
    }
    const belt = new THREE.BufferGeometry();
    belt.setAttribute('position', new THREE.Float32BufferAttribute(beltPositions, 3));
    this.scene.add(new THREE.Points(belt, new THREE.PointsMaterial({ color: 0x586960, size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0.24, fog: false, depthWrite: false })));
  }

  load(state: FlightState): void {
    for (const group of this.supplyGroups) { this.scene.remove(group); this.disposeObject(group); }
    this.supplyGroups = state.supplies.map(createSupply);
    this.supplyGroups.forEach(group => this.scene.add(group));

    for (const group of this.coreGroups) { this.scene.remove(group); this.disposeObject(group); }
    this.coreGroups = [];

    for (const group of this.trafficGroups) { this.scene.remove(group); this.disposeObject(group); }
    this.trafficGroups = [];

    for (const group of this.landmarkGroups) { this.scene.remove(group); this.disposeObject(group); }
    this.landmarkGroups = [];

    for (const group of this.debrisGroups) { this.scene.remove(group); this.disposeObject(group); }
    this.debrisGroups = [];

    for (const child of [...this.rocks.children]) { this.rocks.remove(child); this.disposeObject(child); }
    const dummy = new THREE.Object3D();
    for (let variant = 0; variant < 3; variant++) {
      const asteroids = state.asteroids.filter(a => a.variant === variant);
      const rocks = new THREE.InstancedMesh(
        createRockGeometry(variant * 87 + 41),
        new THREE.MeshStandardMaterial({ color: [0x535b53, 0x666456, 0x3f504f][variant], roughness: 0.96, metalness: 0.12, flatShading: true }),
        asteroids.length
      );
      asteroids.forEach((a, index) => {
        dummy.position.set(a.x, -2, a.z);
        dummy.rotation.set(a.rotation, a.rotation * 0.7, a.rotation * 0.2);
        dummy.scale.setScalar(a.radius);
        dummy.updateMatrix();
        rocks.setMatrixAt(index, dummy.matrix);
      });
      rocks.instanceMatrix.needsUpdate = true;
      this.rocks.add(rocks);
    }

    for (const core of state.cores) {
      const group = createCore(this.texture);
      group.position.set(core.x, 2.5, core.z);
      if (core.optional) {
        group.scale.setScalar(1.15);
      }
      this.coreGroups.push(group);
      this.scene.add(group);
    }

    // Traffic vessels
    for (const vessel of state.traffic) {
      const g = new THREE.Group();
      const color = vessel.role === 'responder' ? 0x7cc6fe : vessel.role === 'patrol' ? 0xadf5d7 : vessel.role === 'salvage' ? 0xe5b878 : 0xb4c8bc;
      const body = new THREE.Mesh(
        new THREE.ConeGeometry(1.4, 5.2, 6),
        new THREE.MeshStandardMaterial({ color, metalness: 0.5, roughness: 0.4 })
      );
      body.rotation.x = Math.PI / 2;
      g.add(body);
      g.position.set(vessel.position.x, 3.2, vessel.position.z);
      this.trafficGroups.push(g);
      this.scene.add(g);
    }

    // Handcrafted landmarks
    for (const lm of state.landmarks) {
      if (lm.kind === 'station') continue;
      const g = new THREE.Group();
      const base = new THREE.Mesh(
        new THREE.OctahedronGeometry(4.2, 0),
        new THREE.MeshStandardMaterial({ color: 0x394b49, metalness: 0.65, roughness: 0.35 })
      );
      const beacon = new THREE.Mesh(
        new THREE.SphereGeometry(1.1, 10, 10),
        new THREE.MeshBasicMaterial({ color: lm.beaconActive ? 0xadf5d7 : 0x455852 })
      );
      beacon.position.y = 5.4;
      g.add(base, beacon);
      g.position.set(lm.x, 1.5, lm.z);
      this.landmarkGroups.push(g);
      this.scene.add(g);
    }

    // Destructible debris
    for (const deb of state.debris) {
      const g = new THREE.Group();
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(deb.radius * 1.1, 0.7, deb.radius * 0.8),
        new THREE.MeshStandardMaterial({ color: 0x6f7568, metalness: 0.7, roughness: 0.4 })
      );
      g.add(mesh);
      g.position.set(deb.x, 0.8, deb.z);
      g.rotation.y = deb.rotation;
      this.debrisGroups.push(g);
      this.scene.add(g);
    }

    for (const particle of this.particleData) particle.life = 0;
  }

  setMenu(menu: boolean): void {
    this.menu = menu;
    if (!menu) {
      this.camera.position.set(0, 38, 52);
      this.cameraLook.set(0, 0, -40);
    }
  }

  setQuality(quality: 'high' | 'low'): void {
    this.quality = quality;
    this.bloom.enabled = quality === 'high';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 1.75 : 1));
    this.resize();
  }

  applyPerformance(perf: PerformanceSettings): void {
    this.bloom.enabled = perf.bloom;
    this.quality = perf.preset === 'low' ? 'low' : 'high';
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, perf.preset === 'low' ? 1 : perf.preset === 'ultra' ? 2 : 1.5));
    this.resize();
  }

  setCamera(mode: CameraMode): void {
    this.cameraMode = mode;
  }

  setLivery(livery: Livery): void {
    paintShip(this.ship.group, livery);
  }

  setPhoto(camera: PhotoCamera | null, fov = 48): void {
    this.photoCamera = camera;
    this.photoFov = fov;
  }

  setMotion(mode: FlightSettings['motion']): void {
    this.reducedMotion = mode === 'reduced' || (mode === 'system' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  capturePhoto(): string {
    if (this.quality === 'high') this.composer.render(); else this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  emitDirectionalImpact(x: number, z: number, nx: number, nz: number): void {
    this.shake = 1.8;
    this.fx.emitDirectionalImpact(x, z, nx, nz, 22, 0xff9b5e);
  }

  private resize = (): void => {
    const width = this.container.clientWidth, height = this.container.clientHeight;
    this.camera.aspect = width / Math.max(1, height);
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.composer?.setSize(width, height);
  };

  render(state: FlightState | null, dt: number, steer: number): void {
    this.time += dt;
    this.celestial.update(dt, this.reducedMotion);
    const flying = !!state && state.phase === 'flying';
    this.shieldBubble.visible = !this.menu && !!state && state.shieldTime > 0;
    this.shieldBubble.rotation.y += flying ? dt : 0;

    // Living station animations
    if (!this.reducedMotion) {
      this.stationCrane.rotation.y = Math.sin(this.time * 0.45) * 0.9;
      this.runwayLights.forEach((light, idx) => {
        const pulse = Math.sin(this.time * 5 - idx * 0.7) > 0.2;
        (light.material as THREE.MeshBasicMaterial).color.setHex(pulse ? 0xadf5d7 : 0x263f37);
      });
    }

    if (this.menu) {
      const drift = this.reducedMotion ? 0 : Math.sin(this.time * 0.15);
      this.ship.group.position.set(36, 4 + drift, -20);
      this.ship.group.rotation.set(0.04, -0.55, -0.13 + drift * 0.025);
      this.ship.group.scale.setScalar(1.15);
      this.targetCamera.set(-38 + drift * 3, 28, 88);
      this.targetLook.set(16, 0, -25);
      this.ship.exhaust.scale.z = 0.4;
      this.fx.updateTractor(false, 0, 0);
    } else if (state) {
      this.ship.group.scale.setScalar(0.65);
      this.ship.group.position.set(state.position.x, this.reducedMotion ? 0 : Math.sin(this.time * 2) * 0.13, state.position.z);
      this.ship.group.rotation.y = -state.heading;
      const bankTarget = this.reducedMotion ? 0 : state.maneuver.bankAngle + state.maneuver.rollAngle - steer * 0.15;
      this.ship.group.rotation.z = THREE.MathUtils.damp(this.ship.group.rotation.z, bankTarget, 5, dt);
      this.ship.group.rotation.x = THREE.MathUtils.damp(
        this.ship.group.rotation.x,
        !this.reducedMotion && state.boosting ? -0.07 : state.maneuver.brakingIntensity * 0.06,
        5,
        dt
      );

      // Engine flames react to thrust, boost, braking, and engine failure damage
      const engineFault = state.emergencies.some(e => e.active && e.kind === 'engine_failure');
      const sputter = engineFault && Math.sin(this.time * 24) > 0.3 ? 0.25 : 1;
      const flameLen = flying
        ? (0.28 + speed(state) / 85 + (state.boosting ? 1.35 : 0) - state.maneuver.brakingIntensity * 0.2) * sputter
        : 0.2;
      this.ship.exhaust.scale.z = Math.max(0.12, flameLen);

      // Dynamic eclipse lighting near large asteroids or station shadow
      const nearShadow = state.asteroids.some(a => !a.destroyed && a.radius > 7.5 && Math.hypot(a.x - state.position.x, a.z - state.position.z) < a.radius + 12);
      this.sunLight.intensity = THREE.MathUtils.damp(this.sunLight.intensity, nearShadow ? 1.8 : 3.2, 4, dt);

      this.targetCamera.set(state.position.x - Math.sin(state.heading) * 67, 38, state.position.z + Math.cos(state.heading) * 67);
      this.targetLook.set(state.position.x + Math.sin(state.heading) * 27, 0, state.position.z - Math.cos(state.heading) * 27);
      if (this.cameraMode === 'overhead') {
        this.targetCamera.set(state.position.x, 210, state.position.z + 1);
        this.targetLook.set(state.position.x, 0, state.position.z);
      } else if (this.cameraMode === 'close') {
        this.targetCamera.set(state.position.x - Math.sin(state.heading) * 24, 13, state.position.z + Math.cos(state.heading) * 24);
        this.targetLook.set(state.position.x + Math.sin(state.heading) * 35, 0, state.position.z - Math.cos(state.heading) * 35);
      }

      for (let index = 0; index < this.coreGroups.length; index++) {
        const core = state.cores[index];
        const group = this.coreGroups[index];
        if (!core || !group) continue;
        group.visible = !core.collected;
        group.position.x = core.x;
        group.position.z = core.z;
        group.children[0].rotation.y += flying ? dt * 0.8 : 0;
        group.position.y = this.reducedMotion ? 2.5 : 2.5 + Math.sin(this.time * 1.5 + index) * 0.5;
      }

      for (let index = 0; index < this.supplyGroups.length; index++) {
        const group = this.supplyGroups[index];
        group.visible = !state.supplies[index].collected;
        group.rotation.y += flying ? dt : 0;
      }

      // Update traffic vessels
      for (let i = 0; i < this.trafficGroups.length; i++) {
        const vessel = state.traffic[i];
        const g = this.trafficGroups[i];
        if (!vessel || !g) continue;
        g.position.set(vessel.position.x, 3.2, vessel.position.z);
        g.rotation.y = -vessel.heading;
      }

      // Update landmarks
      const nonStationLandmarks = state.landmarks.filter(l => l.kind !== 'station');
      for (let i = 0; i < this.landmarkGroups.length; i++) {
        const lm = nonStationLandmarks[i];
        const g = this.landmarkGroups[i];
        if (!lm || !g) continue;
        const beacon = g.children[1] as THREE.Mesh;
        (beacon.material as THREE.MeshBasicMaterial).color.setHex(lm.beaconActive ? 0xadf5d7 : 0x455852);
        if (lm.machineryOnline && !this.reducedMotion) {
          g.children[0].rotation.y += dt * 0.5;
        }
      }

      // Update destructible debris
      for (let i = 0; i < this.debrisGroups.length; i++) {
        const deb = state.debris[i];
        const g = this.debrisGroups[i];
        if (!deb || !g) continue;
        g.visible = !deb.destroyed;
      }

      // Update tractor beam visual
      const lockedCore = state.tractor.lockedTargetId !== null
        ? state.cores.find(c => c.id === state.tractor.lockedTargetId && !c.collected)
        : undefined;
      this.fx.updateTractor(
        state.tractor.active && Boolean(lockedCore),
        state.position.x,
        state.position.z,
        lockedCore?.x,
        lockedCore?.z,
        state.tractor.tension
      );

      const hazardNear = state.envEvents.some(ev => Math.hypot(state.position.x - ev.center.x, state.position.z - ev.center.z) <= ev.radius);
      const distort = this.fx.update(dt, state.position, state.heading, state.boosting, speed(state), hazardNear, this.reducedMotion);
      this.distortionCallback?.(distort);

      if (this.photoCamera) {
        const { yaw, elevation, distance } = this.photoCamera;
        this.targetCamera.set(
          state.position.x + Math.sin(yaw) * Math.cos(elevation) * distance,
          Math.sin(elevation) * distance,
          state.position.z + Math.cos(yaw) * Math.cos(elevation) * distance
        );
        this.targetLook.set(state.position.x, 0, state.position.z);
      }
      this.station.children[1].rotation.z += flying ? dt * 0.08 : 0;
    }

    if (this.menu && !this.reducedMotion) this.planet.children[0].rotation.y += dt * 0.007;
    this.camera.position.lerp(this.targetCamera, 1 - Math.exp(-dt * 3.5));
    this.cameraLook.lerp(this.targetLook, 1 - Math.exp(-dt * 5));
    this.shake = Math.max(0, this.shake - dt * 1.8);
    if (this.shake > 0 && !this.reducedMotion) {
      this.camera.position.x += (Math.random() - 0.5) * this.shake;
      this.camera.position.y += (Math.random() - 0.5) * this.shake;
    }
    this.camera.lookAt(this.cameraLook);
    const targetFov = this.photoCamera ? this.photoFov : (!this.reducedMotion && state?.boosting && flying ? 57 : 48);
    this.camera.fov = THREE.MathUtils.damp(this.camera.fov, targetFov, 3, dt);
    this.camera.updateProjectionMatrix();
    this.updateParticles(flying ? dt : 0);
    if (this.quality === 'high') this.composer.render(); else this.renderer.render(this.scene, this.camera);
  }

  project(position: Vec2): { x: number; y: number; visible: boolean } {
    const point = this.projectedTarget.set(position.x, 6, position.z).project(this.camera);
    return {
      x: (point.x * 0.5 + 0.5) * this.container.clientWidth,
      y: (-point.y * 0.5 + 0.5) * this.container.clientHeight,
      visible: point.z < 1 && point.z > -1 && Math.abs(point.x) < 0.9 && Math.abs(point.y) < 0.8,
    };
  }

  burst(position: Vec2, impact = false): void {
    if (impact) this.shake = 1.6;
    let emitted = 0;
    const positions = this.particles.geometry.getAttribute('position');
    const colors = this.particles.geometry.getAttribute('color');
    const color = new THREE.Color(impact ? PALETTE.amber : PALETTE.mint);
    for (let i = 0; i < this.particleData.length && emitted < 45; i++) {
      const particle = this.particleData[i];
      if (particle.life > 0) continue;
      particle.life = 0.6 + Math.random() * 0.7;
      particle.velocity.set((Math.random() - 0.5) * 26, (Math.random() - 0.3) * 16, (Math.random() - 0.5) * 26);
      positions.setXYZ(i, position.x, 2, position.z);
      colors.setXYZ(i, color.r, color.g, color.b);
      emitted++;
    }
    positions.needsUpdate = colors.needsUpdate = true;
  }

  private updateParticles(dt: number): void {
    const positions = this.particles.geometry.getAttribute('position');
    const colors = this.particles.geometry.getAttribute('color');
    const decay = Math.exp(-dt * 2.4);
    for (let index = 0; index < this.particleData.length; index++) {
      const particle = this.particleData[index];
      if (particle.life <= 0) { colors.setXYZ(index, 0, 0, 0); continue; }
      particle.life -= dt;
      positions.setXYZ(index, positions.getX(index) + particle.velocity.x * dt, positions.getY(index) + particle.velocity.y * dt, positions.getZ(index) + particle.velocity.z * dt);
      colors.setXYZ(index, colors.getX(index) * decay, colors.getY(index) * decay, colors.getZ(index) * decay);
    }
    positions.needsUpdate = colors.needsUpdate = true;
  }

  private disposeObject(object: THREE.Object3D): void {
    object.traverse(child => {
      const renderable = child as THREE.Mesh;
      renderable.geometry?.dispose();
      if (renderable.material) {
        const materials = Array.isArray(renderable.material) ? renderable.material : [renderable.material];
        materials.forEach(material => material.dispose());
      }
    });
  }
}
