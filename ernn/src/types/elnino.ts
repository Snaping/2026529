export type SimulationMode = 'normal' | 'elnino' | 'lanina';

export interface OceanCell {
  x: number;
  y: number;
  temperature: number;
  anomaly: number;
}

export interface OceanCurrent {
  x: number;
  y: number;
  angle: number;
  speed: number;
  strength: number;
}

export interface RegionInfo {
  id: string;
  name: string;
  description: string;
  normalClimate: string;
  elninoClimate: string;
  position: { x: number; y: number };
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  maxAge: number;
  size: number;
  color: string;
}

export const SIMULATION_CONFIG = {
  GRID_WIDTH: 80,
  GRID_HEIGHT: 40,
  BASE_TEMPERATURE: 25,
  MAX_ANOMALY: 5,
  MIN_ANOMALY: -5,
  ANIMATION_SPEED: 1,
  PARTICLE_COUNT: 150,
} as const;

export const REGIONS: RegionInfo[] = [
  {
    id: 'equator',
    name: '赤道太平洋',
    description: '厄尔尼诺现象的核心区域，海温变化最为显著',
    normalClimate: '西部暖池温度约29-30°C，东部冷舌温度约22-24°C，东西温差约5-8°C',
    elninoClimate: '东部海温升高2-5°C，冷舌消失，东西温差减小至2°C以下',
    position: { x: 50, y: 50 },
  },
  {
    id: 'peru',
    name: '秘鲁沿岸',
    description: '南美洲西海岸，受秘鲁寒流影响',
    normalClimate: '冷水上涌带来丰富营养物质，渔业资源丰富，气候干燥少雨',
    elninoClimate: '冷水上涌减弱或消失，渔业减产，暴雨和洪水频发',
    position: { x: 85, y: 55 },
  },
  {
    id: 'indonesia',
    name: '印度尼西亚',
    description: '西太平洋暖池区域，世界上最暖的海洋区域之一',
    normalClimate: '海温常年维持28-30°C，对流旺盛，降雨充沛',
    elninoClimate: '暖池东移，对流活动减弱，出现严重干旱和森林火灾风险',
    position: { x: 15, y: 52 },
  },
  {
    id: 'australia',
    name: '澳大利亚东部',
    description: '受东澳大利亚暖流和信风影响',
    normalClimate: '气候湿润，东部沿海降雨充足',
    elninoClimate: '信风减弱，暖水东流，导致东部地区严重干旱',
    position: { x: 22, y: 70 },
  },
  {
    id: 'india',
    name: '印度次大陆',
    description: '受南亚季风影响显著',
    normalClimate: '夏季西南季风带来充沛降雨，支撑农业生产',
    elninoClimate: '季风减弱，季风雨量减少，可能导致严重干旱和农业减产',
    position: { x: 8, y: 40 },
  },
  {
    id: 'japan',
    name: '日本及东亚',
    description: '受西风带和副热带高压影响',
    normalClimate: '四季分明，夏季温暖湿润，冬季寒冷干燥',
    elninoClimate: '冬季可能出现暖冬，夏季梅雨期延长或缩短，台风路径变化',
    position: { x: 8, y: 22 },
  },
  {
    id: 'brazil',
    name: '巴西北部',
    description: '亚马逊雨林区域，对全球气候至关重要',
    normalClimate: '热带雨林气候，全年高温多雨',
    elninoClimate: '东北部降雨减少，可能导致干旱和森林火灾风险增加',
    position: { x: 72, y: 72 },
  },
  {
    id: 'california',
    name: '美国加利福尼亚',
    description: '北美洲西海岸，受太平洋气候系统影响',
    normalClimate: '南部为地中海气候，夏季干燥冬季湿润',
    elninoClimate: '冬季风暴活动增强，降雨和降雪量显著增加，可能引发洪水',
    position: { x: 65, y: 25 },
  },
];
