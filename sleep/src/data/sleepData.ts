import { SleepStage } from '../types/sleep';

export const sleepStages: SleepStage[] = [
  {
    id: 'wake',
    name: 'Wake',
    nameCn: '清醒',
    duration: 0,
    color: '#fbbf24',
    description: '清醒状态，大脑活跃，意识清晰。',
    brainWaves: {
      delta: { amplitude: 5, frequency: 2 },
      theta: { amplitude: 15, frequency: 5 },
      alpha: { amplitude: 40, frequency: 10 },
      beta: { amplitude: 70, frequency: 20 },
    },
    eyeMovement: {
      type: 'rapid',
      speed: 3,
      range: 40,
    },
    dreamInfo: {
      hasDreams: false,
      dreamType: '无',
      characteristics: [],
      analysis: '清醒状态下没有梦境活动。大脑处于活跃的Beta波状态，处理外部感官信息。',
      psychologicalMeaning: '意识清醒，能控制思维和行为，进行逻辑思考和决策。',
    },
  },
  {
    id: 'n1',
    name: 'N1',
    nameCn: '入睡期',
    duration: 5,
    color: '#60a5fa',
    description: '浅睡阶段，意识开始模糊，容易被唤醒。',
    brainWaves: {
      delta: { amplitude: 10, frequency: 2 },
      theta: { amplitude: 35, frequency: 6 },
      alpha: { amplitude: 50, frequency: 9 },
      beta: { amplitude: 30, frequency: 15 },
    },
    eyeMovement: {
      type: 'slow',
      speed: 1,
      range: 20,
    },
    dreamInfo: {
      hasDreams: true,
      dreamType: '睡前幻觉',
      characteristics: ['碎片化', '画面感强', '持续时间短'],
      analysis: 'N1阶段可能出现临睡幻觉，这些是介于清醒和睡眠之间的奇异感知体验。常见的有坠落感、漂浮感，或者看到闪光、听到模糊的声音。',
      psychologicalMeaning: '这是大脑从清醒向睡眠过渡的标志，意识的过滤机制开始放松，允许一些潜意识内容浮现。',
    },
  },
  {
    id: 'n2',
    name: 'N2',
    nameCn: '浅睡期',
    duration: 25,
    color: '#3b82f6',
    description: '轻睡阶段，呼吸心率减慢，体温下降。',
    brainWaves: {
      delta: { amplitude: 20, frequency: 2 },
      theta: { amplitude: 55, frequency: 6 },
      alpha: { amplitude: 25, frequency: 8 },
      beta: { amplitude: 10, frequency: 12 },
    },
    eyeMovement: {
      type: 'still',
      speed: 0.3,
      range: 5,
    },
    dreamInfo: {
      hasDreams: true,
      dreamType: '思维型梦境',
      characteristics: ['更像思考', '情节简单', '与日常相关'],
      analysis: 'N2阶段的梦境通常比较平淡，类似于日常的思考活动。这个阶段出现睡眠纺锤波和K复合波，是睡眠的重要组成部分。',
      psychologicalMeaning: '大脑在这个阶段处理日间记忆，进行信息巩固。梦境内容常常与日间经历相关，反映了大脑的信息处理过程。',
    },
  },
  {
    id: 'n3',
    name: 'N3',
    nameCn: '深睡期',
    duration: 20,
    color: '#1d4ed8',
    description: '深睡阶段，身体修复，生长激素分泌。',
    brainWaves: {
      delta: { amplitude: 80, frequency: 1.5 },
      theta: { amplitude: 30, frequency: 4 },
      alpha: { amplitude: 10, frequency: 7 },
      beta: { amplitude: 5, frequency: 10 },
    },
    eyeMovement: {
      type: 'none',
      speed: 0,
      range: 0,
    },
    dreamInfo: {
      hasDreams: true,
      dreamType: '深沉梦境',
      characteristics: ['难以回忆', '概念性强', '情绪强烈'],
      analysis: 'N3深睡阶段的梦境较少被记住，但如果在这个阶段被唤醒，可能会报告一些非常深刻、情绪化的梦境意象。内容通常比较模糊，但感觉非常真实。',
      psychologicalMeaning: '深睡期的梦境可能与最深层的心理处理有关。这个阶段对于身体恢复和情绪调节至关重要，梦境可能反映了深层的情感状态。',
    },
  },
  {
    id: 'rem',
    name: 'REM',
    nameCn: '快速眼动',
    duration: 15,
    color: '#9d4edd',
    description: 'REM睡眠，大脑活跃，梦境生动，眼球快速运动。',
    brainWaves: {
      delta: { amplitude: 10, frequency: 2 },
      theta: { amplitude: 40, frequency: 6 },
      alpha: { amplitude: 45, frequency: 10 },
      beta: { amplitude: 50, frequency: 18 },
    },
    eyeMovement: {
      type: 'rapid',
      speed: 6,
      range: 50,
    },
    dreamInfo: {
      hasDreams: true,
      dreamType: '生动梦境',
      characteristics: ['故事性强', '视觉丰富', '荒诞离奇', '情绪强烈'],
      analysis: 'REM睡眠是梦境最活跃的阶段。此时大脑活动与清醒时相似，但身体处于麻痹状态（睡眠麻痹）。梦境通常有完整的故事情节，视觉画面栩栩如生，可能包含荒诞的元素。',
      psychologicalMeaning: '根据弗洛伊德理论，REM梦境是潜意识愿望的满足。现代研究认为REM睡眠对情绪调节、记忆整合和创造性思维都非常重要。梦境中的荒诞元素可能是大脑在尝试建立新的神经连接。',
    },
  },
];

export const brainWaveColors: Record<string, string> = {
  delta: '#ef4444',
  theta: '#f59e0b',
  alpha: '#10b981',
  beta: '#3b82f6',
};

export const brainWaveLabels: Record<string, string> = {
  delta: 'Delta (δ)',
  theta: 'Theta (θ)',
  alpha: 'Alpha (α)',
  beta: 'Beta (β)',
};

export const brainWaveDescriptions: Record<string, string> = {
  delta: '1-4 Hz - 深睡眠，恢复性睡眠',
  theta: '4-8 Hz - 浅睡、冥想、困倦',
  alpha: '8-13 Hz - 放松清醒、闭眼休息',
  beta: '13-30 Hz - 清醒活跃、思考、焦虑',
};

export const totalCycleTime = sleepStages.reduce((sum, stage) => sum + stage.duration, 0);
