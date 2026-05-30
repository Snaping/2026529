import type { Particle, SimulationParams, Vector3, Obstacle, MouseInteraction } from '@/types/fluid';
import { vec3, kernel, clamp } from '@/utils/math';
import { SpatialHash } from './SpatialHash';

export class SPHSolver {
  private params: SimulationParams;
  private particles: Particle[] = [];
  private spatialHash: SpatialHash;
  private positions: Float32Array;
  private velocities: Float32Array;
  private colors: Float32Array;
  private densities: Float32Array;
  private pressures: Float32Array;

  constructor(params: SimulationParams) {
    this.params = params;
    this.spatialHash = new SpatialHash(params.smoothingRadius, params.particleCount);
    this.positions = new Float32Array(params.particleCount * 3);
    this.velocities = new Float32Array(params.particleCount * 3);
    this.colors = new Float32Array(params.particleCount * 3);
    this.densities = new Float32Array(params.particleCount);
    this.pressures = new Float32Array(params.particleCount);
    this.initializeParticles();
  }

  private initializeParticles(initialVelocity?: Vector3): void {
    const { particleCount, boundarySize } = this.params;
    this.particles = new Array(particleCount);

    const spacing = Math.pow((boundarySize.x * boundarySize.y * boundarySize.z) / particleCount, 1/3) * 0.8;

    let idx = 0;
    for (let x = -boundarySize.x * 0.4; x < boundarySize.x * 0.4 && idx < particleCount; x += spacing) {
      for (let y = -boundarySize.y * 0.2; y < boundarySize.y * 0.3 && idx < particleCount; y += spacing) {
        for (let z = -boundarySize.z * 0.4; z < boundarySize.z * 0.4 && idx < particleCount; z += spacing) {
          const jitterX = (Math.random() - 0.5) * spacing * 0.2;
          const jitterY = (Math.random() - 0.5) * spacing * 0.2;
          const jitterZ = (Math.random() - 0.5) * spacing * 0.2;

          const vel = initialVelocity || vec3.create(
            (Math.random() - 0.5) * 0.5,
            0,
            (Math.random() - 0.5) * 0.5
          );

          this.particles[idx] = {
            id: idx,
            position: { x: x + jitterX, y: y + jitterY, z: z + jitterZ },
            velocity: { x: vel.x, y: vel.y, z: vel.z },
            acceleration: vec3.zero(),
            density: this.params.restDensity,
            pressure: 0,
            color: { x: 0.05, y: 0.55, z: 0.9 },
          };
          idx++;
        }
      }
    }

    while (idx < particleCount) {
      const vel = initialVelocity || vec3.create(
        (Math.random() - 0.5) * 0.5,
        0,
        (Math.random() - 0.5) * 0.5
      );
      this.particles[idx] = {
        id: idx,
        position: {
          x: (Math.random() - 0.5) * boundarySize.x * 0.6,
          y: (Math.random() - 0.3) * boundarySize.y * 0.4,
          z: (Math.random() - 0.5) * boundarySize.z * 0.6,
        },
        velocity: { x: vel.x, y: vel.y, z: vel.z },
        acceleration: vec3.zero(),
        density: this.params.restDensity,
        pressure: 0,
        color: { x: 0.05, y: 0.55, z: 0.9 },
      };
      idx++;
    }

    this.updateBuffers();
  }

  reset(initialVelocity?: Vector3): void {
    this.particles = [];
    this.initializeParticles(initialVelocity);
  }

  private updateBuffers(): void {
    for (let i = 0; i < this.params.particleCount; i++) {
      const p = this.particles[i];
      this.positions[i * 3] = p.position.x;
      this.positions[i * 3 + 1] = p.position.y;
      this.positions[i * 3 + 2] = p.position.z;
      this.velocities[i * 3] = p.velocity.x;
      this.velocities[i * 3 + 1] = p.velocity.y;
      this.velocities[i * 3 + 2] = p.velocity.z;
      this.colors[i * 3] = p.color.x;
      this.colors[i * 3 + 1] = p.color.y;
      this.colors[i * 3 + 2] = p.color.z;
      this.densities[i] = p.density;
      this.pressures[i] = p.pressure;
    }
  }

  private computeDensityPressure(): void {
    const { restDensity, stiffness, smoothingRadius } = this.params;
    const h = smoothingRadius;

    for (let i = 0; i < this.params.particleCount; i++) {
      const pi = this.particles[i];
      let density = 0;

      const neighbors = this.spatialHash.getNeighbors(pi.position, h);
      for (const j of neighbors) {
        const pj = this.particles[j];
        const r = vec3.distance(pi.position, pj.position);
        density += kernel.poly6(r, h);
      }

      pi.density = Math.max(density, restDensity * 0.5);
      pi.pressure = stiffness * (pi.density - restDensity);
    }
  }

