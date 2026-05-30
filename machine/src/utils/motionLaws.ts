export type MotionLawType = 'uniform' | 'parabolic' | 'harmonic' | 'cycloidal' | 'polynomial5';

export interface MotionLawInfo {
  id: MotionLawType;
  name: string;
  nameEn: string;
  description: string;
  sFormula: string;
  vFormula: string;
  aFormula: string;
}

export const MOTION_LAWS: MotionLawInfo[] = [
  {
    id: 'uniform',
    name: '等速运动',
    nameEn: 'Uniform',
    description: '从动件速度恒定，位移随时间线性变化。存在刚性冲击。',
    sFormula: 's = h·δ/δ₀',
    vFormula: 'v = h·ω/δ₀',
    aFormula: 'a = 0 (行程中) / ∞ (起止点)',
  },
  {
    id: 'parabolic',
    name: '等加速等减速',
    nameEn: 'Parabolic',
    description: '前半行程等加速，后半行程等减速。存在柔性冲击。',
    sFormula: 's = 2h·(δ/δ₀)² (前半)',
    vFormula: 'v = 4h·ω·δ/δ₀² (前半)',
    aFormula: 'a = ±4h·ω²/δ₀²',
  },
  {
    id: 'harmonic',
    name: '简谐运动',
    nameEn: 'Simple Harmonic',
    description: '按余弦规律运动，加速度在行程起止点有突变，存在柔性冲击。',
    sFormula: 's = h/2·(1 - cos(πδ/δ₀))',
    vFormula: 'v = πh·ω/(2δ₀)·sin(πδ/δ₀)',
    aFormula: 'a = π²h·ω²/(2δ₀²)·cos(πδ/δ₀)',
  },
  {
    id: 'cycloidal',
    name: '摆线运动',
    nameEn: 'Cycloidal',
    description: '按摆线规律运动，加速度连续无冲击，动力性能好。',
    sFormula: 's = h·(δ/δ₀ - sin(2πδ/δ₀)/(2π))',
    vFormula: 'v = h·ω/δ₀·(1 - cos(2πδ/δ₀))',
    aFormula: 'a = 2πh·ω²/δ₀²·sin(2πδ/δ₀)',
  },
  {
    id: 'polynomial5',
    name: '五次多项式',
    nameEn: '5th Polynomial',
    description: '3-4-5多项式运动规律，无刚性冲击和柔性冲击，高速工况首选。',
    sFormula: 's = h·(10t³ - 15t⁴ + 6t⁵)',
    vFormula: 'v = h·ω/δ₀·(30t² - 60t³ + 30t⁴)',
    aFormula: 'a = h·ω²/δ₀²·(60t - 180t² + 120t³)',
  },
];

export function calcDisplacement(law: MotionLawType, t: number, h: number): number {
  switch (law) {
    case 'uniform':
      return h * t;
    case 'parabolic':
      return t <= 0.5 ? 2 * h * t * t : h - 2 * h * (1 - t) * (1 - t);
    case 'harmonic':
      return (h / 2) * (1 - Math.cos(Math.PI * t));
    case 'cycloidal':
      return h * (t - (1 / (2 * Math.PI)) * Math.sin(2 * Math.PI * t));
    case 'polynomial5':
      return h * (10 * t * t * t - 15 * t * t * t * t + 6 * t * t * t * t * t);
    default:
      return 0;
  }
}

export function calcVelocity(law: MotionLawType, t: number, h: number, omega: number, delta0: number): number {
  const dt = t > 0.999 ? -0.001 : 0.001;
  const tAdj = Math.min(Math.max(t, 0.001), 0.999);
  const s1 = calcDisplacement(law, tAdj - dt, h);
  const s2 = calcDisplacement(law, tAdj + dt, h);
  return (s2 - s1) / (2 * dt) * omega / delta0;
}

export function calcAcceleration(law: MotionLawType, t: number, h: number, omega: number, delta0: number): number {
  const dt = 0.001;
  const tAdj = Math.min(Math.max(t, dt), 1 - dt);
  const s1 = calcDisplacement(law, tAdj - dt, h);
  const s0 = calcDisplacement(law, tAdj, h);
  const s2 = calcDisplacement(law, tAdj + dt, h);
  return (s2 - 2 * s0 + s1) / (dt * dt) * (omega / delta0) * (omega / delta0);
}

export function generateCurveData(law: MotionLawType, h: number, omega: number, delta0: number, points: number = 200): Array<{ t: number; s: number; v: number; a: number }> {
  const data: Array<{ t: number; s: number; v: number; a: number }> = [];
  for (let i = 0; i <= points; i++) {
    const t = i / points;
    data.push({
      t,
      s: calcDisplacement(law, t, h),
      v: calcVelocity(law, t, h, omega, delta0),
      a: calcAcceleration(law, t, h, omega, delta0),
    });
  }
  return data;
}
