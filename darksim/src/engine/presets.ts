import type { Particle } from './particle';
import { createParticle, resetIdCounter } from './particle';

export interface Preset {
  name: string;
  description: string;
  generate: (width: number, height: number) => Particle[];
}

function generateUniform(width: number, height: number): Particle[] {
  resetIdCounter();
  const particles: Particle[] = [];
  const cx = width / 2;
  const cy = height / 2;
  for (let i = 0; i < 200; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const vx = (Math.random() - 0.5) * 0.5;
    const vy = (Math.random() - 0.5) * 0.5;
    particles.push(createParticle(x, y, cx, cy, vx, vy, 1));
  }
  return particles;
}

function generateBinaryCollision(width: number, height: number): Particle[] {
  resetIdCounter();
  const particles: Particle[] = [];
  const cx = width / 2;
  const cy = height / 2;
  const clusterRadius = Math.min(width, height) * 0.15;
  const separation = Math.min(width, height) * 0.25;

  for (let i = 0; i < 100; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = Math.random() * clusterRadius;
    const x = cx - separation + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    const vx = 1.0 + (Math.random() - 0.5) * 0.3;
    const vy = (Math.random() - 0.5) * 0.3;
    particles.push(createParticle(x, y, cx, cy, vx, vy, 1));
  }

  for (let i = 0; i < 100; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = Math.random() * clusterRadius;
    const x = cx + separation + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    const vx = -1.0 + (Math.random() - 0.5) * 0.3;
    const vy = (Math.random() - 0.5) * 0.3;
    particles.push(createParticle(x, y, cx, cy, vx, vy, 1));
  }

  return particles;
}

function generateRotatingDisk(width: number, height: number): Particle[] {
  resetIdCounter();
  const particles: Particle[] = [];
  const cx = width / 2;
  const cy = height / 2;
  const diskRadius = Math.min(width, height) * 0.35;

  for (let i = 0; i < 200; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = Math.sqrt(Math.random()) * diskRadius;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    const tangentialSpeed = r * 0.015;
    const vx = -tangentialSpeed * Math.sin(angle);
    const vy = tangentialSpeed * Math.cos(angle);
    particles.push(createParticle(x, y, cx, cy, vx, vy, 1));
  }

  return particles;
}

function generateCentralCollapse(width: number, height: number): Particle[] {
  resetIdCounter();
  const particles: Particle[] = [];
  const cx = width / 2;
  const cy = height / 2;
  const innerRadius = Math.min(width, height) * 0.25;
  const outerRadius = Math.min(width, height) * 0.4;

  for (let i = 0; i < 200; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = innerRadius + Math.random() * (outerRadius - innerRadius);
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    const inwardSpeed = 0.5 + Math.random() * 0.5;
    const vx = -inwardSpeed * Math.cos(angle);
    const vy = -inwardSpeed * Math.sin(angle);
    particles.push(createParticle(x, y, cx, cy, vx, vy, 1));
  }

  return particles;
}

export const presets: Preset[] = [
  {
    name: '均匀分布',
    description: '200个粒子随机分布在画布区域，带有微小随机速度',
    generate: generateUniform,
  },
  {
    name: '双系统碰撞',
    description: '两个各含100个粒子的星团，相互靠近并碰撞',
    generate: generateBinaryCollision,
  },
  {
    name: '旋转盘',
    description: '200个粒子呈盘状分布，切向速度与半径成正比',
    generate: generateRotatingDisk,
  },
  {
    name: '中心聚集',
    description: '200个粒子分布在环形区域，以向心速度向中心坍缩',
    generate: generateCentralCollapse,
  },
];
