export type HuntPhase = 'setup' | 'stalking' | 'chase' | 'confrontation' | 'conclusion';
export type CameraMode = 'free' | 'follow' | 'cinematic' | 'closeup';
export type CreatureSpecies = 'smilodon' | 'mammoth' | 'megatherium' | 'horse' | 'wolf';
export type CreatureBehavior = 'idle' | 'walk' | 'run' | 'stalk' | 'pounce' | 'flee' | 'graze' | 'bite' | 'death';

export interface AnimationState {
  current: string;
  target: string;
  blendWeight: number;
  speed: number;
}

export interface CreatureState {
  id: string;
  species: CreatureSpecies;
  position: [number, number, number];
  rotation: [number, number, number, number];
  animation: AnimationState;
  health: number;
  maxHealth: number;
  stamina: number;
  maxStamina: number;
  behavior: CreatureBehavior;
  targetId?: string;
  speed: number;
  alertness: number;
}

export interface SceneState {
  isPlaying: boolean;
  timeScale: number;
  currentTime: number;
  duration: number;
  cameraMode: CameraMode;
  creatures: CreatureState[];
  selectedCreature: string | null;
  huntPhase: HuntPhase;
  huntSuccess: boolean | null;
  ambientTemperature: number;
  timeOfDay: number;
}

export interface SceneActions {
  togglePlay: () => void;
  setTimeScale: (scale: number) => void;
  setCameraMode: (mode: CameraMode) => void;
  selectCreature: (id: string | null) => void;
  updateCreature: (id: string, updates: Partial<CreatureState>) => void;
  updateTime: (delta: number) => void;
  setHuntPhase: (phase: HuntPhase) => void;
  setHuntSuccess: (success: boolean) => void;
  resetScene: () => void;
}

export const HUNT_PHASE_NAMES: Record<HuntPhase, string> = {
  setup: '场景布置',
  stalking: '潜伏追踪',
  chase: '追逐猎杀',
  confrontation: '正面交锋',
  conclusion: '尘埃落定',
};

export const CREATURE_NAMES: Record<CreatureSpecies, string> = {
  smilodon: '刃齿虎',
  mammoth: '猛犸象',
  megatherium: '大地懒',
  horse: '野马',
  wolf: '恐狼',
};

export const CREATURE_INFO: Record<CreatureSpecies, {
  name: string;
  scientificName: string;
  period: string;
  diet: string;
  size: string;
  weight: string;
  description: string;
}> = {
  smilodon: {
    name: '刃齿虎',
    scientificName: 'Smilodon fatalis',
    period: '更新世 (250万-1万年前)',
    diet: '肉食性',
    size: '肩高约1.2米，体长约2.8米',
    weight: '200-400公斤',
    description: '刃齿虎是史上最著名的史前猫科动物，以其长达28厘米的剑齿闻名。与现代狮子不同，刃齿虎拥有异常强壮的前肢和颈部肌肉，用于制服猎物后用剑齿精准攻击猎物的颈部血管。',
  },
  mammoth: {
    name: '哥伦比亚猛犸象',
    scientificName: 'Mammuthus columbi',
    period: '更新世 (180万-1.1万年前)',
    diet: '草食性',
    size: '肩高约4米，体长约6米',
    weight: '8-10吨',
    description: '哥伦比亚猛犸象是北美洲最大的史前象类，拥有长而弯曲的象牙，最长可达4.9米。它们是更新世巨型动物群的代表，主要以草本植物和树木为食。',
  },
  megatherium: {
    name: '大地懒',
    scientificName: 'Megatherium americanum',
    period: '更新世 (200万-8000年前)',
    diet: '草食性（偶尔食腐）',
    size: '身高可达6米，体长约6米',
    weight: '3-4吨',
    description: '大地懒是有史以来最大的树懒类动物，体型堪比现代大象。它们拥有强壮的尾巴和前肢，能够直立行走，用巨大的爪子挖掘植物根茎。',
  },
  horse: {
    name: '史前野马',
    scientificName: 'Equus ferus',
    period: '更新世至今',
    diet: '草食性',
    size: '肩高约1.5米，体长约2.5米',
    weight: '400-500公斤',
    description: '史前野马是现代马的祖先，在更新世的北美草原上广泛分布。它们是群居动物，以速度为主要防御手段。',
  },
  wolf: {
    name: '恐狼',
    scientificName: 'Canis dirus',
    period: '更新世 (125万-9500年前)',
    diet: '肉食性',
    size: '肩高约0.8米，体长约1.5米',
    weight: '60-80公斤',
    description: '恐狼是史上最大的犬科动物之一，比现代灰狼更大更重。它们是群居猎手，拥有强壮的颌骨，能够咬碎骨头。',
  },
};
