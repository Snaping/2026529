import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createCloudMaterial, createNucleusSprite, createAxisHelper, updateMaterialUniforms } from './shaderMaterials.js';

export class SceneManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.particleSystem = null;
    this.cloudMaterial = null;
    this.nucleus = null;
    this.axisHelper = null;
    this.autoRotate = true;

    this._initRenderer();
    this._initCamera();
    this._initControls();
    this._initLights();
    this._initBackground();
    this._addNucleus();
    this._addAxisHelper();

    this._onResize = this._onResize.bind(this);
    window.addEventListener('resize', this._onResize);
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true,
    });
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(0x000000, 1);
  }

  _initCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(55, aspect, 0.1, 1000);
    this.camera.position.set(0, 0, 20);
    this.camera.lookAt(0, 0, 0);
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.rotateSpeed = 0.8;
    this.controls.zoomSpeed = 1.2;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 80;
    this.controls.autoRotate = this.autoRotate;
    this.controls.autoRotateSpeed = 0.5;
  }

  _initLights() {
    const ambient = new THREE.AmbientLight(0x404060, 0.5);
    this.scene.add(ambient);
  }

  _initBackground() {
    const starCount = 1500;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const idx = i * 3;
      const radius = 80 + Math.random() * 120;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      starPositions[idx] = radius * Math.sin(phi) * Math.cos(theta);
      starPositions[idx + 1] = radius * Math.sin(phi) * Math.sin(theta);
      starPositions[idx + 2] = radius * Math.cos(phi);
    }
    const starGeometry = new THREE.BufferGeometry();
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    const starMaterial = new THREE.PointsMaterial({
      color: 0x667799,
      size: 0.15,
      transparent: true,
      opacity: 0.6,
      sizeAttenuation: true,
    });
    this.scene.add(new THREE.Points(starGeometry, starMaterial));
  }

  _addNucleus() {
    this.nucleus = createNucleusSprite();
    this.scene.add(this.nucleus);
  }

  _addAxisHelper() {
    this.axisHelper = createAxisHelper(8);
    this.scene.add(this.axisHelper);
  }

  updateCloud(cloudData, options = {}) {
    const { pointSize = 2.0, showSign = true } = options;

    if (this.particleSystem) {
      this.scene.remove(this.particleSystem);
      this.particleSystem.geometry.dispose();
      if (this.cloudMaterial) this.cloudMaterial.dispose();
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(cloudData.positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(cloudData.colors, 3));
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(cloudData.alphas, 1));

    if (!showSign) {
      const uniformColors = new Float32Array(cloudData.colors.length);
      for (let i = 0; i < cloudData.count; i++) {
        const idx = i * 3;
        const d = cloudData.alphas[i];
        uniformColors[idx] = 0.35 + 0.65 * d;
        uniformColors[idx + 1] = 0.55 + 0.45 * d;
        uniformColors[idx + 2] = 1.0;
      }
      geometry.setAttribute('aColor', new THREE.BufferAttribute(uniformColors, 3));
    }

    this.cloudMaterial = createCloudMaterial({
      pointSize,
      pixelRatio: window.devicePixelRatio,
    });

    this.particleSystem = new THREE.Points(geometry, this.cloudMaterial);
    this.scene.add(this.particleSystem);
  }

  updatePointSize(size) {
    updateMaterialUniforms(this.cloudMaterial, { pointSize: size });
  }

  setAutoRotate(enabled) {
    this.autoRotate = enabled;
    this.controls.autoRotate = enabled;
  }

  adjustCameraForOrbital(n) {
    const distance = 5 + n * n * 4;
    const targetPos = new THREE.Vector3(0, 0, distance);
    this._animateCamera(targetPos);
  }

  _animateCamera(targetPos) {
    const startPos = this.camera.position.clone();
    const startTime = performance.now();
    const duration = 800;

    const animate = (time) => {
      const elapsed = time - startTime;
      const t = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);

      this.camera.position.lerpVectors(startPos, targetPos, eased);
      this.controls.update();

      if (t < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }

  render() {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    updateMaterialUniforms(this.cloudMaterial, { pixelRatio: window.devicePixelRatio });
  }

  dispose() {
    window.removeEventListener('resize', this._onResize);
    this.controls.dispose();
    this.renderer.dispose();
    if (this.particleSystem) {
      this.particleSystem.geometry.dispose();
      this.cloudMaterial.dispose();
    }
  }
}