  private computeForces(obstacles: Obstacle[], mouseInteraction: MouseInteraction | null): void {
    const { viscosity, smoothingRadius, gravity, surfaceTension } = this.params;
    const h = smoothingRadius;

    for (let i = 0; i < this.params.particleCount; i++) {
      const pi = this.particles[i];
      let pressureForce = vec3.zero();
      let viscosityForce = vec3.zero();
      let surfaceTensionForce = vec3.zero();
      let colorGradient = vec3.zero();
      let colorLaplacian = 0;

      const neighbors = this.spatialHash.getNeighbors(pi.position, h);

      for (const j of neighbors) {
        if (i === j) continue;

        const pj = this.particles[j];
        const r = vec3.distance(pi.position, pj.position);
        
        if (r < 0.0001 || r > h) continue;

        const dir = vec3.normalize(vec3.sub(pj.position, pi.position));
        const pAvg = (pi.pressure + pj.pressure) / (2 * pj.density);
        
        const pressureTerm = -pAvg * kernel.spikyGradient(r, h);
        pressureForce = vec3.add(pressureForce, vec3.mul(dir, pressureTerm));

        const velDiff = vec3.sub(pj.velocity, pi.velocity);
        const viscosityTerm = viscosity * kernel.viscosityLaplacian(r, h) / pj.density;
        viscosityForce = vec3.add(viscosityForce, vec3.mul(velDiff, viscosityTerm));

        const colorTerm = kernel.poly6Gradient(r, h);
        colorGradient = vec3.add(colorGradient, vec3.mul(dir, colorTerm / pj.density));
        colorLaplacian += kernel.viscosityLaplacian(r, h) / pj.density;
      }

      const colorGradientLen = vec3.length(colorGradient);
      if (colorGradientLen > 0.001) {
        const normal = vec3.div(colorGradient, colorGradientLen);
        surfaceTensionForce = vec3.mul(normal, -surfaceTension * colorLaplacian);
      }

      const gravityForce = vec3.create(0, -gravity, 0);
      
      let totalForce = vec3.add(
        vec3.add(pressureForce, viscosityForce),
        vec3.add(gravityForce, surfaceTensionForce)
      );

      if (mouseInteraction && mouseInteraction.active) {
        const dist = vec3.distance(pi.position, mouseInteraction.position);
        if (dist < mouseInteraction.radius) {
          const strength = 1 - dist / mouseInteraction.radius;
          const mouseDir = vec3.normalize(vec3.sub(pi.position, mouseInteraction.position));
          const mouseForce = vec3.mul(mouseDir, mouseInteraction.force * strength);
          totalForce = vec3.add(totalForce, mouseForce);
        }
      }

      pi.acceleration = vec3.div(totalForce, pi.density);
    }
  }

  private integrate(dt: number): void {
    const { damping, boundarySize } = this.params;

    for (let i = 0; i < this.params.particleCount; i++) {
      const p = this.particles[i];
      
      p.velocity = vec3.add(p.velocity, vec3.mul(p.acceleration, dt));
      p.velocity = vec3.mul(p.velocity, damping);
      
      p.position = vec3.add(p.position, vec3.mul(p.velocity, dt));

      const halfX = boundarySize.x / 2;
      const halfY = boundarySize.y / 2;
      const halfZ = boundarySize.z / 2;
      const restitution = 0.3;

      if (p.position.x < -halfX) {
        p.position.x = -halfX;
        p.velocity.x *= -restitution;
      } else if (p.position.x > halfX) {
        p.position.x = halfX;
        p.velocity.x *= -restitution;
      }

      if (p.position.y < -halfY) {
        p.position.y = -halfY;
        p.velocity.y *= -restitution;
        p.velocity.x *= 0.9;
        p.velocity.z *= 0.9;
      } else if (p.position.y > halfY) {
        p.position.y = halfY;
        p.velocity.y *= -restitution;
      }

      if (p.position.z < -halfZ) {
        p.position.z = -halfZ;
        p.velocity.z *= -restitution;
      } else if (p.position.z > halfZ) {
        p.position.z = halfZ;
        p.velocity.z *= -restitution;
      }
    }
  }

