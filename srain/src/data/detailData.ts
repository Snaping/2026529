export interface ChemReaction {
  from: string
  to: string
  equation: string
  conditions: string
  description: string
  color: string
}

export interface GeoFactorData {
  factor: string
  impact: number
  description: string
  icon: string
}

export interface EnvDataPoint {
  year: number
  phValue: number
  so2Emission: number
  noxEmission: number
  affectedArea: number
}

export interface CaseStudyData {
  region: string
  flag: string
  description: string
  phRange: string
  mainPollutant: string
  timeline: string
  measures: string[]
  color: string
}

export interface PreventionItem {
  title: string
  description: string
  icon: string
  efficiency: string
  category: string
}

export const CHEM_REACTIONS: ChemReaction[] = [
  {
    from: 'SO₂',
    to: 'H₂SO₃',
    equation: 'SO₂ + H₂O → H₂SO₃',
    conditions: '溶于水',
    description: 'SO₂溶于雨水形成亚硫酸，这是酸雨形成的第一步。亚硫酸是弱酸，但会进一步氧化为强酸。',
    color: '#ff6b35',
  },
  {
    from: 'H₂SO₃',
    to: 'H₂SO₄',
    equation: '2H₂SO₃ + O₂ → 2H₂SO₄',
    conditions: '氧化',
    description: '亚硫酸在大气中被氧化为硫酸，这是强酸，使雨水pH急剧下降。硫酸型酸雨是中国最主要的酸雨类型。',
    color: '#e74c3c',
  },
  {
    from: 'SO₂',
    to: 'H₂SO₄',
    equation: 'SO₂ + OH· → HOSO₂· → H₂SO₄',
    conditions: '光化学氧化',
    description: 'SO₂与大气中OH自由基反应，这是气相氧化路径，速率较快，是白天SO₂氧化的主要途径。',
    color: '#c8e64a',
  },
  {
    from: 'NO',
    to: 'NO₂',
    equation: '2NO + O₂ → 2NO₂',
    conditions: '氧化',
    description: 'NO在空气中迅速氧化为NO₂，NO₂呈棕红色，是城市光化学烟雾的主要成分之一。',
    color: '#ff9f43',
  },
  {
    from: 'NO₂',
    to: 'HNO₃',
    equation: 'NO₂ + OH· → HNO₃',
    conditions: '光化学氧化',
    description: 'NO₂与OH自由基反应生成硝酸，这是硝酸型酸雨的主要形成路径，在欧美地区更为常见。',
    color: '#4a9eff',
  },
  {
    from: 'NO₂',
    to: 'HNO₃',
    equation: '3NO₂ + H₂O → 2HNO₃ + NO',
    conditions: '液相反应',
    description: 'NO₂溶于水生成硝酸和NO，NO可再次氧化循环。这是夜间和阴天NO₂转化的重要路径。',
    color: '#7bb8ff',
  },
]

export const GEO_FACTORS: GeoFactorData[] = [
  {
    factor: '温度',
    impact: 85,
    description: '高温加速光化学反应速率，夏季酸雨形成速度比冬季快2-3倍。温度每升高10°C，反应速率约增加1倍。',
    icon: '🌡️',
  },
  {
    factor: '湿度',
    impact: 92,
    description: '湿度是酸雨形成的关键因素。高湿度提供更多水分子参与反应，雾天和雨天转化效率最高。',
    icon: '💧',
  },
  {
    factor: '风速',
    impact: 60,
    description: '风速影响污染物的扩散范围和停留时间。低风速有利于局地酸雨形成，高风速促进长距离传输。',
    icon: '💨',
  },
  {
    factor: '日照强度',
    impact: 78,
    description: '强日照促进光化学反应，产生更多OH自由基。白天SO₂转化速率是夜间的5-10倍。',
    icon: '☀️',
  },
  {
    factor: '地形',
    impact: 55,
    description: '盆地和山谷地形不利于污染物扩散，容易形成局地酸雨。山地迎风坡降水多，酸雨更严重。',
    icon: '⛰️',
  },
  {
    factor: '大气稳定度',
    impact: 70,
    description: '逆温层阻止污染物垂直扩散，使其在近地面积累。逆温天气下酸雨风险显著增加。',
    icon: '🔄',
  },
]

