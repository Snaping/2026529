import { Vector2D, SimulationConfig, TestParticle, LagrangePoint, LagrangeLabel, Star } from '../types/simulation';

export const EARTH_MOON_MU = 0.0123001;
export const EARTH_MOON_DISTANCE = 384400;

export const DEFAULT_CONFIG: SimulationConfig = {
  mu: EARTH_MOON_MU,
  earthMoonDistance: EARTH_MOON_DISTANCE,
  orbitalPeriod: 27.322,
  timeStep: 0.001,
};

export function vecAdd(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function vecSub(a: Vector2D, b: Vector2D): Vector2D {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function vecMul(v: Vector2D, s: number): Vector2D {
  return { x: v.x * s, y: v.y * s };
}

export function vecMag(v: Vector2D): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

export function vecNormalize(v: Vector2D): Vector2D {
  const mag = vecMag(v);
  return mag > 0 ? { x: v.x / mag, y: v.y / mag } : { x: 0, y: 0 };
}

export function vecDistance(a: Vector2D, b: Vector2D): number {
  return vecMag(vecSub(a, b));
}

export function computeAcceleration(
  pos: Vector2D,
  mu: number
): { ax: number; ay: number } {
  const x = pos.x;
  const y = pos.y;

  const r1 = Math.sqrt((x + mu) * (x + mu) + y * y);
  const r2 = Math.sqrt((x - 1 + mu) * (x - 1 + mu) + y * y);

  const r1_3 = r1 * r1 * r1;
  const r2_3 = r2 * r2 * r2;

  const term1_x = (1 - mu) * (x + mu) / r1_3;
  const term2_x = mu * (x - 1 + mu) / r2_3;
  const ax = x - term1_x - term2_x;

  const term1_y = (1 - mu) * y / r1_3;
  const term2_y = mu * y / r2_3;
  const ay = y - term1_y - term2_y;

  return { ax: 2 * pos.y + ax, ay: -2 * pos.x + ay };
}

export function rk4Step(
  particle: TestParticle,
  mu: number,
  dt: number
): { position: Vector2D; velocity: Vector2D } {
  const { position: pos, velocity: vel } = particle;

  const k1v = computeAcceleration(pos, mu);
  const k1p = { x: vel.x, y: vel.y };

  const midPos1 = vecAdd(pos, vecMul(k1p, dt / 2));
  const midVel1 = { x: vel.x + k1v.ax * dt / 2, y: vel.y + k1v.ay * dt / 2 };
  const k2v = computeAcceleration(midPos1, mu);
  const k2p = { x: midVel1.x, y: midVel1.y };

  const midPos2 = vecAdd(pos, vecMul(k2p, dt / 2));
  const midVel2 = { x: vel.x + k2v.ax * dt / 2, y: vel.y + k2v.ay * dt / 2 };
  const k3v = computeAcceleration(midPos2, mu);
  const k3p = { x: midVel2.x, y: midVel2.y };

  const endPos = vecAdd(pos, vecMul(k3p, dt));
  const endVel = { x: vel.x + k3v.ax * dt, y: vel.y + k3v.ay * dt };
  const k4v = computeAcceleration(endPos, mu);
  const k4p = { x: endVel.x, y: endVel.y };

  const newPos = {
    x: pos.x + (dt / 6) * (k1p.x + 2 * k2p.x + 2 * k3p.x + k4p.x),
    y: pos.y + (dt / 6) * (k1p.y + 2 * k2p.y + 2 * k3p.y + k4p.y),
  };

  const newVel = {
    x: vel.x + (dt / 6) * (k1v.ax + 2 * k2v.ax + 2 * k3v.ax + k4v.ax),
    y: vel.y + (dt / 6) * (k1v.ay + 2 * k2v.ay + 2 * k3v.ay + k4v.ay),
  };

  return { position: newPos, velocity: newVel };
}

export function solveQuinticL1(mu: number): number {
  let gamma = 1;
  for (let i = 0; i < 50; i++) {
    const g3 = gamma * gamma * gamma;
    const g2 = gamma * gamma;
    const f = (1 - mu) / (g2 + 2 * gamma + 1) + mu / g3 - (1 + gamma);
    const df = -2 * (1 - mu) / Math.pow(gamma + 1, 3) - 3 * mu / (gamma * gamma * gamma * gamma) - 1;
    const delta = f / df;
    gamma -= delta;
    if (Math.abs(delta) < 1e-10) break;
  }
  return gamma;
}

export function solveQuinticL2(mu: number): number {
  let gamma = 1;
  for (let i = 0; i < 50; i++) {
    const g3 = gamma * gamma * gamma;
    const g2 = gamma * gamma;
    const f = (1 - mu) / (g2 - 2 * gamma + 1) - mu / g3 - (1 - gamma);
    const df = 2 * (1 - mu) / Math.pow(1 - gamma, 3) + 3 * mu / (gamma * gamma * gamma * gamma) + 1;
    const delta = f / df;
    gamma -= delta;
    if (Math.abs(delta) < 1e-10) break;
  }
  return gamma;
}

export function solveQuinticL3(mu: number): number {
  let x = -1;
  for (let i = 0; i < 50; i++) {
    const r1 = Math.abs(x + mu);
    const r2 = Math.abs(x - 1 + mu);
    const f = (1 - mu) / (r1 * r1) + mu / (r2 * r2) + x;
    const df = -2 * (1 - mu) / (r1 * r1 * r1) * Math.sign(x + mu) - 2 * mu / (r2 * r2 * r2) * Math.sign(x - 1 + mu) + 1;
    const delta = f / df;
    x -= delta;
    if (Math.abs(delta) < 1e-10) break;
  }
  return x;
}

export function computeLagrangePoints(mu: number): LagrangePoint[] {
  const gamma1 = solveQuinticL1(mu);
  const gamma2 = solveQuinticL2(mu);
  const x3 = solveQuinticL3(mu);

  const sqrt3_2 = Math.sqrt(3) / 2;

  return [
    {
      id: 'l1',
      label: 'L1',
      position: { x: 1 - mu - gamma1, y: 0 },
      stability: 'unstable',
      description: '位于地球和月球之间，距离月球约6.5万公里。是地球与月球之间的平衡点，引力与离心力平衡。',
      applications: ['太阳观测卫星 SOHO', '空间天气监测站', '地月通信中继站候选'],
    },
    {
      id: 'l2',
      label: 'L2',
      position: { x: 1 - mu + gamma2, y: 0 },
      stability: 'unstable',
      description: '位于月球外侧，远离地球一侧。航天器可以始终面向深空，同时保持与地球通信。',
      applications: ['詹姆斯·韦伯空间望远镜（日地L2）', '深空探测器中继', '未来月球背面通信'],
    },
    {
      id: 'l3',
      label: 'L3',
      position: { x: x3, y: 0 },
      stability: 'unstable',
      description: '位于月球轨道的对面，地球的另一端。始终隐藏在月球背后，无法直接观测。',
      applications: ['科学幻想题材', '理论研究', '暂无实际应用'],
    },
    {
      id: 'l4',
      label: 'L4',
      position: { x: 0.5 - mu, y: sqrt3_2 },
      stability: 'stable',
      description: '位于月球轨道前方60度，与地球、月球构成等边三角形。是五个拉格朗日点中最稳定的两个之一。',
      applications: ['特洛伊小行星聚集点', '未来空间中转站', '太阳风研究站'],
    },
    {
      id: 'l5',
      label: 'L5',
      position: { x: 0.5 - mu, y: -sqrt3_2 },
      stability: 'stable',
      description: '位于月球轨道后方60度，与地球、月球构成等边三角形。是五个拉格朗日点中最稳定的两个之一。',
      applications: ['特洛伊小行星聚集点', '月球空间殖民地构想', '太阳系探测中转站'],
    },
  ];
}

const PARTICLE_COLORS = [
  '#ff6b6b',
  '#4ecdc4',
  '#ffe66d',
  '#95e1d3',
  '#f38181',
  '#aa96da',
  '#fcbad3',
  '#a8d8ea',
];

export function createTestParticles(
  lagrangePoints: LagrangePoint[],
  particlesPerPoint: number = 3
): TestParticle[] {
  const particles: TestParticle[] = [];
  let idCounter = 0;

  lagrangePoints.forEach((point) => {
    const colorIndex = parseInt(point.label.slice(1)) - 1;
    const color = PARTICLE_COLORS[colorIndex % PARTICLE_COLORS.length];

    for (let i = 0; i < particlesPerPoint; i++) {
      const angle = (i / particlesPerPoint) * Math.PI * 2;
      const radius = 0.01 + Math.random() * 0.02;
      const offset = {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
      };

      const pos = {
        x: point.position.x + offset.x,
        y: point.position.y + offset.y,
      };

      const r = vecMag({ x: pos.x + 0.0123, y: pos.y });
      const v = Math.sqrt((1 - 0.0123) / r);
      const velAngle = Math.atan2(pos.y, pos.x + 0.0123) + Math.PI / 2;

      particles.push({
        id: `particle-${idCounter++}`,
        position: pos,
        velocity: {
          x: Math.cos(velAngle) * v - pos.y,
          y: Math.sin(velAngle) * v + pos.x,
        },
        trail: [],
        color,
        associatedPoint: point.label,
        maxTrailLength: 200,
      });
    }
  });

  return particles;
}

export function generateStars(count: number, width: number, height: number): Star[] {
  const stars: Star[] = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.5,
      brightness: Math.random() * 0.5 + 0.5,
    });
  }
  return stars;
}

