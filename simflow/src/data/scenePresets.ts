import type { ScenePreset, SimulationParams } from '@/types/fluid';

export const defaultParams: SimulationParams = {
  viscosity: 0.05,
  restDensity: 1000,
  stiffness: 100,
  surfaceTension: 0.01,
  gravity: 9.81,
  damping: 0.995,
  particleCount: 1000,
  smoothingRadius: 0.3,
  timeStep: 0.016,
  boundarySize: { x: 8, y: 6, z: 8 },
};

export const scenePresets: ScenePreset[] = [
  {
    id: 'free-flow',
    name: '自由流动',
    description: '基础流体粒子在重力作用下自由运动，观察基本流体行为',
    type: 'water',
    params: {
      ...defaultParams,
      particleCount: 1500,
    },
    obstacles: [],
    colorScheme: {
      base: '#0ea5e9',
      accent: '#06b6d4',
      velocityGradient: ['#0000ff', '#00ffff', '#00ff00', '#ffff00', '#ff0000'],
      pressureGradient: ['#1e40af', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe'],
    },
  },
  {
    id: 'dam-break',
    name: '溃坝模拟',
    description: '模拟水坝溃决场景，观察流体在突发释放时的动力学特性',
    type: 'water',
    params: {
      ...defaultParams,
      particleCount: 2000,
      viscosity: 0.01,
      stiffness: 200,
      gravity: 15,
    },
    obstacles: [
      {
        type: 'box',
        position: { x: -2, y: 0, z: 0 },
        size: { x: 0.2, y: 4, z: 6 },
      },
    ],
    initialVelocity: { x: 0, y: 0, z: 0 },
    colorScheme: {
      base: '#0284c7',
      accent: '#0891b2',
      velocityGradient: ['#0c4a6e', '#0369a1', '#0ea5e9', '#38bdf8', '#7dd3fc'],
      pressureGradient: ['#1e3a8a', '#1e40af', '#2563eb', '#3b82f6', '#60a5fa'],
    },
  },
  {
    id: 'cylinder-flow',
    name: '圆柱绕流',
    description: '流体流过圆柱障碍物，观察涡旋脱落和卡门涡街现象',
    type: 'water',
    params: {
      ...defaultParams,
      particleCount: 1800,
      viscosity: 0.02,
      stiffness: 150,
      gravity: 0,
      smoothingRadius: 0.25,
    },
    obstacles: [
      {
        type: 'cylinder',
        position: { x: 0, y: 0, z: 0 },
        size: { x: 1, y: 3, z: 1 },
      },
    ],
    initialVelocity: { x: 3, y: 0, z: 0 },
    colorScheme: {
      base: '#0891b2',
      accent: '#06b6d4',
      velocityGradient: ['#164e63', '#0e7490', '#0891b2', '#06b6d4', '#22d3ee'],
      pressureGradient: ['#082f49', '#0c4a6e', '#0369a1', '#0284c7', '#0ea5e9'],
    },
  },
  {
    id: 'viscous-honey',
    name: '粘稠蜂蜜',
    description: '高粘度流体模拟，观察蜂蜜状流体的缓慢流动特性',
    type: 'honey',
    params: {
      ...defaultParams,
      particleCount: 800,
      viscosity: 5.0,
      stiffness: 50,
      surfaceTension: 0.05,
      gravity: 5,
      damping: 0.98,
    },
    obstacles: [],
    colorScheme: {
      base: '#f59e0b',
      accent: '#fbbf24',
      velocityGradient: ['#78350f', '#92400e', '#b45309', '#d97706', '#f59e0b'],
      pressureGradient: ['#451a03', '#78350f', '#92400e', '#b45309', '#d97706'],
    },
  },
  {
    id: 'smoke-plume',
    name: '烟雾缭绕',
    description: '低密度烟雾流体模拟，观察气体扩散和浮力效应',
    type: 'smoke',
    params: {
      ...defaultParams,
      particleCount: 1200,
      viscosity: 0.1,
      restDensity: 100,
      stiffness: 10,
      surfaceTension: 0,
      gravity: -3,
      damping: 0.99,
      smoothingRadius: 0.4,
    },
    obstacles: [
      {
        type: 'box',
        position: { x: 0, y: -2.5, z: 0 },
        size: { x: 2, y: 0.2, z: 2 },
      },
    ],
    initialVelocity: { x: 0, y: 1, z: 0 },
    colorScheme: {
      base: '#6b7280',
      accent: '#9ca3af',
      velocityGradient: ['#1f2937', '#374151', '#4b5563', '#6b7280', '#9ca3af'],
      pressureGradient: ['#111827', '#1f2937', '#374151', '#4b5563', '#6b7280'],
    },
  },
  {
    id: 'multi-obstacle',
    name: '复杂流道',
    description: '流体通过多个障碍物组成的流道，观察复杂流动模式',
    type: 'water',
    params: {
      ...defaultParams,
      particleCount: 2500,
      viscosity: 0.03,
      stiffness: 180,
      gravity: 5,
      smoothingRadius: 0.25,
    },
    obstacles: [
      {
        type: 'sphere',
        position: { x: -1.5, y: -0.5, z: 0 },
        size: { x: 1, y: 1, z: 1 },
      },
      {
        type: 'sphere',
        position: { x: 1.5, y: 0.5, z: 0 },
        size: { x: 1.2, y: 1.2, z: 1.2 },
      },
      {
        type: 'box',
        position: { x: 0, y: -1.5, z: 0 },
        size: { x: 3, y: 0.3, z: 4 },
      },
    ],
    colorScheme: {
      base: '#2563eb',
      accent: '#3b82f6',
      velocityGradient: ['#1e3a8a', '#1e40af', '#2563eb', '#3b82f6', '#60a5fa'],
      pressureGradient: ['#172554', '#1e3a8a', '#1e40af', '#2563eb', '#3b82f6'],
    },
  },
];

export const getScenePreset = (id: string): ScenePreset | undefined => {
  return scenePresets.find(preset => preset.id === id);
};
