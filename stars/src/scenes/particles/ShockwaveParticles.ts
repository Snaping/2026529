import * as THREE from 'three';

export class ShockwaveParticles {
  private mesh: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private material: THREE.PointsMaterial;
  private particleCount: number;
  private baseRadii: Float32Array;
  private baseAngles: Float32Array;
  private noiseSeeds: Float32Array;
  private speedVariations: Float32Array;

  constructor(count: number = 3000, color: string = '#ff6b35') {
    this.particleCount = count;
    this.geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    this.baseRadii = new Float32Array(count);
    this.baseAngles = new Float32Array(count * 2);
    this.noiseSeeds = new Float32Array(count);
    this.speedVariations = new Float32Array(count);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const shockwaveColor = new THREE.Color(color);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const baseRadius = 5 + Math.random() * 2;

      const x = baseRadius * Math.sin(phi) * Math.cos(theta);
      const y = baseRadius * Math.sin(phi) * Math.sin(theta);
      const z = baseRadius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      this.baseRadii[i] = baseRadius;
      this.baseAngles[i * 2] = theta;
      this.baseAngles[i * 2 + 1] = phi;
      this.noiseSeeds[i] = Math.random() * 1000;
      this.speedVariations[i] = 0.7 + Math.random() * 0.6;

      const brightness = 0.5 + Math.random() * 0.5;
      const hueVariation = Math.random();
      if (hueVariation < 0.5) {
        colors[i * 3] = shockwaveColor.r * brightness;
        colors[i * 3 + 1] = shockwaveColor.g * brightness;
        colors[i * 3 + 2] = shockwaveColor.b * brightness;
      } else if (hueVariation < 0.75) {
        colors[i * 3] = 1 * brightness;
        colors[i * 3 + 1] = 0.8 * brightness;
        colors[i * 3 + 2] = 0.3 * brightness;
      } else {
        colors[i * 3] = 1 * brightness;
        colors[i * 3 + 1] = 1 * brightness;
        colors[i * 3 + 2] = 0.8 * brightness;
      }

      sizes[i] = 0.3 + Math.random() * 0.5;
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    this.material = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Points(this.geometry, this.material);
  }

  private noise(seed: number, t: number): number {
    const x = seed + t * 2;
    return (Math.sin(x) * 0.5 + Math.sin(x * 2.3 + 1.5) * 0.3 + Math.sin(x * 3.7 + 0.8) * 0.2);
  }

  getMesh(): THREE.Points {
    return this.mesh;
  }

  update(phase: string, progress: number): void {
    const positions = this.geometry.attributes.position.array as Float32Array;

    if (phase === 'collapse') {
      this.material.opacity = 0;
    } else if (phase === 'bounce') {
      const baseExpansion = 5 + progress * 20;
      const opacity = Math.sin(progress * Math.PI);

      for (let i = 0; i < this.particleCount; i++) {
        const theta = this.baseAngles[i * 2];
        const phi = this.baseAngles[i * 2 + 1];
        
        const noiseAmplitude = 3 + progress * 3;
        const noiseValue = this.noise(this.noiseSeeds[i], progress * 3) * noiseAmplitude;
        const r = (baseExpansion + noiseValue) * this.speedVariations[i];

        const thetaOffset = this.noise(this.noiseSeeds[i] + 100, progress * 2) * 0.2;
        const phiOffset = this.noise(this.noiseSeeds[i] + 200, progress * 2) * 0.15;

        positions[i * 3] = r * Math.sin(phi + phiOffset) * Math.cos(theta + thetaOffset);
        positions[i * 3 + 1] = r * Math.sin(phi + phiOffset) * Math.sin(theta + thetaOffset);
        positions[i * 3 + 2] = r * Math.cos(phi + phiOffset);
      }

      this.material.opacity = opacity;
      this.material.size = 0.8 + progress * 0.5;
    } else if (phase === 'ejecta') {
      const baseExpansion = 25 + progress * 30;
      const opacity = 1 - progress * 0.5;

      for (let i = 0; i < this.particleCount; i++) {
        const theta = this.baseAngles[i * 2];
        const phi = this.baseAngles[i * 2 + 1];
        
        const noiseAmplitude = 6 + progress * 8;
        const noiseValue = this.noise(this.noiseSeeds[i], progress * 2 + 1) * noiseAmplitude;
        const r = (baseExpansion + noiseValue) * this.speedVariations[i];

        const thetaOffset = this.noise(this.noiseSeeds[i] + 100, progress * 1.5 + 0.5) * 0.35;
        const phiOffset = this.noise(this.noiseSeeds[i] + 200, progress * 1.5 + 0.5) * 0.25;

        positions[i * 3] = r * Math.sin(phi + phiOffset) * Math.cos(theta + thetaOffset);
        positions[i * 3 + 1] = r * Math.sin(phi + phiOffset) * Math.sin(theta + thetaOffset);
        positions[i * 3 + 2] = r * Math.cos(phi + phiOffset);
      }

      this.material.opacity = Math.max(0, opacity);
      this.material.size = 1.3;
    } else if (phase === 'remnant') {
      const baseExpansion = 55 + progress * 20;

      for (let i = 0; i < this.particleCount; i++) {
        const theta = this.baseAngles[i * 2];
        const phi = this.baseAngles[i * 2 + 1];
        
        const noiseAmplitude = 14 + progress * 10;
        const noiseValue = this.noise(this.noiseSeeds[i], progress * 1.5 + 2) * noiseAmplitude;
        const r = (baseExpansion + noiseValue) * this.speedVariations[i];

        const thetaOffset = this.noise(this.noiseSeeds[i] + 100, progress + 1) * 0.5;
        const phiOffset = this.noise(this.noiseSeeds[i] + 200, progress + 1) * 0.35;

        positions[i * 3] = r * Math.sin(phi + phiOffset) * Math.cos(theta + thetaOffset);
        positions[i * 3 + 1] = r * Math.sin(phi + phiOffset) * Math.sin(theta + thetaOffset);
        positions[i * 3 + 2] = r * Math.cos(phi + phiOffset);
      }

      this.material.opacity = Math.max(0, 0.5 - progress * 0.5);
      this.material.size = 1.5;
    }

    this.geometry.attributes.position.needsUpdate = true;
  }

  reset(): void {
    const positions = this.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < this.particleCount; i++) {
      const theta = this.baseAngles[i * 2];
      const phi = this.baseAngles[i * 2 + 1];
      const r = this.baseRadii[i];
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.material.opacity = 0;
    this.material.size = 0.5;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
