
import { TrophicLevel } from '../types';

export const trophicLevels: TrophicLevel[] = [
  {
    id: 4,
    name: 'Tertiary Consumers',
    chineseName: '三级消费者',
    energy: 10,
    energyPercent: 0.1,
    organisms: [
      { name: '狮子', emoji: '🦁', description: '顶级捕食者' },
      { name: '老鹰', emoji: '🦅', description: '天空霸主' },
      { name: '鲨鱼', emoji: '🦈', description: '海洋猎手' },
    ],
    color: '#FF6B6B',
    description: '顶级捕食者，位于食物链顶端',
  },
  {
    id: 3,
    name: 'Secondary Consumers',
    chineseName: '次级消费者',
    energy: 100,
    energyPercent: 1,
    organisms: [
      { name: '狐狸', emoji: '🦊', description: '小型食肉动物' },
      { name: '青蛙', emoji: '🐸', description: '捕食昆虫' },
      { name: '蛇', emoji: '🐍', description: '捕食小型动物' },
    ],
    color: '#4ECDC4',
    description: '食肉动物，捕食初级消费者',
  },
  {
    id: 2,
    name: 'Primary Consumers',
    chineseName: '初级消费者',
    energy: 1000,
    energyPercent: 10,
    organisms: [
      { name: '兔子', emoji: '🐰', description: '草食性动物' },
      { name: '鹿', emoji: '🦌', description: '食草哺乳动物' },
      { name: '蝴蝶', emoji: '🦋', description: '采集花蜜' },
      { name: '鱼', emoji: '🐟', description: '食用浮游生物' },
    ],
    color: '#45B7D1',
    description: '草食动物，直接食用生产者',
  },
  {
    id: 1,
    name: 'Producers',
    chineseName: '生产者',
    energy: 10000,
    energyPercent: 100,
    organisms: [
      { name: '树木', emoji: '🌳', description: '光合作用' },
      { name: '草', emoji: '🌿', description: '绿色植物' },
      { name: '藻类', emoji: '🦠', description: '水生生产者' },
      { name: '花朵', emoji: '🌸', description: '被子植物' },
    ],
    color: '#96CEB4',
    description: '通过光合作用将太阳能转化为化学能',
  },
];

export const decomposers = {
  name: 'Decomposers',
  chineseName: '分解者',
  organisms: [
    { name: '真菌', emoji: '🍄', description: '分解有机物' },
    { name: '细菌', emoji: '🦠', description: '微生物分解' },
    { name: '蚯蚓', emoji: '🪱', description: '土壤改良者' },
  ],
  color: '#8B7355',
  description: '分解动植物遗体，将养分归还土壤',
};

export const ecosystems = {
  forest: {
    name: '森林生态系统',
    description: '复杂的陆地生态系统，物种多样性高',
    background: 'from-green-900 via-green-800 to-emerald-900',
  },
  marine: {
    name: '海洋生态系统',
    description: '地球上最大的生态系统',
    background: 'from-blue-900 via-cyan-800 to-teal-900',
  },
  grassland: {
    name: '草原生态系统',
    description: '以草本植物为主的生态系统',
    background: 'from-amber-800 via-yellow-700 to-green-800',
  },
  desert: {
    name: '沙漠生态系统',
    description: '极端干旱环境下的生态系统',
    background: 'from-orange-900 via-amber-800 to-yellow-900',
  },
};
