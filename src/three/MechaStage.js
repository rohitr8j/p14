import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import {
  createDitherBackdropMaterial,
  createSharedMechaUniforms,
  enhanceMechaMaterial
} from './shaders.js';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smoothstep = (t) => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// 5 Scroll Beats inside the Intro track (progress 0..4)
const INTRO_KF = [
  // Beat 0: Hero close-up bust (dramatic 3/4 portrait framed right above title)
  { ry: -0.45, rx: 0.03, mx: 0.0, my: -0.25, camX: 0.0, camY: 0.92, lookY: 0.88, camZ: 3.35, fov: 30 },
  // Beat 1: Cockpit Telemetry tight side profile (visor + shoulder armor)
  { ry: -1.15, rx: 0.02, mx: 0.0, my: -0.25, camX: 0.0, camY: 0.94, lookY: 0.88, camZ: 2.9, fov: 29 },
  // Beat 2: City Awakening full-body iridescent hero shot
  { ry: 0.35, rx: -0.04, mx: 0.0, my: 0.05, camX: 0.0, camY: 0.25, lookY: 0.15, camZ: 6.1, fov: 38 },
  // Beat 3: Over-the-shoulder kinetic descent
  { ry: 2.2, rx: 0.06, mx: -0.15, my: 0.25, camX: 0.35, camY: 0.55, lookY: 0.2, camZ: 4.5, fov: 40 },
  // Beat 4: Rooftop Finale grounded stance
  { ry: 0.28, rx: 0.0, mx: 0.65, my: -0.05, camX: -0.25, camY: 0.35, lookY: 0.25, camZ: 5.5, fov: 34 }
];

const BONE_NAMES = ['Head_Jt', 'Spine_3_Jt', 'Left_Shoulder_Jt', 'Wrist_Jt', 'Right_Elbow_Jt', 'Hips_Jt'];

function buildStudioEnv(renderer) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, '#30343a');
  g.addColorStop(0.45, '#101216');
  g.addColorStop(1, '#040506');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Studio softbox highlights
  ctx.fillStyle = '#feff66';
  ctx.fillRect(48, 42, 130, 18);
  ctx.fillStyle = '#7fffff';
  ctx.fillRect(320, 68, 136, 14);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(190, 20, 110, 10);
  ctx.fillStyle = '#7f3aef';
  ctx.fillRect(400, 135, 90, 12);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(tex).texture;
  tex.dispose();
  pmrem.dispose();
  return env;
}

export class MechaStage {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.disposed = false;
    this.readyTime = 0;

    this.state = {
      introProgress: 0, // 0..4
      expertiseMix: 0, // 0..1
      labMix: 0, // 0..1
      labRect: null,
      pageHidden: false,
      shaderMode: 'metallic', // metallic | dither | iridescent | wireframe
      activeClip: null, // null = scroll-driven, or 'power_on' | 'build' | 'descent' | 'idle'
      freeLook: false,
      activePillarOffset: null,
      pointer: { x: 0, y: 0 }
    };

    this.orbit = {
      dragging: false,
      lastX: 0,
      lastY: 0,
      yaw: 0,
      pitch: 0,
      targetYaw: 0,
      targetPitch: 0,
      zoomOffset: 0,
      targetZoom: 0
    };

    this.smoothIntro = 0;
    this.lastScrollVal = 0;
    this.clock = new THREE.Clock();

