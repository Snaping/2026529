import { MaterialPreset, StructureConfig } from '@/types';

export const MATERIAL_PRESETS: Record<string, MaterialPreset> = {
  steel: {
    E: 200e9,
    nu: 0.3,
    name: '钢材',
    color: '#64748b',
    yieldStrength: 250e6,
  },
  aluminum: {
    E: 70e9,
    nu: 0.33,
    name: '铝合金',
    color: '#94a3b8',
    yieldStrength: 150e6,
  },
  concrete: {
    E: 30e9,
    nu: 0.2,
    name: '混凝土',
    color: '#a8a29e',
    yieldStrength: 30e6,
  },
  wood: {
    E: 10e9,
    nu: 0.35,
    name: '木材',
    color: '#a16207',
    yieldStrength: 40e6,
  },
};

export const STRUCTURE_TYPES: Record<string, StructureConfig> = {
  cantilever: {
    name: '悬臂梁',
    description: '一端固定，一端自由',
  },
  simple: {
    name: '简支梁',
    description: '两端铰支',
  },
  'fixed-fixed': {
    name: '两端固定',
    description: '两端均为固定端',
  },
  overhang: {
    name: '外伸梁',
    description: '右端伸出支座外',
  },
};

export const STRESS_COLORS = [
  '#3b82f6',
  '#06b6d4',
  '#10b981',
  '#84cc16',
  '#eab308',
  '#f59e0b',
  '#ef4444',
];

export const DEFAULT_PARAMS = {
  length: 2.0,
  width: 0.05,
  height: 0.1,
  E: 200e9,
  nu: 0.3,
  load: 1000,
  loadPosition: 1.0,
  loadType: 'end' as const,
  elementCount: 20,
};
