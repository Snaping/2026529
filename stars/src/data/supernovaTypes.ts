import { SupernovaType } from '../types';

export const supernovaTypes: SupernovaType[] = [
  {
    id: 'type-ii',
    name: 'Type II Supernova',
    chineseName: 'II 型超新星（核心塌缩型）',
    description: '大质量恒星（>8倍太阳质量）生命终结时发生的剧烈爆炸。当核心耗尽核燃料后，无法抵抗引力，发生塌缩并触发爆炸。',
    progenitorStar: '大质量恒星 (8-25+ M☉)',
    mechanism: '核心塌缩 + 中微子驱动',
    peakLuminosity: '~10^43 erg/s',
    duration: '光变曲线持续约100天',
    spectrum: '含有氢线，显示强烈的 Balmer 系列',
    remnants: '中子星或黑洞',
    color: {
      core: '#00d4ff',
      shockwave: '#ff6b35',
      ejecta: '#ffaa00'
    },
    particleCount: {
      core: 5000,
      shockwave: 3000,
      ejecta: 15000
    }
  },
  {
    id: 'type-ia',
    name: 'Type Ia Supernova',
    chineseName: 'Ia 型超新星（热核爆炸型）',
    description: '白矮星吸积伴星物质达到钱德拉塞卡极限（~1.44倍太阳质量）时发生的热核爆炸。整颗恒星被完全炸毁。',
    progenitorStar: '白矮星 + 伴星双星系统',
    mechanism: '热核失控爆炸',
    peakLuminosity: '~3×10^43 erg/s',
    duration: '标准光变曲线，约20天达到峰值',
    spectrum: '无氢线，含有强硅吸收线',
    remnants: '无残留天体，完全炸碎',
    color: {
      core: '#ffffff',
      shockwave: '#00ffff',
      ejecta: '#ffff00'
    },
    particleCount: {
      core: 8000,
      shockwave: 5000,
      ejecta: 20000
    }
  },
  {
    id: 'type-ib',
    name: 'Type Ib Supernova',
    chineseName: 'Ib 型超新星（富氦型）',
    description: '大质量沃尔夫-拉叶星失去外层氢包层后发生的核心塌缩爆炸。光谱显示强烈的氦线。',
    progenitorStar: '沃尔夫-拉叶星 (失去氢包层)',
    mechanism: '核心塌缩，外层已被剥离',
    peakLuminosity: '~10^43 erg/s',
    duration: '与 II 型相似但光变更快',
    spectrum: '无氢线，有强氦线',
    remnants: '黑洞或中子星',
    color: {
      core: '#ff8800',
      shockwave: '#ff4400',
      ejecta: '#ffcc00'
    },
    particleCount: {
      core: 4000,
      shockwave: 2500,
      ejecta: 12000
    }
  },
  {
    id: 'type-ic',
    name: 'Type Ic Supernova',
    chineseName: 'Ic 型超新星（贫氢氦型）',
    description: '最极端的核心塌缩超新星，恒星失去了氢和氦包层。常与长伽马射线暴相关联。',
    progenitorStar: '极高质量恒星 (>30 M☉) 完全剥离包层',
    mechanism: '核心塌缩，可能产生相对论性喷流',
    peakLuminosity: '~10^43 erg/s (部分极亮)',
    duration: '与 Ib 型相似',
    spectrum: '氢线和氦线都很弱或缺失',
    remnants: '黑洞（可能伴随伽马暴）',
    color: {
      core: '#9d4edd',
      shockwave: '#7b2cbf',
      ejecta: '#c77dff'
    },
    particleCount: {
      core: 6000,
      shockwave: 4000,
      ejecta: 18000
    }
  }
];

export const defaultSupernovaType = supernovaTypes[0];