    this._initRenderer();
    this._initScenes();
    this._loadModel();
    this._bindEvents();
    this._animate();
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.22;
    this.renderer.autoClear = false;
  }

  _initScenes() {
    // Background Bayer Dither Quad Pass
    this.bgScene = new THREE.Scene();
    this.bgCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.bgMat = createDitherBackdropMaterial();
    this.bgScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bgMat));

    // Main 3D Scene
    this.scene = new THREE.Scene();
    this.cam = new THREE.PerspectiveCamera(32, 1, 0.1, 120);
    this.scene.environment = buildStudioEnv(this.renderer);

    // Three-point dramatic lighting (strong gold/yellow key + crisp cyan rim + front fill)
    this.keyLight = new THREE.DirectionalLight(0xfff0a0, 3.8);
    this.keyLight.position.set(3.2, 4.5, 4.8);
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xfeff44, 3.4);
    this.rimLight.position.set(-4.2, 2.8, -3.2);
    this.scene.add(this.rimLight);

    this.fillLight = new THREE.DirectionalLight(0x7fffff, 1.5);
    this.fillLight.position.set(-2.5, 0.5, 4.2);
    this.scene.add(this.fillLight);

    this.accentLight = new THREE.PointLight(0xfeff00, 4.0, 14);
    this.accentLight.position.set(1.6, 1.8, 2.8);
    this.scene.add(this.accentLight);

    this.scene.add(new THREE.AmbientLight(0x909aa8, 1.1));

    // Mecha Rig
    this.rig = new THREE.Group();
    this.scene.add(this.rig);

    this.sharedUniforms = createSharedMechaUniforms();
    this.emissiveMats = [];
    this.bones = {};

    // Procedural Cyber City Light Pillars (CityScene)
    this.cityGroup = new THREE.Group();
    this.cityPillars = [];
    const pillarGeo = new THREE.BoxGeometry(0.42, 1, 0.42);
    const pillarColors = [0xfeff00, 0x7fffff, 0x7f3aef, 0x5372ff, 0xa9ff00];
    for (let i = 0; i < 42; i++) {
      const h = 3.5 + (i % 7) * 1.4;
      const mat = new THREE.MeshBasicMaterial({
        color: pillarColors[i % pillarColors.length],
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mesh = new THREE.Mesh(pillarGeo, mat);
      const angle = (i / 42) * Math.PI * 2;
      const radius = 3.8 + (i % 5) * 1.7;
      mesh.position.set(Math.cos(angle) * radius, -2.5 + h * 0.5, Math.sin(angle) * radius - 2.2);
      mesh.scale.set(0.7 + (i % 3) * 0.35, h, 0.7 + (i % 3) * 0.35);
      this.cityGroup.add(mesh);
      this.cityPillars.push({ mesh, mat, baseY: mesh.position.y, phase: i * 0.7 });
    }
    this.scene.add(this.cityGroup);

    // Orbital Rings at feet
    this.ringMat = new THREE.MeshBasicMaterial({
      color: 0xfeff00,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide
    });
    this.ring1 = new THREE.Mesh(new THREE.RingGeometry(1.45, 1.49, 96), this.ringMat);
    this.ring1.rotation.x = -Math.PI / 2;
    this.ring1.position.y = -1.72;
    this.rig.add(this.ring1);

    this.ring2 = new THREE.Mesh(new THREE.RingGeometry(2.05, 2.075, 96), this.ringMat);
    this.ring2.rotation.x = -Math.PI / 2;
    this.ring2.position.y = -1.72;
    this.rig.add(this.ring2);

    // Streaming Depth Particles
    this.particleCount = 1800;
    const pPos = new Float32Array(this.particleCount * 3);
    for (let i = 0; i < this.particleCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 26;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pPos[i * 3 + 2] = Math.random() * 28 - 18;
    }
    this.pGeo = new THREE.BufferGeometry();
    this.pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    this.pMat = new THREE.PointsMaterial({
      color: 0xfeff00,
      size: 0.05,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.particles = new THREE.Points(this.pGeo, this.pMat);
    this.scene.add(this.particles);

    this._resize();
  }

  _loadModel() {
    const loader = new GLTFLoader();
    loader.setMeshoptDecoder(MeshoptDecoder);

    loader.load(
      '/Mecha_Full.glb',
      (gltf) => {
        if (this.disposed) return;
        const model = gltf.scene;

        const size = new THREE.Vector3();
        new THREE.Box3().setFromObject(model).getSize(size);
        const scale = 3.4 / Math.max(size.y, 0.001);
        model.scale.setScalar(scale);

        const box = new THREE.Box3().setFromObject(model);
        const ctr = new THREE.Vector3();
        box.getCenter(ctr);
        model.position.set(-ctr.x, -1.7 - box.min.y, -ctr.z);

        model.traverse((obj) => {
          if (BONE_NAMES.includes(obj.name)) {
            this.bones[obj.name] = obj;
          }
          if (obj.isMesh) {
            obj.frustumCulled = false;
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => {
              if (!m) return;
              m.envMapIntensity = 1.9;
              if (m.name === 'AI_Gold') {
                m.color.setHex(0xffc93c);
                m.metalness = 0.96;
                m.roughness = 0.26;
              }
              if (m.name === 'MAT_Emissive_Limbs') {
                m.emissive = new THREE.Color(0xfeff00);
                m.emissiveIntensity = 2.6;
                this.emissiveMats.push(m);
              }
              enhanceMechaMaterial(m, this.sharedUniforms);
            });
          }
        });

        this.pivot = new THREE.Group();
        this.pivot.add(model);
        this.rig.add(this.pivot);

        this.mixer = new THREE.AnimationMixer(model);
        this.actions = {};
        this.durations = {};
        gltf.animations.forEach((clip) => {
          const action = this.mixer.clipAction(clip);
          action.play();
          action.paused = clip.name !== 'idle';
          action.setEffectiveWeight(0);
          this.actions[clip.name] = action;
          this.durations[clip.name] = clip.duration;
        });

        this.readyTime = performance.now();
        this.callbacks.onProgress?.(100);
        this.callbacks.onReady?.();
      },
      (xhr) => {
        if (xhr.total > 0) {
          this.callbacks.onProgress?.(Math.min(96, Math.round((xhr.loaded / xhr.total) * 100)));
        }
      },
      (err) => {
        console.error('Failed to load Mecha_Full.glb:', err);
        this.callbacks.onError?.(err);
      }
    );
  }

  _bindEvents() {
    this._onResize = () => this._resize();
    window.addEventListener('resize', this._onResize);

    this._onPointerDown = (e) => {
      if (!this.state.freeLook && this.state.labMix < 0.5) return;
      this.orbit.dragging = true;
      this.orbit.lastX = e.clientX;
      this.orbit.lastY = e.clientY;
    };
    this._onPointerMove = (e) => {
      this.state.pointer.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      this.state.pointer.y = -(e.clientY / Math.max(window.innerHeight, 1)) * 2 + 1;

      if (this.orbit.dragging) {
        const dx = e.clientX - this.orbit.lastX;
        const dy = e.clientY - this.orbit.lastY;
        this.orbit.lastX = e.clientX;
        this.orbit.lastY = e.clientY;
        this.orbit.targetYaw += dx * 0.008;
        this.orbit.targetPitch = clamp(this.orbit.targetPitch + dy * 0.005, -0.45, 0.55);
      }
    };
    this._onPointerUp = () => {
      this.orbit.dragging = false;
    };

    window.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  _resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.cam.aspect = w / Math.max(h, 1);
    this.cam.updateProjectionMatrix();
    this.bgMat.uniforms.uResolution.value.set(w * this.renderer.getPixelRatio(), h * this.renderer.getPixelRatio());
  }

  setState(patch) {
    Object.assign(this.state, patch);
  }

  resetOrbit() {
    this.orbit.targetYaw = 0;
    this.orbit.targetPitch = 0;
    this.orbit.targetZoom = 0;
  }

  triggerClip(name) {
    this.state.activeClip = name;
    if (this.actions?.[name]) {
      this.actions[name].paused = false;
      this.actions[name].reset();
    }
  }

  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());

    const dt = Math.min(this.clock.getDelta(), 0.1);
    const t = this.clock.elapsedTime;

    // Smoothly damp scroll progress & orbit
    this.smoothIntro += (this.state.introProgress - this.smoothIntro) * (1 - Math.exp(-dt * 6));
    const vel = clamp(this.state.introProgress - this.smoothIntro, -1.2, 1.2);
    this.orbit.yaw += (this.orbit.targetYaw - this.orbit.yaw) * (1 - Math.exp(-dt * 8));
    this.orbit.pitch += (this.orbit.targetPitch - this.orbit.pitch) * (1 - Math.exp(-dt * 8));

    const cc = clamp(this.smoothIntro, 0, 4);
    const i = Math.min(Math.floor(cc), 3);
    const f = smoothstep(cc - i);
    const A = INTRO_KF[i];
    const B = INTRO_KF[i + 1];
    const L = (k) => lerp(A[k], B[k], f);

    const expMix = this.state.expertiseMix;
    const labMix = this.state.labMix;
    const isMobile = window.innerWidth < 860;

    // Shader uniform blending across sections + interactive Lab overrides
    this.sharedUniforms.uTime.value = t;
    let targetDither = expMix;
    let targetIridescent = clamp(1 - Math.abs(cc - 2.15) * 1.1) * (1 - expMix) * (1 - labMix);
    let targetWire = 0;

    if (labMix > 0.35 || this.state.freeLook) {
      if (this.state.shaderMode === 'dither') {
        targetDither = 1;
        targetIridescent = 0;
      } else if (this.state.shaderMode === 'iridescent') {
        targetIridescent = 1;
        targetDither = 0;
      } else if (this.state.shaderMode === 'wireframe') {
        targetWire = 1;
        targetDither = 0;
      } else {
        targetDither = 0;
        targetIridescent = 0;
        targetWire = 0;
      }
    }

    this.sharedUniforms.uDither.value = lerp(this.sharedUniforms.uDither.value, targetDither, 1 - Math.exp(-dt * 7));
    this.sharedUniforms.uIridescent.value = lerp(this.sharedUniforms.uIridescent.value, targetIridescent, 1 - Math.exp(-dt * 7));
    this.sharedUniforms.uWire.value = lerp(this.sharedUniforms.uWire.value, targetWire, 1 - Math.exp(-dt * 7));

    // Backdrop mood: 0 (hero olive), 1 (city cyber), 2 (expertise monochrome)
    let mood = clamp((cc - 1.1) * 0.9);
    if (expMix > 0.1) mood = lerp(mood, 2.0, expMix);
    if (labMix > 0.35) mood = this.state.shaderMode === 'dither' ? 2.0 : this.state.shaderMode === 'iridescent' ? 1.0 : 0.25;
    this.bgMat.uniforms.uMood.value = lerp(this.bgMat.uniforms.uMood.value, mood, 1 - Math.exp(-dt * 6));
    this.bgMat.uniforms.uTime.value = t;
    this.bgMat.uniforms.uScroll.value = cc * 0.25;
    this.bgMat.uniforms.uPointer.value.set(this.state.pointer.x, this.state.pointer.y);

    // City Pillars visibility (peaks in Beat 2 & 3)
    const cityVis = clamp(1 - Math.abs(cc - 2.4) * 0.85) * (1 - expMix) * (1 - labMix);
    this.cityGroup.rotation.y = t * 0.06;
    for (const p of this.cityPillars) {
      p.mat.opacity = cityVis * 0.32;
      p.mesh.position.y = p.baseY + Math.sin(t * 1.4 + p.phase) * 0.18 - (1 - cityVis) * 2.5;
    }

    // Rig & Camera positioning
    let targetRy = L('ry');
    let targetRx = L('rx');
    let targetX = L('mx') * (isMobile ? 0.25 : 1);
    let targetY = L('my');
    let targetCamX = L('camX');
    let targetCamY = L('camY');
    let targetLookY = L('lookY');
    let targetCamZ = L('camZ') * (isMobile ? 1.25 : 1);
    let targetFov = L('fov');

    if (labMix > 0.2) {
      const k = smoothstep(labMix);
      targetRy = lerp(targetRy, 0.35 + this.orbit.yaw, k);
      targetRx = lerp(targetRx, this.orbit.pitch, k);
      targetX = lerp(targetX, 0, k);
      targetY = lerp(targetY, 0.1, k);
      targetCamX = lerp(targetCamX, 0, k);
      targetCamY = lerp(targetCamY, 0.2, k);
      targetLookY = lerp(targetLookY, 0.15, k);
      targetCamZ = lerp(targetCamZ, isMobile ? 6.0 : 5.2, k);
      targetFov = lerp(targetFov, 34, k);
    } else if (expMix > 0.2) {
      const k = smoothstep(expMix);
      const po = this.state.activePillarOffset;
      targetRy = lerp(targetRy, po ? po.yaw : -0.4 + Math.sin(t * 0.35) * 0.25, k);
      targetRx = lerp(targetRx, 0.04, k);
      targetX = lerp(targetX, isMobile ? 0 : -0.75, k);
      targetY = lerp(targetY, -0.1, k);
      targetCamX = lerp(targetCamX, 0, k);
      targetCamY = lerp(targetCamY, po ? po.y : 0.75, k);
      targetLookY = lerp(targetLookY, po ? po.y * 0.75 : 0.6, k);
      targetCamZ = lerp(targetCamZ, po ? po.z : 4.6, k);
      targetFov = lerp(targetFov, 33, k);
    } else if (this.state.freeLook) {
      targetRy += this.orbit.yaw;
      targetRx += this.orbit.pitch;
    }

    this.rig.position.set(
      lerp(this.rig.position.x, targetX, 1 - Math.exp(-dt * 8)),
      lerp(this.rig.position.y, targetY + Math.sin(t * 1.4) * 0.05, 1 - Math.exp(-dt * 8)),
      0
    );
    this.rig.rotation.z = vel * 0.05;

    if (this.pivot) {
      this.pivot.rotation.y = lerp(this.pivot.rotation.y, targetRy + this.state.pointer.x * 0.18, 1 - Math.exp(-dt * 8));
      this.pivot.rotation.x = lerp(this.pivot.rotation.x, targetRx + this.state.pointer.y * 0.06, 1 - Math.exp(-dt * 8));
    }

    if (Math.abs(this.cam.fov - targetFov) > 0.05) {
      this.cam.fov = lerp(this.cam.fov, targetFov, 1 - Math.exp(-dt * 7));
      this.cam.updateProjectionMatrix();
    }
    this.cam.position.set(
      lerp(this.cam.position.x, targetCamX + this.state.pointer.x * 0.2, 1 - Math.exp(-dt * 7)),
      lerp(this.cam.position.y, targetCamY - this.state.pointer.y * 0.12, 1 - Math.exp(-dt * 7)),
      lerp(this.cam.position.z, targetCamZ, 1 - Math.exp(-dt * 7))
    );
    this.cam.lookAt(targetX * 0.2, targetLookY, 0);
    this.cam.rotateZ(vel * 0.04);

    // Emissive pulse & orbital rings
    const pulse = 2.2 + Math.sin(t * 3.0) * 0.45;
    for (const em of this.emissiveMats) {
      em.emissive.setHex(targetIridescent > 0.4 ? 0x7fffff : 0xfeff00);
      em.emissiveIntensity = pulse;
    }
    this.ring1.rotation.z += dt * 0.5;
    this.ring2.rotation.z -= dt * 0.3;
    this.ringMat.opacity = clamp(1 - Math.abs(cc - 2.3) * 0.5) * 0.45;

    // Streaming Particles
    const posArr = this.pGeo.attributes.position.array;
    const pSpeed = 0.015 + Math.abs(vel) * 1.1;
    for (let idx = 0; idx < this.particleCount; idx++) {
      let z = posArr[idx * 3 + 2] + pSpeed + (vel >= 0 ? 0.01 : -0.04);
      if (z > 10) z -= 28;
      if (z < -18) z += 28;
      posArr[idx * 3 + 2] = z;
    }
    this.pGeo.attributes.position.needsUpdate = true;
    this.pMat.color.setHex(targetIridescent > 0.4 ? 0x7fffff : expMix > 0.4 ? 0xffffff : 0xfeff00);

    // Animation Blending (scroll-scrubbed vs Lab override)
    if (this.mixer && this.actions) {
      const weights = { power_on: 0, build: 0, descent: 0, idle: 0 };
      if ((labMix > 0.35 || this.state.freeLook) && this.state.activeClip) {
        weights[this.state.activeClip] = 1;
        for (const name of Object.keys(this.actions)) {
          this.actions[name].paused = name !== this.state.activeClip;
          this.actions[name].setEffectiveWeight(weights[name] || 0);
        }
      } else if (expMix > 0.35) {
        weights.idle = 1;
        for (const name of Object.keys(this.actions)) {
          this.actions[name].paused = name !== 'idle';
          this.actions[name].setEffectiveWeight(weights[name] || 0);
        }
      } else {
        // Intro 5-beat choreography
        const tri = (x, a, b, e) => (x <= b ? clamp((x - a) / (b - a)) : clamp((e - x) / (e - b)));
        const elapsed = this.readyTime ? (performance.now() - this.readyTime) / 1000 : 0;
        const powerDur = this.durations.power_on || 2.67;
        const powerDone = elapsed > powerDur;
        weights.power_on = clamp(1.35 - cc) * (powerDone ? 0.15 : 1);
        weights.build = tri(cc, 1.25, 2.1, 3.0);
        weights.descent = tri(cc, 2.25, 3.2, 4.1);
        weights.idle = (powerDone ? clamp(1.35 - cc) * 0.85 : 0) + clamp(cc - 3.3) + 0.01;
        const sum = Object.values(weights).reduce((a, b) => a + b, 0) || 1;
        for (const name of Object.keys(this.actions)) {
          this.actions[name].setEffectiveWeight((weights[name] || 0) / sum);
          if (name === 'power_on') {
            this.actions[name].paused = true;
            this.actions[name].time = Math.min(elapsed, powerDur - 0.02);
          } else if (name === 'build') {
            this.actions[name].paused = true;
            this.actions[name].time = clamp((cc - 1.25) / 1.75) * ((this.durations.build || 7.3) - 0.02);
          } else if (name === 'descent') {
            this.actions[name].paused = true;
            this.actions[name].time = clamp((cc - 2.2) / 1.7) * ((this.durations.descent || 4.4) - 0.02);
          } else {
            this.actions[name].paused = false;
          }
        }
      }
      this.mixer.update(dt);
    }

    // Emit Bone Projections for Telemetry Pins
    if (this.callbacks.onBoneProject && this.bones.Head_Jt) {
      const projected = {};
      const tmp = new THREE.Vector3();
      for (const bName of BONE_NAMES) {
        const bone = this.bones[bName];
        if (!bone) continue;
        bone.getWorldPosition(tmp);
        tmp.project(this.cam);
        projected[bName] = {
          x: (tmp.x * 0.5 + 0.5) * 100,
          y: (-tmp.y * 0.5 + 0.5) * 100,
          visible: tmp.z < 1
        };
      }
      this.callbacks.onBoneProject(projected);
    }

    // Dual-pass render: Backdrop Bayer Dither Quad -> Depth Clear -> 3D Mecha + City
    if (!this.state.pageHidden) {
      const lr = this.state.labRect;
      if (lr && lr.width > 10 && lr.height > 10 && labMix > 0.5) {
        const yBottom = window.innerHeight - lr.bottom;
        const aspect = lr.width / lr.height;
        if (Math.abs(this.cam.aspect - aspect) > 0.01) {
          this.cam.aspect = aspect;
          this.cam.updateProjectionMatrix();
        }
        this.renderer.setScissorTest(true);
        this.renderer.setViewport(lr.left, yBottom, lr.width, lr.height);
        this.renderer.setScissor(lr.left, yBottom, lr.width, lr.height);
      } else {
        const fullAspect = window.innerWidth / Math.max(window.innerHeight, 1);
        if (Math.abs(this.cam.aspect - fullAspect) > 0.01) {
          this.cam.aspect = fullAspect;
          this.cam.updateProjectionMatrix();
        }
        this.renderer.setScissorTest(false);
        this.renderer.setViewport(0, 0, window.innerWidth, window.innerHeight);
      }
      this.renderer.clear();
      this.renderer.render(this.bgScene, this.bgCam);
      this.renderer.clearDepth();
      this.renderer.render(this.scene, this.cam);
    }
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointerdown', this._onPointerDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    this.renderer.dispose();
  }
}
