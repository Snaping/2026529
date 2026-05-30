import type { StarParticle } from '../../types/astronomy';

export class StarField {
  private stars: StarParticle[] = [];
  private width: number = 0;
  private height: number = 0;
  private mouseX: number = 0;
  private mouseY: number = 0;
  private interactive: boolean = false;

  constructor(count: number = 200, width: number, height: number, interactive: boolean = false) {
    this.width = width;
    this.height = height;
    this.interactive = interactive;
    this.generateStars(count);
  }

  private generateStars(count: number): void {
    this.stars = [];
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: Math.random() * 2 + 0.5,
        brightness: Math.random() * 0.7 + 0.3,
        twinkleSpeed: Math.random() * 2 + 1,
        twinklePhase: Math.random() * Math.PI * 2
      });
    }
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    this.generateStars(this.stars.length);
  }

  public setMousePosition(x: number, y: number): void {
    this.mouseX = x;
    this.mouseY = y;
  }

  public update(deltaTime: number): void {
    for (const star of this.stars) {
      star.twinklePhase += deltaTime * star.twinkleSpeed;
      
      if (this.interactive) {
        const dx = star.x - this.mouseX;
        const dy = star.y - this.mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const influenceRadius = 150;
        
        if (dist < influenceRadius) {
          const force = (influenceRadius - dist) / influenceRadius;
          star.x += (dx / dist) * force * 2;
          star.y += (dy / dist) * force * 2;
        } else {
          star.x += (star.x - this.width / 2) * 0.001;
          star.y += (star.y - this.height / 2) * 0.001;
        }
        
        if (star.x < 0) star.x = this.width;
        if (star.x > this.width) star.x = 0;
        if (star.y < 0) star.y = this.height;
        if (star.y > this.height) star.y = 0;
      }
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    for (const star of this.stars) {
      const brightness = star.brightness * (0.5 + 0.5 * Math.sin(star.twinklePhase));
      
      const gradient = ctx.createRadialGradient(star.x, star.y, 0, star.x, star.y, star.size * 3);
      gradient.addColorStop(0, `rgba(232, 236, 255, ${brightness})`);
      gradient.addColorStop(0.3, `rgba(232, 236, 255, ${brightness * 0.5})`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size * 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = `rgba(232, 236, 255, ${brightness})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      ctx.fill();
    }
    
    if (this.interactive) {
      this.renderMouseHalo(ctx);
    }
  }

  private renderMouseHalo(ctx: CanvasRenderingContext2D): void {
    const gradient = ctx.createRadialGradient(this.mouseX, this.mouseY, 0, this.mouseX, this.mouseY, 80);
    gradient.addColorStop(0, 'rgba(0, 212, 255, 0.15)');
    gradient.addColorStop(0.5, 'rgba(0, 212, 255, 0.05)');
    gradient.addColorStop(1, 'transparent');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(this.mouseX, this.mouseY, 80, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(0, 212, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(this.mouseX, this.mouseY, 60, 0, Math.PI * 2);
    ctx.stroke();
  }
}

export class Meteor {
  private x: number = 0;
  private y: number = 0;
  private vx: number = 0;
  private vy: number = 0;
  private length: number = 0;
  private alpha: number = 0;
  private trail: Array<{ x: number; y: number; alpha: number }> = [];
  private active: boolean = false;
  private width: number = 0;
  private height: number = 0;

  constructor(width: number, height: number) {
    this.width = width;
    this.height = height;
    this.reset();
  }

  public reset(): void {
    this.x = Math.random() * this.width * 0.5 - 100;
    this.y = Math.random() * this.height * 0.5 - 100;
    
    const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.5;
    const speed = 8 + Math.random() * 6;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    
    this.length = 40 + Math.random() * 60;
    this.alpha = 0;
    this.trail = [];
    this.active = true;
  }

  public update(): void {
    if (!this.active) return;
    
    this.trail.unshift({ x: this.x, y: this.y, alpha: this.alpha });
    if (this.trail.length > this.length) {
      this.trail.pop();
    }
    
    for (let i = 0; i < this.trail.length; i++) {
      this.trail[i].alpha = (1 - i / this.length) * this.alpha;
    }
    
    this.x += this.vx;
    this.y += this.vy;
    
    if (this.alpha < 1 && this.trail.length < 10) {
      this.alpha += 0.05;
    }
    
    if (this.x > this.width + 100 || this.y > this.height + 100) {
      this.active = false;
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    if (!this.active || this.trail.length < 2) return;
    
    ctx.save();
    
    for (let i = 1; i < this.trail.length; i++) {
      const prev = this.trail[i - 1];
      const curr = this.trail[i];
      
      ctx.strokeStyle = `rgba(232, 236, 255, ${curr.alpha * 0.8})`;
      ctx.lineWidth = (1 - i / this.length) * 2 + 0.5;
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(curr.x, curr.y);
      ctx.stroke();
    }
    
    if (this.trail[0]) {
      const gradient = ctx.createRadialGradient(this.trail[0].x, this.trail[0].y, 0, this.trail[0].x, this.trail[0].y, 6);
      gradient.addColorStop(0, `rgba(255, 255, 255, ${this.alpha})`);
      gradient.addColorStop(0.5, `rgba(0, 212, 255, ${this.alpha * 0.5})`);
      gradient.addColorStop(1, 'transparent');
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(this.trail[0].x, this.trail[0].y, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    
    ctx.restore();
  }

  public isActive(): boolean {
    return this.active;
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
  }
}

export class MeteorManager {
  private meteors: Meteor[] = [];
  private spawnTimer: number = 0;
  private spawnInterval: number = 3000;
  private width: number = 0;
  private height: number = 0;

  constructor(maxMeteors: number = 5, width: number, height: number) {
    this.width = width;
    this.height = height;
    for (let i = 0; i < maxMeteors; i++) {
      this.meteors.push(new Meteor(width, height));
    }
  }

  public update(deltaTime: number): void {
    this.spawnTimer += deltaTime * 1000;
    
    if (this.spawnTimer >= this.spawnInterval) {
      const inactiveMeteor = this.meteors.find(m => !m.isActive());
      if (inactiveMeteor) {
        inactiveMeteor.reset();
      }
      this.spawnTimer = 0;
      this.spawnInterval = 2000 + Math.random() * 4000;
    }
    
    for (const meteor of this.meteors) {
      meteor.update();
    }
  }

  public render(ctx: CanvasRenderingContext2D): void {
    for (const meteor of this.meteors) {
      meteor.render(ctx);
    }
  }

  public resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    for (const meteor of this.meteors) {
      meteor.resize(width, height);
    }
  }
}

export function heatColor(value: number): string {
  const v = Math.max(0, Math.min(1, value));
  
  if (v < 0.25) {
    const t = v / 0.25;
    return `rgb(10, 14, 39, ${0.2 + t * 0.3})`;
  } else if (v < 0.5) {
    const t = (v - 0.25) / 0.25;
    const r = Math.floor(26 + t * 50);
    const g = Math.floor(20 + t * 40);
    const b = Math.floor(85 + t * 80);
    return `rgb(${r}, ${g}, ${b})`;
  } else if (v < 0.75) {
    const t = (v - 0.5) / 0.25;
    const r = Math.floor(76 + t * 100);
    const g = Math.floor(60 + t * 100);
    const b = Math.floor(165 - t * 60);
    return `rgb(${r}, ${g}, ${b})`;
  } else {
    const t = (v - 0.75) / 0.25;
    const r = Math.floor(176 + t * 79);
    const g = Math.floor(160 - t * 40);
    const b = Math.floor(105 - t * 105);
    return `rgb(${r}, ${g}, ${b})`;
  }
}

export function viridisColor(value: number): string {
  const v = Math.max(0, Math.min(1, value));
  
  const r = Math.floor(255 * (0.266 + 0.126 * v + 0.786 * v * v - 0.522 * v * v * v + 0.075 * v * v * v * v));
  const g = Math.floor(255 * (0.004 + 0.824 * v - 0.534 * v * v + 0.075 * v * v * v - 0.002 * v * v * v * v));
  const b = Math.floor(255 * (0.329 + 0.048 * v - 0.569 * v * v + 0.672 * v * v * v - 0.234 * v * v * v * v));
  
  return `rgb(${r}, ${g}, ${b})`;
}