export const LAGRANGE_KNOWLEDGE = {
  title: '拉格朗日点详解',
  intro: '拉格朗日点是三体问题中的五个特殊平衡点，在这些点上，小物体可以相对于两个大质量天体保持静止。',
  history: '由意大利数学家约瑟夫·拉格朗日在1772年发现，是圆形受限三体问题的精确解。',
  physics: {
    title: '物理原理',
    content: '在旋转参考系中，两个大质量天体的引力与离心力达到平衡。有效势能Ω的梯度为零的位置即为拉格朗日点。',
    formula: 'Ω = (1/2)(x² + y²) + (1-μ)/r₁ + μ/r₂',
  },
  stability: {
    title: '稳定性分析',
    stable: 'L4和L5是稳定的，小物体可以在这些点附近长期停留，形成特洛伊小行星群。',
    unstable: 'L1、L2、L3是不稳定的，航天器需要定期进行轨道维持（Halo轨道）。',
  },
  applications: {
    title: '航天应用',
    items: [
      'SOHO卫星位于日地L1，24小时监测太阳活动',
      '詹姆斯·韦伯望远镜位于日地L2，免受太阳干扰',
      '未来月球空间站可能建在地月L1或L2',
      'L4/L5可作为深空探测中转站',
    ],
  },
};

