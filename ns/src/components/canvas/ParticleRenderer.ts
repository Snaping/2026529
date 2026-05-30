import type { Particle, MagnetConfig } from '@/types/magnetic';
import { initParticles, updateParticles } from '@/physics/ParticlePhysics';
import { COLORS, rgba } from '@/utils/colors';

export class ParticleRenderer {
  private particles: Particle[] = [];
  private particleCount: number = 0;
  private cachedMagnetKey: string = '';

  init(
    count: number,
    canvasWidth: number,
    canvasHeight: number,
    magnet: MagnetConfig
  ): void {
    if (count !== this.particleCount || this.magnetKeyChanged(magnet)) {
      const centerX = canvasWidth / 2;
      const centerY = canvasHeight / 2;
      
      const positionedMagnet = {
        ...magnet,
        position: { x: centerX, y: centerY }
      };
      
      this.particles = initParticles(count, canvasWidth, canvasHeight, positionedMagnet);
      this.particleCount = count;
      this.cachedMagnetKey = this.getMagnetKey(positionedMagnet);
    }
  }

  update(
    magnet: MagnetConfig,
    canvasWidth: number,
    canvasHeight: number,
    speedMultiplier: number,
    dt: number
  ): void {
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    
    const positionedMagnet = {
      ...magnet,
      position: { x: centerX, y: centerY }
    };

    this.particles = updateParticles(
      this.particles,
      positionedMagnet,
      canvasWidth,
      canvasHeight,
      speedMultiplier,
      dt
    );
  }

  draw(
    ctx: CanvasRenderingContext2D,
    opacity: number,
    time: number
  ): void {
    ctx.save();

    for (const particle of this.particles) {
      const lifeRatio = particle.age / particle.maxAge;
      const fadeIn = Math.min(1, lifeRatio * 5);
      const fadeOut = Math.min(1, (1 - lifeRatio) * 5);
      const alpha = opacity * fadeIn * fadeOut;

      if (alpha <= 0) continue;

      ctx.save();
      ctx.translate(particle.x, particle.y);
      ctx.rotate(particle.angle);

      const size = particle.size;
      const length = size * (3 + Math.sin(time * 2 + particle.id) * 0.5);
      const width = size * 0.6;

      const gradient = ctx.createLinearGradient(-length / 2, 0, length / 2, 0);
      gradient.addColorStop(0, rgba(COLORS.particle, alpha * 0.3));
      gradient.addColorStop(0.5, rgba(COLORS.particle, alpha));
      gradient.addColorStop(1, rgba(COLORS.particle, alpha * 0.3));

      ctx.fillStyle = gradient;
      ctx.shadowColor = COLORS.particleGlow;
      ctx.shadowBlur = 3;

      ctx.beginPath();
      ctx.ellipse(0, 0, length / 2, width / 2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  adjustCount(
    newCount: number,
    canvasWidth: number,
    canvasHeight: number,
    magnet: MagnetConfig
  ): void {
    const centerX = canvasWidth / 2;
    const centerY = canvasHeight / 2;
    
    const positionedMagnet = {
      ...magnet,
      position: { x: centerX, y: centerY }
    };

    if (newCount > this.particles.length) {
      for (let i = this.particles.length; i < newCount; i++) {
        this.particles.push(
          this.createParticle(i, canvasWidth, canvasHeight, positionedMagnet)
        );
      }
    } else if (newCount < this.particles.length) {
      this.particles = this.particles.slice(0, newCount);
    }
    
    this.particleCount = newCount;
  }

  private createParticle(
    id: number,
    canvasWidth: number,
    canvasHeight: number,
    magnet: MagnetConfig
  ): Particle {
    let x: number, y: number;
    let attempts = 0;
    
    do {
      x = Math.random() * canvasWidth;
      y = Math.random() * canvasHeight;
      attempts++;
      
      const dx = x - magnet.position.x;
      const dy = y - magnet.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist > 80) break;
    } while (attempts < 50);

    return {
      id,
      x,
      y,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      angle: Math.random() * Math.PI * 2,
      size: 1 + Math.random() * 2,
      age: 0,
      maxAge: 400 + Math.random() * 400
    };
  }

  private getMagnetKey(magnet: MagnetConfig): string {
    return `${magnet.type}-${magnet.rotation}-${magnet.strength}`;
  }

  private magnetKeyChanged(magnet: MagnetConfig): boolean {
    const centerX = 400;
    const centerY = 300;
    const testMagnet = {
      ...magnet,
      position: { x: centerX, y: centerY }
    };
    return this.getMagnetKey(testMagnet) !== this.cachedMagnetKey;
  }

  getParticles(): Particle[] {
    return this.particles;
  }
}