export const ENV_DATA: EnvDataPoint[] = [
  { year: 2000, phValue: 4.2, so2Emission: 1995, noxEmission: 1170, affectedArea: 285 },
  { year: 2003, phValue: 4.3, so2Emission: 2159, noxEmission: 1350, affectedArea: 290 },
  { year: 2006, phValue: 4.1, so2Emission: 2589, noxEmission: 1620, affectedArea: 310 },
  { year: 2009, phValue: 4.4, so2Emission: 2214, noxEmission: 1480, affectedArea: 260 },
  { year: 2012, phValue: 4.5, so2Emission: 2118, noxEmission: 1550, affectedArea: 230 },
  { year: 2015, phValue: 4.8, so2Emission: 1859, noxEmission: 1420, affectedArea: 195 },
  { year: 2018, phValue: 5.0, so2Emission: 1210, noxEmission: 1280, affectedArea: 150 },
  { year: 2021, phValue: 5.2, so2Emission: 890, noxEmission: 1050, affectedArea: 110 },
  { year: 2024, phValue: 5.4, so2Emission: 680, noxEmission: 880, affectedArea: 75 },
]

export const CASE_STUDIES: CaseStudyData[] = [
  {
    region: '中国南方酸雨区',
    flag: '🇨🇳',
    description: '以重庆、贵阳为中心的中国西南酸雨区，曾是中国酸雨最严重区域，以硫酸型酸雨为主。',
    phRange: '3.5 - 4.5',
    mainPollutant: 'SO₂（燃煤为主）',
    timeline: '1980s起恶化 → 2000s达峰值 → 2010s逐步改善',
    measures: ['燃煤脱硫技术', '清洁能源替代', '排放总量控制', '酸雨控制区划定'],
    color: '#ff6b35',
  },
  {
    region: '北欧酸雨区',
    flag: '🇸🇪🇳🇴',
    description: '瑞典和挪威南部受英国及欧洲大陆污染物长距离传输影响，湖泊酸化严重，大量鱼类消失。',
    phRange: '4.0 - 4.8',
    mainPollutant: 'SO₂ + NOx（跨国传输）',
    timeline: '1960s发现 → 1970s恶化 → 1990s公约签订后改善',
    measures: ['欧洲远程越境大气污染公约', '脱硫脱硝技术', '低硫燃料推广', '国际合作机制'],
    color: '#4a9eff',
  },
  {
    region: '北美东北部',
    flag: '🇺🇸🇨🇦',
    description: '美国东北部和加拿大东南部受中西部工业区排放影响，阿迪朗达克山脉数百湖泊酸化。',
    phRange: '4.2 - 5.0',
    mainPollutant: 'SO₂ + NOx（工业排放）',
    timeline: '1970s严重 → 1990年清洁空气法 → 持续改善',
    measures: ['清洁空气法修正案', '排放交易制度', '烟气脱硫技术', '跨州协作机制'],
    color: '#c8e64a',
  },
]

export const PREVENTION_ITEMS: PreventionItem[] = [
  {
    title: '烟气脱硫',
    description: '采用石灰石-石膏湿法脱硫技术，在烟气排放前去除SO₂，脱硫效率可达95%以上。',
    icon: '🏭',
    efficiency: '95%',
    category: '末端治理',
  },
  {
    title: '烟气脱硝',
    description: '选择性催化还原(SCR)技术，将NOx还原为N₂和H₂O，是目前最有效的脱硝方法。',
    icon: '⚗️',
    efficiency: '90%',
    category: '末端治理',
  },
  {
    title: '清洁能源替代',
    description: '发展风能、太阳能、水电等清洁能源，从源头减少化石燃料消耗和污染物排放。',
    icon: '☀️',
    efficiency: '源头减排',
    category: '源头控制',
  },
  {
    title: '煤炭洗选',
    description: '通过物理方法洗选煤炭，降低含硫量。洗选可去除煤中40%-90%的硫分。',
    icon: '⛏️',
    efficiency: '40-90%',
    category: '源头控制',
  },
  {
    title: '机动车尾气净化',
    description: '三元催化转化器可将汽车尾气中CO、HC和NOx同时转化为无害物质。',
    icon: '🚗',
    efficiency: '85%',
    category: '末端治理',
  },
  {
    title: '国际合作',
    description: '通过国际公约和区域合作机制，共同应对酸雨等跨国环境问题。',
    icon: '🤝',
    efficiency: '系统性',
    category: '政策管理',
  },
]
