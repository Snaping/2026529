
import { EvolutionPeriod } from '../types';

export const evolutionPeriods: EvolutionPeriod[] = [
  {
    id: 1,
    periodName: '太古宙',
    era: '太古代',
    timeRange: '40亿 - 25亿年前',
    description: '地球早期生命起源阶段，只有最原始的生命形式',
    keyEvents: [
      '原核生物出现',
      '光合作用开始',
      '大气中氧气积累',
    ],
    foodChain: [
      '厌氧细菌 → 化能自养菌',
    ],
  },
  {
    id: 2,
    periodName: '元古宙',
    era: '元古代',
    timeRange: '25亿 - 5.41亿年前',
    description: '真核生物出现，多细胞生命开始演化',
    keyEvents: [
      '真核生物出现',
      '多细胞生物演化',
      '有性生殖出现',
    ],
    foodChain: [
      '蓝藻 → 原生动物',
    ],
  },
  {
    id: 3,
    periodName: '寒武纪',
    era: '古生代',
    timeRange: '5.41亿 - 4.85亿年前',
    description: '寒武纪生命大爆发，几乎所有现代动物门类同时出现',
    keyEvents: [
      '寒武纪生命大爆发',
      '三叶虫繁盛',
      '复杂生态系统形成',
    ],
    foodChain: [
      '藻类 → 浮游动物 → 三叶虫 → 奇虾',
    ],
  },
  {
    id: 4,
    periodName: '奥陶纪',
    era: '古生代',
    timeRange: '4.85亿 - 4.44亿年前',
    description: '海洋生物多样性达到高峰，鱼类出现',
    keyEvents: [
      '无脊椎动物繁盛',
      '最早的鱼类出现',
      '珊瑚礁形成',
    ],
    foodChain: [
      '海藻 → 腕足动物 → 头足类 → 板足鲎',
    ],
  },
  {
    id: 5,
    periodName: '志留纪',
    era: '古生代',
    timeRange: '4.44亿 - 4.19亿年前',
    description: '植物开始登陆，节肢动物紧随其后',
    keyEvents: [
      '维管植物登陆',
      '节肢动物登陆',
      '有颌鱼类出现',
    ],
    foodChain: [
      '陆生植物 → 节肢动物 → 鱼类',
    ],
  },
  {
    id: 6,
    periodName: '泥盆纪',
    era: '古生代',
    timeRange: '4.19亿 - 3.59亿年前',
    description: '鱼类时代，两栖动物出现，森林形成',
    keyEvents: [
      '鱼类繁盛',
      '两栖动物登陆',
      '最早的森林出现',
    ],
    foodChain: [
      '蕨类植物 → 昆虫 → 两栖动物 → 肉鳍鱼类',
    ],
  },
  {
    id: 7,
    periodName: '石炭纪',
    era: '古生代',
    timeRange: '3.59亿 - 2.99亿年前',
    description: '巨型昆虫时代，煤炭森林形成',
    keyEvents: [
      '巨型节肢动物',
      '爬行动物出现',
      '大规模煤炭形成',
    ],
    foodChain: [
      '石松类 → 巨型蜻蜓 → 两栖动物 → 早期爬行动物',
    ],
  },
  {
    id: 8,
    periodName: '二叠纪',
    era: '古生代',
    timeRange: '2.99亿 - 2.52亿年前',
    description: '盘古大陆形成，二叠纪大灭绝',
    keyEvents: [
      '盘古大陆形成',
      '似哺乳爬行动物繁盛',
      '地球历史上最大灭绝事件',
    ],
    foodChain: [
      '裸子植物 → 植食性爬行动物 → 肉食性盘龙类',
    ],
  },
  {
    id: 9,
    periodName: '三叠纪',
    era: '中生代',
    timeRange: '2.52亿 - 2.01亿年前',
    description: '恐龙时代开始，哺乳动物出现',
    keyEvents: [
      '恐龙出现',
      '最早的哺乳动物',
      '爬行动物回归海洋',
    ],
    foodChain: [
      '苏铁 → 植食恐龙 → 肉食恐龙',
    ],
  },
  {
    id: 10,
    periodName: '侏罗纪',
    era: '中生代',
    timeRange: '2.01亿 - 1.45亿年前',
    description: '恐龙鼎盛时期，鸟类出现',
    keyEvents: [
      '巨型蜥脚类恐龙',
      '始祖鸟出现',
      '大陆开始分裂',
    ],
    foodChain: [
      '裸子植物 → 蜥脚类恐龙 → 兽脚类恐龙',
    ],
  },
  {
    id: 11,
    periodName: '白垩纪',
    era: '中生代',
    timeRange: '1.45亿 - 6600万年前',
    description: '恐龙灭绝，被子植物出现',
    keyEvents: [
      '被子植物繁盛',
      '暴龙等大型兽脚类',
      'K-T灭绝事件',
    ],
    foodChain: [
      '被子植物 → 鸭嘴龙 → 霸王龙',
    ],
  },
  {
    id: 12,
    periodName: '古近纪',
    era: '新生代',
    timeRange: '6600万 - 2300万年前',
    description: '哺乳动物时代开始',
    keyEvents: [
      '哺乳动物辐射演化',
      '灵长类出现',
      '鲸类回到海洋',
    ],
    foodChain: [
      '被子植物 → 早期有蹄类 → 肉齿类',
    ],
  },
  {
    id: 13,
    periodName: '新近纪',
    era: '新生代',
    timeRange: '2300万 - 260万年前',
    description: '现代哺乳动物出现，人类祖先诞生',
    keyEvents: [
      '草原扩张',
      '人科动物出现',
      '气候变冷',
    ],
    foodChain: [
      '草本植物 → 马/羚羊 → 剑齿虎',
    ],
  },
  {
    id: 14,
    periodName: '第四纪',
    era: '新生代',
    timeRange: '260万年前 - 至今',
    description: '人类时代，冰河时期交替',
    keyEvents: [
      '多次冰期',
      '智人出现',
      '人类文明发展',
    ],
    foodChain: [
      '植物 → 植食动物 → 大型食肉动物 → 人类',
    ],
  },
];
