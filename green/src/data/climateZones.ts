import { ClimateZone } from '../types/climate';

export const climateZones: ClimateZone[] = [
  {
    id: 'equatorial',
    name: '赤道雨林带',
    nameEn: 'Equatorial Rainforest',
    latitudeRange: { min: -10, max: 10 },
    color: '#166534',
    avgTemperature: { min: 25, max: 28 },
    avgPrecipitation: { min: 2000, max: 4000 },
    icon: '🌴',
    description: '赤道雨林带是地球上生物多样性最丰富的区域，终年高温多雨，孕育了地球上最复杂的生态系统。',
    vegetation: {
      mainTypes: ['热带雨林', '季雨林'],
      characteristicPlants: ['望天树', '榕树', '棕榈', '兰花', '蕨类植物'],
      canopyDensity: 0.9,
      averageHeight: 45,
      biodiversityIndex: 95
    },
    climate: {
      seasons: ['全年高温多雨'],
      humidity: '80-90%',
      sunlight: '强烈但被树冠遮蔽',
      windPattern: '赤道无风带'
    },
    representativeAreas: ['亚马逊盆地', '刚果盆地', '东南亚群岛', '新几内亚岛'],
    analysis: {
      climateFactors: ['赤道低压带控制', '太阳高度角大', '对流雨频繁'],
      ecologicalValue: '地球之肺，碳汇能力最强，生物基因库',
      humanImpact: '森林砍伐、农业扩张、采矿活动导致严重破坏',
      conservationStatus: '濒危'
    }
  },
  {
    id: 'tropical-savanna',
    name: '热带草原带',
    nameEn: 'Tropical Savanna',
    latitudeRange: { min: 10, max: 20 },
    color: '#84cc16',
    avgTemperature: { min: 24, max: 30 },
    avgPrecipitation: { min: 500, max: 1500 },
    icon: '🦓',
    description: '热带草原带以干湿季分明为特征，广阔的草原上散布着孤立的树木，是大型草食动物的家园。',
    vegetation: {
      mainTypes: ['稀树草原', '灌木丛'],
      characteristicPlants: ['金合欢', '猴面包树', '禾本科草类', '含羞草'],
      canopyDensity: 0.3,
      averageHeight: 12,
      biodiversityIndex: 70
    },
    climate: {
      seasons: ['湿季', '干季'],
      humidity: '50-70%',
      sunlight: '充足',
      windPattern: '信风影响'
    },
    representativeAreas: ['非洲撒哈拉以南', '巴西高原', '澳大利亚北部', '委内瑞拉'],
    analysis: {
      climateFactors: ['赤道低压与副高交替控制', '信风带来季节性降水'],
      ecologicalValue: '维持大型哺乳动物种群，促进养分循环',
      humanImpact: '过度放牧、农业开垦、野生动物数量下降',
      conservationStatus: '脆弱'
    }
  },
  {
    id: 'desert',
    name: '热带荒漠带',
    nameEn: 'Tropical Desert',
    latitudeRange: { min: 20, max: 30 },
    color: '#fbbf24',
    avgTemperature: { min: 15, max: 45 },
    avgPrecipitation: { min: 0, max: 250 },
    icon: '🏜️',
    description: '热带荒漠带是地球上最干旱的地区，极端的温度变化和稀少的降水造就了独特的耐旱生态系统。',
    vegetation: {
      mainTypes: ['荒漠植被', '多肉植物'],
      characteristicPlants: ['仙人掌', '骆驼刺', '梭梭', '柽柳', '芦荟'],
      canopyDensity: 0.1,
      averageHeight: 2,
      biodiversityIndex: 30
    },
    climate: {
      seasons: ['夏季酷热', '冬季温和'],
      humidity: '20-40%',
      sunlight: '极强',
      windPattern: '副热带高压控制'
    },
    representativeAreas: ['撒哈拉沙漠', '阿拉伯沙漠', '澳大利亚沙漠', '阿塔卡马沙漠'],
    analysis: {
      climateFactors: ['副热带高压持续控制', '下沉气流抑制降水形成'],
      ecologicalValue: '极端环境生物研究价值，矿产资源丰富',
      humanImpact: '水资源开采、城市化、旅游开发',
      conservationStatus: '相对稳定'
    }
  },
  {
    id: 'mediterranean',
    name: '地中海气候带',
    nameEn: 'Mediterranean Climate',
    latitudeRange: { min: 30, max: 40 },
    color: '#22c55e',
    avgTemperature: { min: 10, max: 28 },
    avgPrecipitation: { min: 300, max: 1000 },
    icon: '🍋',
    description: '地中海气候带以夏季干燥炎热、冬季温和多雨为特征，孕育了适应夏季干旱的独特植被类型。',
    vegetation: {
      mainTypes: ['常绿硬叶林', '灌木丛'],
      characteristicPlants: ['橄榄树', '葡萄藤', '月桂树', '松树', '迷迭香'],
      canopyDensity: 0.6,
      averageHeight: 15,
      biodiversityIndex: 75
    },
    climate: {
      seasons: ['夏季炎热干燥', '冬季温和多雨'],
      humidity: '50-70%',
      sunlight: '充足',
      windPattern: '西风带与副高交替控制'
    },
    representativeAreas: ['地中海沿岸', '加州', '智利中部', '南非开普敦', '澳大利亚西南部'],
    analysis: {
      climateFactors: ['副高夏季控制，冬季西风带影响', '洋流调节沿海气候'],
      ecologicalValue: '独特的硬叶林生态系统，农业价值高',
      humanImpact: '长期农业开发、城市化、森林火灾增加',
      conservationStatus: '受威胁'
    }
  },
  {
    id: 'temperate-forest',
    name: '温带落叶阔叶林带',
    nameEn: 'Temperate Deciduous Forest',
    latitudeRange: { min: 40, max: 50 },
    color: '#0ea5e9',
    avgTemperature: { min: -5, max: 25 },
    avgPrecipitation: { min: 700, max: 1500 },
    icon: '🍁',
    description: '温带落叶阔叶林带四季分明，树木在冬季落叶以适应寒冷，是人类文明发展的重要区域。',
    vegetation: {
      mainTypes: ['落叶阔叶林', '混交林'],
      characteristicPlants: ['橡树', '枫树', '山毛榉', '椴树', '桦树'],
      canopyDensity: 0.75,
      averageHeight: 25,
      biodiversityIndex: 80
    },
    climate: {
      seasons: ['春', '夏', '秋', '冬'],
      humidity: '60-80%',
      sunlight: '中等',
      windPattern: '西风带影响'
    },
    representativeAreas: ['中国东部', '美国东部', '西欧', '日本', '朝鲜半岛'],
    analysis: {
      climateFactors: ['西风带控制', '海洋性气候影响', '季风环流'],
      ecologicalValue: '高生产力，土壤肥沃，木材资源丰富',
      humanImpact: '大面积农田开垦、城市扩张、原始林所剩无几',
      conservationStatus: '严重受威胁'
    }
  },
  {
    id: 'taiga',
    name: '亚寒带针叶林带',
    nameEn: 'Boreal Forest (Taiga)',
    latitudeRange: { min: 50, max: 66 },
    color: '#6366f1',
    avgTemperature: { min: -30, max: 20 },
    avgPrecipitation: { min: 300, max: 800 },
    icon: '🌲',
    description: '亚寒带针叶林带是地球上最大的陆地生态系统，冬季漫长严寒，夏季短暂凉爽，以针叶树种为主。',
    vegetation: {
      mainTypes: ['针叶林', '泰加林'],
      characteristicPlants: ['云杉', '冷杉', '松树', '落叶松', '苔藓'],
      canopyDensity: 0.7,
      averageHeight: 20,
      biodiversityIndex: 55
    },
    climate: {
      seasons: ['冬季漫长严寒', '夏季短暂凉爽'],
      humidity: '60-75%',
      sunlight: '夏季极昼，冬季极夜',
      windPattern: '极地东风带'
    },
    representativeAreas: ['西伯利亚', '加拿大北部', '斯堪的纳维亚', '阿拉斯加'],
    analysis: {
      climateFactors: ['极地气团控制', '大陆性气候显著', '永久冻土层'],
      ecologicalValue: '全球重要碳汇，木材资源，维持气候稳定',
      humanImpact: '林业开采、石油天然气开发、气候变化影响',
      conservationStatus: '相对完好但面临压力'
    }
  },
  {
    id: 'tundra',
    name: '苔原带',
    nameEn: 'Tundra',
 latitudeRange: { min: 66, max: 80 },
    color: '#a5f3fc',
    avgTemperature: { min: -40, max: 10 },
    avgPrecipitation: { min: 150, max: 350 },
    icon: '❄️',
    description: '苔原带位于北极圈附近，永久冻土层限制了树木生长，只有低矮的苔藓、地衣和灌木能够生存。',
    vegetation: {
      mainTypes: ['苔原', '冻原'],
      characteristicPlants: ['苔藓', '地衣', '低矮灌木', '耐寒草本', '北极罂粟'],
      canopyDensity: 0.4,
      averageHeight: 0.3,
      biodiversityIndex: 35
    },
    climate: {
      seasons: ['冬季极夜', '夏季极昼'],
      humidity: '70-90%',
      sunlight: '变化极大',
      windPattern: '极地高压控制'
    },
    representativeAreas: ['北极圈沿岸', '格陵兰岛', '阿拉斯加北部', '西伯利亚北部'],
    analysis: {
      climateFactors: ['北极高压控制', '极昼极夜现象', '永久冻土'],
      ecologicalValue: '候鸟繁殖地，冻土碳储存，气候变化指示器',
      humanImpact: '气候变化影响显著、矿产开发、石油钻探',
      conservationStatus: '脆弱且快速变化'
    }
  },
  {
    id: 'polar-ice',
    name: '极地冰原带',
    nameEn: 'Polar Ice Cap',
    latitudeRange: { min: 80, max: 90 },
    color: '#f0f9ff',
    avgTemperature: { min: -60, max: -10 },
    avgPrecipitation: { min: 0, max: 100 },
    icon: '🧊',
    description: '极地冰原带是地球上最寒冷的地区，终年被冰雪覆盖，几乎没有高等植物生存，只有微生物在极端环境中繁衍。',
    vegetation: {
      mainTypes: ['几乎无植被'],
      characteristicPlants: ['冰藻', '雪地微生物', '蓝细菌'],
      canopyDensity: 0.05,
      averageHeight: 0,
      biodiversityIndex: 10
    },
    climate: {
      seasons: ['全年严寒'],
      humidity: '40-60%',
      sunlight: '半年极昼半年极夜',
      windPattern: '下降风强烈'
    },
    representativeAreas: ['南极大陆', '格陵兰冰盖', '北极海冰'],
    analysis: {
      climateFactors: ['太阳高度角极小', '冰雪反照率反馈', '极地涡旋'],
      ecologicalValue: '气候调节器，海平面稳定器，极端生物研究',
      humanImpact: '全球变暖导致冰盖融化、海平面上升',
      conservationStatus: '临界状态'
    }
  }
];

export const getClimateZoneById = (id: string): ClimateZone | undefined => {
  return climateZones.find(zone => zone.id === id);
};

export const getClimateZonesByLatitude = (latitude: number): ClimateZone[] => {
  const absLat = Math.abs(latitude);
  return climateZones.filter(zone => 
    absLat >= zone.latitudeRange.min && absLat < zone.latitudeRange.max
  );
};
