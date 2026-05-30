export type ParticleType = 'h2o' | 'o2' | 'co2' | 'atp' | 'nadph' | 'glucose' | 'sunlight' | 'adp' | 'pi';

export type TimeOfDay = 'day' | 'night';

export type ReactionStage = 'light' | 'dark' | 'both';

export interface Particle {
  id: string;
  type: ParticleType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  opacity: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  path: { x: number; y: number }[];
  pathIndex: number;
  rotation: number;
  pulsePhase: number;
}

export interface AnimationState {
  isPlaying: boolean;
  speed: number;
  timeOfDay: TimeOfDay;
  currentStage: ReactionStage;
  oxygenLevel: number;
  co2Level: number;
  glucoseLevel: number;
  atpLevel: number;
}

export interface OxygenDataPoint {
  time: number;
  level: number;
}

export interface ParticleConfig {
  color: string;
  size: number;
  label: string;
  formula: string;
}

export const PARTICLE_CONFIGS: Record<ParticleType, ParticleConfig> = {
  h2o: { color: '#60a5fa', size: 12, label: '水', formula: 'H₂O' },
  o2: { color: '#34d399', size: 14, label: '氧气', formula: 'O₂' },
  co2: { color: '#9ca3af', size: 13, label: '二氧化碳', formula: 'CO₂' },
  atp: { color: '#fbbf24', size: 11, label: 'ATP', formula: 'ATP' },
  nadph: { color: '#a78bfa', size: 11, label: 'NADPH', formula: 'NADPH' },
  glucose: { color: '#f472b6', size: 16, label: '葡萄糖', formula: 'C₆H₁₂O₆' },
  sunlight: { color: '#facc15', size: 10, label: '阳光', formula: '光能' },
  adp: { color: '#f59e0b', size: 10, label: 'ADP', formula: 'ADP' },
  pi: { color: '#fb923c', size: 9, label: '磷酸', formula: 'Pi' },
};

export interface ReactionEquation {
  id: string;
  name: string;
  equation: string;
  stage: 'light' | 'dark' | 'overall';
  description: string;
}

export const REACTION_EQUATIONS: ReactionEquation[] = [
  {
    id: 'light1',
    name: '光反应 - 水的光解',
    equation: '2H₂O → 4[H] + O₂↑',
    stage: 'light',
    description: '水分子在光照下分解，释放氧气和还原性氢',
  },
  {
    id: 'light2',
    name: '光反应 - ATP合成',
    equation: 'ADP + Pi + 光能 → ATP',
    stage: 'light',
    description: '光能转化为化学能，储存在ATP中',
  },
  {
    id: 'dark1',
    name: '暗反应 - CO₂固定',
    equation: 'CO₂ + C₅ → 2C₃',
    stage: 'dark',
    description: '二氧化碳与五碳化合物结合，生成三碳化合物',
  },
  {
    id: 'dark2',
    name: '暗反应 - C₃还原',
    equation: 'C₃ + [H] + ATP → C₆H₁₂O₆ + C₅',
    stage: 'dark',
    description: '三碳化合物被还原，生成葡萄糖并再生五碳化合物',
  },
  {
    id: 'overall',
    name: '总反应式',
    equation: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂',
    stage: 'overall',
    description: '光合作用的总反应式，需要光照和叶绿体',
  },
];
