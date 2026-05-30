import { TrilobiteMorphology } from '@/types';

export const TRILOBITE_DATA: TrilobiteMorphology[] = [
  {
    periodId: 'cambrian',
    speciesName: 'Olenellus',
    speciesCN: '小油节虫',
    bodyLength: 80,
    bodyWidth: 35,
    cephalonShape: 'semicircular',
    thoraxSegments: 15,
    pygidiumSize: 8,
    spineLength: 40,
    eyeSize: 12,
    svgPath: 'M50,10 L70,30 L65,60 L75,90 L60,100 L50,95 L40,100 L25,90 L35,60 L30,30 Z',
    features: [
      '原始的半圆形头甲',
      '较多的胸节数量',
      '小型尾甲',
      '发达的颊刺'
    ],
    evolutionReason: '寒武纪初期环境温和，三叶虫刚出现，形态原始简单，以适应浅海环境'
  },
  {
    periodId: 'ordovician',
    speciesName: 'Asaphus',
    speciesCN: '栉虫',
    bodyLength: 100,
    bodyWidth: 45,
    cephalonShape: 'rounded',
    thoraxSegments: 8,
    pygidiumSize: 25,
    spineLength: 15,
    eyeSize: 18,
    svgPath: 'M50,5 L75,25 L78,55 L80,85 L65,95 L50,90 L35,95 L20,85 L22,55 L25,25 Z',
    features: [
      '体型增大',
      '尾甲明显增大',
      '胸节减少',
      '眼柄拉长'
    ],
    evolutionReason: '奥陶纪氧气含量上升，食物充足，体型增大；同时捕食者增加，需要更大尾甲游泳逃生'
  },
  {
    periodId: 'silurian',
    speciesName: 'Calymene',
    speciesCN: '隐头虫',
    bodyLength: 70,
    bodyWidth: 38,
    cephalonShape: 'quadrate',
    thoraxSegments: 13,
    pygidiumSize: 22,
    spineLength: 10,
    eyeSize: 10,
    svgPath: 'M50,15 L72,32 L70,58 L72,82 L58,92 L50,88 L42,92 L28,82 L30,58 L28,32 Z',
    features: [
      '紧凑的体型',
      '能卷曲成球防御',
      '发达的轴叶',
      '表面瘤点装饰'
    ],
    evolutionReason: '志留纪经历奥陶纪末大灭绝后复苏，捕食压力增大，演化出卷曲防御能力'
  },
  {
    periodId: 'devonian',
    speciesName: 'Phacops',
    speciesCN: '镜眼虫',
    bodyLength: 65,
    bodyWidth: 40,
    cephalonShape: 'subtriangular',
    thoraxSegments: 11,
    pygidiumSize: 28,
    spineLength: 5,
    eyeSize: 20,
    svgPath: 'M50,8 L70,28 L72,55 L68,80 L55,92 L50,88 L45,92 L32,80 L28,55 L30,28 Z',
    features: [
      '巨大的复眼',
      '头甲下凹',
      '分叶的尾甲',
      '光滑的外壳'
    ],
    evolutionReason: '泥盆纪海洋生态复杂，鱼类崛起，视力提升是重要的生存优势，尾甲更发达便于快速游泳'
  },
  {
    periodId: 'carboniferous',
    speciesName: 'Griffithides',
    speciesCN: '格里菲斯虫',
    bodyLength: 55,
    bodyWidth: 32,
    cephalonShape: 'oval',
    thoraxSegments: 9,
    pygidiumSize: 30,
    spineLength: 8,
    eyeSize: 8,
    svgPath: 'M50,18 L68,35 L66,58 L65,80 L55,90 L50,87 L45,90 L35,80 L34,58 L32,35 Z',
    features: [
      '小型化趋势',
      '光滑的外壳',
      '眼睛缩小',
      '尾甲与头甲近等'
    ],
    evolutionReason: '石炭纪海洋环境变化，竞争加剧，三叶虫开始衰退，向小型化、底栖生活演化'
  },
  {
    periodId: 'permian',
    speciesName: 'Ditomopyge',
    speciesCN: '双切尾虫',
    bodyLength: 45,
    bodyWidth: 28,
    cephalonShape: 'semicircular',
    thoraxSegments: 10,
    pygidiumSize: 35,
    spineLength: 3,
    eyeSize: 6,
    svgPath: 'M50,22 L65,38 L63,58 L60,78 L52,88 L50,85 L48,88 L40,78 L37,58 L35,38 Z',
    features: [
      '体型更小',
      '眼睛极度退化',
      '宽大的尾甲',
      '表面光滑'
    ],
    evolutionReason: '二叠纪环境恶化，海洋缺氧，三叶虫走向灭绝前最后的形态，适应低氧、低光照的深水环境'
  }
];

export const getTrilobiteByPeriod = (periodId: string): TrilobiteMorphology | undefined => {
  return TRILOBITE_DATA.find(t => t.periodId === periodId);
};
