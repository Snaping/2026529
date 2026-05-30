import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { StarField } from './particles/StarField';
import { CoreParticles } from './particles/CoreParticles';
import { ShockwaveParticles } from './particles/ShockwaveParticles';
import { EjectaParticles } from './particles/EjectaParticles';
import { SupernovaType } from '../types';

interface SceneState {
  isPlaying: boolean;
  speed: number;
  currentTime: number;
  totalDuration: number;
}

export class SupernovaScene {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private controls: OrbitControls;
  private animationId: number | null = null;
  private startTime: number = 0;
  private pausedTime: number = 0;

  private starField: StarField;
  private coreParticles: CoreParticles;
  private shockwaveParticles: ShockwaveParticles;
  private ejectaParticles: EjectaParticles;
  private centralLight: THREE.PointLight;
  private ambientLight: THREE.AmbientLight;

  private state: SceneState = {
    isPlaying: false,
    speed: 1,
    currentTime: 0,
    totalDuration: 15000,
  };

  private supernovaType: SupernovaType;
  private onPhaseChange?: (phase: string, progress: number) => void;

  constructor(container: HTMLElement, supernovaType: SupernovaType, onPhaseChange?: (phase: string, progress: number) => void) {
    this.container = container;
    this.supernovaType = supernovaType;
    this.onPhaseChange = onPhaseChange;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0a0a1a);
    this.scene.fog = new THREE.FogExp2(0x0a0a1a, 0.002);

    this.camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      2000
    );
    this.camera.position.set(0, 20, 60);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.minDistance = 15;
    this.controls.maxDistance = 150;

    this.ambientLight = new THREE.AmbientLight(0x404060, 0.3);
    this.scene.add(this.ambientLight);

    this.centralLight = new THREE.PointLight(0x00d4ff, 2, 100);
    this.centralLight.position.set(0, 0, 0);
    this.scene.add(this.centralLight);

    this.starField = new StarField(8000, 300);
    this.scene.add(this.starField.getMesh());

    this.coreParticles = new CoreParticles(
      supernovaType.particleCount.core,
      supernovaType.color.core
    );
    this.scene.add(this.coreParticles.getMesh());

    this.shockwaveParticles = new ShockwaveParticles(
      supernovaType.particleCount.shockwave,
      supernovaType.color.shockwave
    );
    this.scene.add(this.shockwaveParticles.getMesh());

    this.ejectaParticles = new EjectaParticles(
      supernovaType.particleCount.ejecta,
      supernovaType.color.ejecta
    );
    this.scene.add(this.ejectaParticles.getMesh());

    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  };

  private getPhaseAndProgress(time: number): { phase: string; progress: number } {
    const normalizedTime = (time % this.state.totalDuration) / this.state.totalDuration;

    if (normalizedTime < 0.15) {
      return { phase: 'collapse', progress: normalizedTime / 0.15 };
    } else if (normalizedTime < 0.25) {
      return { phase: 'bounce', progress: (normalizedTime - 0.15) / 0.1 };
    } else if (normalizedTime < 0.6) {
      return { phase: 'ejecta', progress: (normalizedTime - 0.25) / 0.35 };
    } else {
      return { phase: 'remnant', progress: (normalizedTime - 0.6) / 0.4 };
    }
  }

  private animate = (timestamp: number): void => {
    if (this.state.isPlaying) {
      this.state.currentTime = (timestamp - this.startTime) * this.state.speed + this.pausedTime;
    }

    const { phase, progress } = this.getPhaseAndProgress(this.state.currentTime);

    if (this.onPhaseChange) {
      this.onPhaseChange(phase, progress);
    }

    this.starField.update(this.state.currentTime);
    this.coreParticles.update(phase, progress);
    this.shockwaveParticles.update(phase, progress);
    this.ejectaParticles.update(phase, progress, this.state.currentTime);

    if (phase === 'bounce') {
      const flashIntensity = Math.sin(progress * Math.PI) * 5 + 1;
      this.centralLight.intensity = flashIntensity;
      this.centralLight.color.setHex(0xffffff);
    } else if (phase === 'ejecta') {
      this.centralLight.intensity = 3 - progress * 2;
      this.centralLight.color.setStyle(this.supernovaType.color.ejecta);
    } else if (phase === 'remnant') {
      this.centralLight.intensity = 1 - progress * 0.7;
      this.centralLight.color.setStyle(this.supernovaType.color.core);
    } else {
      this.centralLight.intensity = 1 + progress;
      this.centralLight.color.setStyle(this.supernovaType.color.core);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    this.animationId = requestAnimationFrame(this.animate);
  };

  start(): void {
    if (!this.state.isPlaying) {
      this.state.isPlaying = true;
      this.startTime = performance.now();
      if (this.animationId === null) {
        this.animate(performance.now());
      }
    }
  }

  pause(): void {
    if (this.state.isPlaying) {
      this.state.isPlaying = false;
      this.pausedTime = this.state.currentTime;
    }
  }

  reset(): void {
    this.state.currentTime = 0;
    this.pausedTime = 0;
    this.startTime = performance.now();
    this.coreParticles.reset();
    this.shockwaveParticles.reset();
    this.ejectaParticles.reset();
  }

  setSpeed(speed: number): void {
    if (this.state.isPlaying) {
      this.pausedTime = this.state.currentTime;
      this.startTime = performance.now();
    }
    this.state.speed = speed;
  }

  setSupernovaType(type: SupernovaType): void {
    this.supernovaType = type;

    this.scene.remove(this.coreParticles.getMesh());
    this.scene.remove(this.shockwaveParticles.getMesh());
    this.scene.remove(this.ejectaParticles.getMesh());

    this.coreParticles.dispose();
    this.shockwaveParticles.dispose();
    this.ejectaParticles.dispose();

    this.coreParticles = new CoreParticles(type.particleCount.core, type.color.core);
    this.shockwaveParticles = new ShockwaveParticles(type.particleCount.shockwave, type.color.shockwave);
    this.ejectaParticles = new EjectaParticles(type.particleCount.ejecta, type.color.ejecta);

    this.scene.add(this.coreParticles.getMesh());
    this.scene.add(this.shockwaveParticles.getMesh());
    this.scene.add(this.ejectaParticles.getMesh());

    this.reset();
  }

  getCurrentTime(): number {
    return this.state.currentTime;
  }

  destroy(): void {
    if (this.animationId !== null) {
      cancelAnimationFrame(this.animationId);
    }
    window.removeEventListener('resize', this.handleResize);
    
    this.starField.dispose();
    this.coreParticles.dispose();
    this.shockwaveParticles.dispose();
    this.ejectaParticles.dispose();
    
    this.renderer.dispose();
    this.controls.dispose();
    
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