export function getLagrangePointInfo(label: LagrangeLabel): {
  name: string;
  distance: string;
  stability: string;
  summary: string;
} {
  const infoMap: Record<LagrangeLabel, { name: string; distance: string; stability: string; summary: string }> = {
    L1: {
      name: '内拉格朗日点',
      distance: '距月球约6.5万公里',
      stability: '不稳定',
      summary: '地球与月球之间的平衡点，引力相互抵消。适合放置太阳观测卫星。',
    },
    L2: {
      name: '外拉格朗日点',
      distance: '距月球约6.5万公里',
      stability: '不稳定',
      summary: '月球外侧，始终面向深空。是深空望远镜的理想位置。',
    },
    L3: {
      name: '对拉格朗日点',
      distance: '距地球约38万公里',
      stability: '不稳定',
      summary: '月球轨道对面，始终被月球遮挡。科幻作品常客。',
    },
    L4: {
      name: '前导拉格朗日点',
      distance: '距地月各约38万公里',
      stability: '稳定',
      summary: '月球轨道前方60度，等边三角形顶点。特洛伊小行星聚集地。',
    },
    L5: {
      name: '后随拉格朗日点',
      distance: '距地月各约38万公里',
      stability: '稳定',
      summary: '月球轨道后方60度，等边三角形顶点。未来空间殖民地候选。',
    },
  };
  return infoMap[label];
}
