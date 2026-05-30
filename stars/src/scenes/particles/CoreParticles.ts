import * as THREE from 'three';

export class CoreParticles {
  private mesh: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private material: THREE.PointsMaterial;
  private initialPositions: Float32Array;
  private baseRadius: number = 10;
  private particleCount: number;

  constructor(count: number = 5000, color: string = '#00d4ff') {
    this.particleCount = count;
    this.geometry = new THREE.BufferGeometry();
    
    const positions = new Float32Array(count * 3);
    this.initialPositions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const coreColor = new THREE.Color(color);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = this.baseRadius * Math.pow(Math.random(), 0.33);

      const x = r * Math.sin(phi) * Math.cos(theta);
      const y = r * Math.sin(phi) * Math.sin(theta);
      const z = r * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      this.initialPositions[i * 3] = x;
      this.initialPositions[i * 3 + 1] = y;
      this.initialPositions[i * 3 + 2] = z;

      const brightness = 0.6 + Math.random() * 0.4;
      colors[i * 3] = coreColor.r * brightness;
      colors[i * 3 + 1] = coreColor.g * brightness;
      colors[i * 3 + 2] = coreColor.b * brightness;

      sizes[i] = 0.3 + Math.random() * 0.5;
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    this.geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    this.material = new THREE.PointsMaterial({
      size: 0.5,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      sizeAttenuation: true,
      blending: THREE.AdditiveBlending,
    });

    this.mesh = new THREE.Points(this.geometry, this.material);
  }

  getMesh(): THREE.Points {
    return this.mesh;
  }

  update(phase: string, progress: number): void {
    const positions = this.geometry.attributes.position.array as Float32Array;

    if (phase === 'collapse') {
      const collapseFactor = 1 - progress * 0.7;
      
      for (let i = 0; i < this.particleCount; i++) {
        positions[i * 3] = this.initialPositions[i * 3] * collapseFactor;
        positions[i * 3 + 1] = this.initialPositions[i * 3 + 1] * collapseFactor;
        positions[i * 3 + 2] = this.initialPositions[i * 3 + 2] * collapseFactor;
      }
      
      this.material.opacity = 0.8 + progress * 0.2;
      this.material.size = 0.5 + progress * 0.3;
    } else if (phase === 'bounce') {
      const bounceFactor = 0.3 + progress * 0.7;
      
      for (let i = 0; i < this.particleCount; i++) {
        positions[i * 3] = this.initialPositions[i * 3] * bounceFactor * 0.5;
        positions[i * 3 + 1] = this.initialPositions[i * 3 + 1] * bounceFactor * 0.5;
        positions[i * 3 + 2] = this.initialPositions[i * 3 + 2] * bounceFactor * 0.5;
      }
      
      this.material.opacity = 1;
      this.material.size = 1 + Math.sin(progress * Math.PI * 10) * 0.5;
    } else if (phase === 'ejecta' || phase === 'remnant') {
      const pulse = Math.sin(Date.now() * 0.005) * 0.1 + 0.9;
      
      for (let i = 0; i < this.particleCount; i++) {
        positions[i * 3] = this.initialPositions[i * 3] * 0.3 * pulse;
        positions[i * 3 + 1] = this.initialPositions[i * 3 + 1] * 0.3 * pulse;
        positions[i * 3 + 2] = this.initialPositions[i * 3 + 2] * 0.3 * pulse;
      }
      
      this.material.opacity = 0.6 + Math.sin(Date.now() * 0.003) * 0.2;
      this.material.size = 0.8;
    }

    this.geometry.attributes.position.needsUpdate = true;
  }

  reset(): void {
    const positions = this.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < this.particleCount; i++) {
      positions[i * 3] = this.initialPositions[i * 3];
      positions[i * 3 + 1] = this.initialPositions[i * 3 + 1];
      positions[i * 3 + 2] = this.initialPositions[i * 2 + 2];
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.material.opacity = 1;
    this.material.size = 0.5;
  }

  dispose(): void {
    this.geometry.dispose();
    this.material.dispose();
  }
}