  private handleObstacles(obstacles: Obstacle[]): void {
    const restitution = 0.3;

    for (const obstacle of obstacles) {
      for (let i = 0; i < this.params.particleCount; i++) {
        const p = this.particles[i];
        
        if (obstacle.type === 'sphere') {
          const dist = vec3.distance(p.position, obstacle.position);
          const radius = obstacle.size.x / 2;
          
          if (dist < radius) {
            const normal = vec3.normalize(vec3.sub(p.position, obstacle.position));
            const penetration = radius - dist;
            p.position = vec3.add(p.position, vec3.mul(normal, penetration));
            
            const dot = vec3.dot(p.velocity, normal);
            if (dot < 0) {
              p.velocity = vec3.sub(p.velocity, vec3.mul(normal, dot * (1 + restitution)));
            }
          }
        } else if (obstacle.type === 'box') {
          const halfSize = vec3.mul(obstacle.size, 0.5);
          const min = vec3.sub(obstacle.position, halfSize);
          const max = vec3.add(obstacle.position, halfSize);

          if (
            p.position.x > min.x && p.position.x < max.x &&
            p.position.y > min.y && p.position.y < max.y &&
            p.position.z > min.z && p.position.z < max.z
          ) {
            const distToMin = vec3.sub(p.position, min);
            const distToMax = vec3.sub(max, p.position);
            
            const minDist = Math.min(
              distToMin.x, distToMin.y, distToMin.z,
              distToMax.x, distToMax.y, distToMax.z
            );

            let normal = vec3.zero();
            if (minDist === distToMin.x) normal = vec3.create(-1, 0, 0);
            else if (minDist === distToMax.x) normal = vec3.create(1, 0, 0);
            else if (minDist === distToMin.y) normal = vec3.create(0, -1, 0);
            else if (minDist === distToMax.y) normal = vec3.create(0, 1, 0);
            else if (minDist === distToMin.z) normal = vec3.create(0, 0, -1);
            else normal = vec3.create(0, 0, 1);

            p.position = vec3.add(p.position, vec3.mul(normal, minDist + 0.01));
            
            const dot = vec3.dot(p.velocity, normal);
            if (dot < 0) {
              p.velocity = vec3.sub(p.velocity, vec3.mul(normal, dot * (1 + restitution)));
            }
          }
        }
      }
    }
  }

  step(obstacles: Obstacle[], mouseInteraction: MouseInteraction | null): void {
    this.spatialHash.build(this.positions);
    this.computeDensityPressure();
    this.computeForces(obstacles, mouseInteraction);
    this.integrate(this.params.timeStep);
    this.handleObstacles(obstacles);
    this.updateBuffers();
  }

  getPositions(): Float32Array {
    return this.positions;
  }

  getVelocities(): Float32Array {
    return this.velocities;
  }

  getColors(): Float32Array {
    return this.colors;
  }

  getDensities(): Float32Array {
    return this.densities;
  }

  getPressures(): Float32Array {
    return this.pressures;
  }

  getParticles(): Particle[] {
    return this.particles;
  }

  getParams(): SimulationParams {
    return this.params;
  }

  setParams(params: Partial<SimulationParams>): void {
    this.params = { ...this.params, ...params };
    if (params.particleCount && params.particleCount !== this.params.particleCount) {
      this.spatialHash = new SpatialHash(this.params.smoothingRadius, this.params.particleCount);
      this.positions = new Float32Array(this.params.particleCount * 3);
      this.velocities = new Float32Array(this.params.particleCount * 3);
      this.colors = new Float32Array(this.params.particleCount * 3);
      this.densities = new Float32Array(this.params.particleCount);
      this.pressures = new Float32Array(this.params.particleCount);
      this.initializeParticles();
    }
  }

  setParticleColorsByVelocity(): void {
    let maxVel = 0;
    for (let i = 0; i < this.params.particleCount; i++) {
      const speed = Math.sqrt(
        this.velocities[i * 3] ** 2 +
        this.velocities[i * 3 + 1] ** 2 +
        this.velocities[i * 3 + 2] ** 2
      );
      maxVel = Math.max(maxVel, speed);
    }

    for (let i = 0; i < this.params.particleCount; i++) {
      const speed = Math.sqrt(
        this.velocities[i * 3] ** 2 +
        this.velocities[i * 3 + 1] ** 2 +
        this.velocities[i * 3 + 2] ** 2
      );
      
      const t = maxVel > 0 ? clamp(speed / maxVel, 0, 1) : 0;
      
      let r: number, g: number, b: number;
      if (t < 0.25) {
        r = 0; g = 4 * t; b = 1;
      } else if (t < 0.5) {
        r = 0; g = 1; b = 1 - 4 * (t - 0.25);
      } else if (t < 0.75) {
        r = 4 * (t - 0.5); g = 1; b = 0;
      } else {
        r = 1; g = 1 - 4 * (t - 0.75); b = 0;
      }

      this.colors[i * 3] = r;
      this.colors[i * 3 + 1] = g;
      this.colors[i * 3 + 2] = b;
    }
  }

  setParticleColorsByPressure(): void {
    let maxP = -Infinity;
    let minP = Infinity;
    for (let i = 0; i < this.params.particleCount; i++) {
      maxP = Math.max(maxP, this.pressures[i]);
      minP = Math.min(minP, this.pressures[i]);
    }

    const range = maxP - minP;
    for (let i = 0; i < this.params.particleCount; i++) {
      const t = range > 0 ? clamp((this.pressures[i] - minP) / range, 0, 1) : 0.5;
      
      let r: number, g: number, b: number;
      if (t < 0.25) {
        r = 0; g = 4 * t; b = 1;
      } else if (t < 0.5) {
        r = 0; g = 1; b = 1 - 4 * (t - 0.25);
      } else if (t < 0.75) {
        r = 4 * (t - 0.5); g = 1; b = 0;
      } else {
        r = 1; g = 1 - 4 * (t - 0.75); b = 0;
      }

      this.colors[i * 3] = r;
      this.colors[i * 3 + 1] = g;
      this.colors[i * 3 + 2] = b;
    }
  }
}
