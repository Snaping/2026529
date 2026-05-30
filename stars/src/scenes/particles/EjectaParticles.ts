import * as THREE from 'three';

export class EjectaParticles {
  private mesh: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private material: THREE.PointsMaterial;
  private particleCount: number;
  private initialPositions: Float32Array;
  private particleOffsets: Float32Array;
  private particleSpeeds: Float32Array;
  private turbulenceSeeds: Float32Array;
  private baseDirections: Float32Array;

  constructor(count: number = 15000, color: string = '#ffaa00') {
    this.particleCount = count;
    this.geometry = new THREE.BufferGeometry();

    const positions = new Float32Array(count * 3);
    this.initialPositions = new Float32Array(count * 3);
    this.particleOffsets = new Float32Array(count);
    this.particleSpeeds = new Float32Array(count);
    this.turbulenceSeeds = new Float32Array(count * 3);
    this.baseDirections = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const ejectaColor = new THREE.Color(color);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 8 + Math.random() * 5;

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      this.initialPositions[i * 3] = x;
      this.initialPositions[i * 3 + 1] = y;
      this.initialPositions[i * 3 + 2] = z;

      const dirX = x / r;
      const dirY = y / r;
      const dirZ = z / r;

      const angleOffset = (Math.random() - 0.5) * 0.5;
      const perpX = -dirY;
      const perpY = dirX;
      const perpLen = Math.sqrt(perpX * perpX + perpY * perpY) || 1;
      
      this.baseDirections[i * 3] = dirX + (perpX / perpLen) * angleOffset * Math.random();
      this.baseDirections[i * 3 + 1] = dirY + (perpY / perpLen) * angleOffset * Math.random();
      this.baseDirections[i * 3 + 2] = dirZ + (Math.random() - 0.5) * 0.3;

      const dirLen = Math.sqrt(
        this.baseDirections[i * 3] ** 2 +
        this.baseDirections[i * 3 + 1] ** 2 +
        this.baseDirections[i * 3 + 2] ** 2
      );
      this.baseDirections[i * 3] /= dirLen;
      this.baseDirections[i * 3 + 1] /= dirLen;
      this.baseDirections[i * 3 + 2] /= dirLen;

      this.particleOffsets[i] = Math.random() * 0.4;
      this.particleSpeeds[i] = 0.5 + Math.random() * 1.5;

      this.turbulenceSeeds[i * 3] = Math.random() * 100;
      this.turbulenceSeeds[i * 3 + 1] = Math.random() * 100;
      this.turbulenceSeeds[i * 3 + 2] = Math.random() * 100;

      const colorVariation = 0.6 + Math.random() * 0.4;
      const temperature = Math.random();
      if (temperature < 0.3) {
        colors[i * 3] = 1 * colorVariation;
        colors[i * 3 + 1] = 0.9 * colorVariation;
        colors[i * 3 + 2] = 0.7 * colorVariation;
      } else if (temperature < 0.6) {
        colors[i * 3] = ejectaColor.r * colorVariation;
        colors[i * 3 + 1] = ejectaColor.g * colorVariation;
        colors[i * 3 + 2] = ejectaColor.b * colorVariation;
      } else {
        colors[i * 3] = 1 * colorVariation;
        colors[i * 3 + 1] = 0.4 * colorVariation;
        colors[i * 3 + 2] = 0.1 * colorVariation;
      }

      sizes[i] = 0.15 + Math.random() * 0.5;
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    this.material = new THREE.PointsMaterial({
      size: 0.4,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Points(this.geometry, this.material);
  }

  private noise(seed: number, time: number): number {
    const x = seed + time * 0.5;
    return Math.sin(x) * Math.cos(x * 1.3) * Math.sin(x * 0.7);
  }

  getMesh(): THREE.Points {
    return this.mesh;
  }

  update(phase: string, progress: number, time: number): void {
    const positions = this.geometry.attributes.position.array as Float32Array;

    if (phase === 'collapse') {
      const collapseFactor = 1 - progress * 0.5;
      for (let i = 0; i < this.particleCount; i++) {
        positions[i * 3] = this.initialPositions[i * 3] * collapseFactor;
        positions[i * 3 + 1] = this.initialPositions[i * 3 + 1] * collapseFactor;
        positions[i * 3 + 2] = this.initialPositions[i * 3 + 2] * collapseFactor;
      }
      this.material.opacity = 0.3 + progress * 0.2;
    } else if (phase === 'bounce') {
      for (let i = 0; i < this.particleCount; i++) {
        positions[i * 3] = this.initialPositions[i * 3] * 0.5;
        positions[i * 3 + 1] = this.initialPositions[i * 3 + 1] * 0.5;
        positions[i * 3 + 2] = this.initialPositions[i * 3 + 2] * 0.5;
      }
      this.material.opacity = 0.5 + progress * 0.3;
      this.material.size = 0.4 + progress * 0.3;
    } else if (phase === 'ejecta') {
      for (let i = 0; i < this.particleCount; i++) {
        const effectiveProgress = Math.max(0, (progress - this.particleOffsets[i]) / (1 - this.particleOffsets[i]));
        if (effectiveProgress <= 0) {
          positions[i * 3] = this.initialPositions[i * 3] * 0.5;
          positions[i * 3 + 1] = this.initialPositions[i * 3 + 1] * 0.5;
          positions[i * 3 + 2] = this.initialPositions[i * 3 + 2] * 0.5;
        } else {
          const expansion = Math.pow(effectiveProgress, 0.7) * 60 * this.particleSpeeds[i];
          
          const turbulence = 3;
          const turbX = this.noise(this.turbulenceSeeds[i * 3], effectiveProgress * 5) * turbulence;
          const turbY = this.noise(this.turbulenceSeeds[i * 3 + 1], effectiveProgress * 5) * turbulence;
          const turbZ = this.noise(this.turbulenceSeeds[i * 3 + 2], effectiveProgress * 5) * turbulence;

          const baseX = this.initialPositions[i * 3] * 0.5;
          const baseY = this.initialPositions[i * 3 + 1] * 0.5;
          const baseZ = this.initialPositions[i * 3 + 2] * 0.5;

          positions[i * 3] = baseX + this.baseDirections[i * 3] * expansion + turbX;
          positions[i * 3 + 1] = baseY + this.baseDirections[i * 3 + 1] * expansion + turbY;
          positions[i * 3 + 2] = baseZ + this.baseDirections[i * 3 + 2] * expansion + turbZ;
        }
      }

      this.material.opacity = 0.8 - progress * 0.2;
      this.material.size = 0.7;
    } else if (phase === 'remnant') {
      for (let i = 0; i < this.particleCount; i++) {
        const effectiveProgress = Math.max(0, (progress - this.particleOffsets[i] * 0.5) / (1 - this.particleOffsets[i] * 0.5));
        const expansion = (60 + effectiveProgress * 25) * this.particleSpeeds[i];
        
        const turbulence = 5 + progress * 5;
        const turbX = this.noise(this.turbulenceSeeds[i * 3], time * 0.001 + i * 0.01) * turbulence;
        const turbY = this.noise(this.turbulenceSeeds[i * 3 + 1], time * 0.001 + i * 0.01) * turbulence;
        const turbZ = this.noise(this.turbulenceSeeds[i * 3 + 2], time * 0.001 + i * 0.01) * turbulence;

        const baseX = this.initialPositions[i * 3] * 0.5;
        const baseY = this.initialPositions[i * 3 + 1] * 0.5;
        const baseZ = this.initialPositions[i * 3 + 2] * 0.5;

        positions[i * 3] = baseX + this.baseDirections[i * 3] * expansion + turbX;
        positions[i * 3 + 1] = baseY + this.baseDirections[i * 3 + 1] * expansion + turbY;
        positions[i * 3 + 2] = baseZ + this.baseDirections[i * 3 + 2] * expansion + turbZ;
      }

      this.material.opacity = Math.max(0.1, 0.6 - progress * 0.4);
      this.material.size = 0.6;
    }

    this.geometry.attributes.position.needsUpdate = true;
  }

  reset(): void {
    const positions = this.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < this.particleCount; i++) {
      positions[i * 3] = this.initialPositions[i * 3];
      positions[i * 3 + 1] = this.initialPositions[i * 3 + 1];
      positions[i * 3 + 2] = this.initialPositions[i * 3 + 2];
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.material.opacity = 0;
    this.material.size = 0.4;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
