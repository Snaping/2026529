export interface Genotype {
  alleles: [string, string];
}

export interface Parent {
  id: 'male' | 'female';
  genotype: Genotype;
  gametes: string[];
}

export interface Offspring {
  genotype: string;
  phenotype: string;
  probability: number;
  isDominant: boolean;
}

export interface ExperimentResult {
  punnettSquare: string[][];
  offspring: Offspring[];
  phenotypeRatio: Record<string, number>;
  genotypeRatio: Record<string, number>;
  maleGametes: string[];
  femaleGametes: string[];
}

export interface ExperimentConfig {
  type: 'monohybrid' | 'dihybrid';
  trait: string;
  parent1: Genotype;
  parent2: Genotype;
  animationSpeed: number;
}

export interface Trait {
  id: string;
  name: string;
  dominantAllele: string;
  recessiveAllele: string;
  dominantTrait: string;
  recessiveTrait: string;
  dominantColor: string;
  recessiveColor: string;
}

export interface AnimationState {
  isPlaying: boolean;
  currentStep: number;
  speed: number;
  showGametes: boolean;
  filledCells: Set<string>;
}

export interface ComparisonExperiment {
  id: string;
  name: string;
  config: ExperimentConfig;
  result: ExperimentResult | null;
}

export const TRAITS: Trait[] = [
  {
    id: 'height',
    name: '茎的高度',
    dominantAllele: 'T',
    recessiveAllele: 't',
    dominantTrait: '高茎',
    recessiveTrait: '矮茎',
    dominantColor: '#22c55e',
    recessiveColor: '#84cc16',
  },
  {
    id: 'seed_shape',
    name: '种子形状',
    dominantAllele: 'R',
    recessiveAllele: 'r',
    dominantTrait: '圆粒',
    recessiveTrait: '皱粒',
    dominantColor: '#f59e0b',
    recessiveColor: '#78716c',
  },
  {
    id: 'seed_color',
    name: '种子颜色',
    dominantAllele: 'Y',
    recessiveAllele: 'y',
    dominantTrait: '黄色',
    recessiveTrait: '绿色',
    dominantColor: '#eab308',
    recessiveColor: '#22c55e',
  },
  {
    id: 'flower_color',
    name: '花色',
    dominantAllele: 'P',
    recessiveAllele: 'p',
    dominantTrait: '紫色',
    recessiveTrait: '白色',
    dominantColor: '#a855f7',
    recessiveColor: '#f5f5f5',
  },
];
