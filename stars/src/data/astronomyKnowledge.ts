import { AstronomyTopic } from '../types';

export const astronomyTopics: AstronomyTopic[] = [
  {
    id: 'core-collapse',
    title: '核心塌缩机制',
    category: 'mechanism',
    content: '核心塌缩是大质量恒星生命终结的关键过程。当恒星核心的核聚变停止产生能量，无法抵抗引力时，核心在不到一秒钟内塌缩到史瓦西半径，形成中子星或黑洞。塌缩的外层物质撞击到坚硬的核心表面，产生向外传播的激波。',
    keyPoints: [
      '核心密度达到原子核密度 (≈2×10^14 g/cm³',
      '塌缩速度可达每秒7万公里',
      '引力势能转化为中微子辐射',
      '99%的能量以中微子形式释放'
    ],
    relatedTopics: ['neutrino-drive', 'neutron-star', 'black-hole'],
    imageHint: '核心塌缩示意图'
  },
  {
    id: 'neutrino-drive',
    title: '中微子驱动爆炸',
    category: 'mechanism',
    content: '中微子在超新星爆发的真正能量来源。虽然中微子与物质的相互作用极其微弱，但在超新星核心产生的中微子通量如此巨大，即使只有1%的中微子被吸收，就足以驱动外层物质以每秒数万公里的速度向外抛射。',
    keyPoints: [
      '总能量释放: ~10^53 erg',
      '中微子持续发射时间: 10^58 每秒',
      '中微子温度: 500-1000亿度',
      '仅0.1%的中微子能量即可驱动爆炸'
    ],
    relatedTopics: ['core-collapse', 'shockwave'],
    imageHint: '中微子驱动示意图'
  },
  {
    id: 'shockwave',
    title: '激波传播与爆发',
    category: 'reaction',
    content: '当塌缩物质撞击到中子星核心时，产生的反弹激波以每秒3万公里的速度向外传播。激波加热外层物质，使其温度升高到数十亿度，触发新一轮核聚变，产生重元素。',
    keyPoints: [
      '激波初始速度: ~30,000 km/s',
      '激波突破光球层需要几小时',
      '突破后产生可见光爆发',
      '温度可达100亿度'
    ],
    relatedTopics: ['core-collapse', 'nucleosynthesis'],
    imageHint: '激波传播图'
  },
  {
    id: 'nucleosynthesis',
    title: '重元素合成',
    category: 'significance',
    content: '超新星爆发是宇宙中重元素的主要来源。比铁重的元素（如金、银、铀等）只能在超新星爆发的极端条件下通过快速中子俘获过程（r-过程）合成。我们身体中的重元素都来自远古超新星爆发。',
    keyPoints: [
      '铁之前元素由恒星内部合成',
      '金、铂、铀等由r-过程合成',
      'r-过程发生在激波经过的富中子环境',
      '太阳系物质被抛射到星际空间'
    ],
    relatedTopics: ['shockwave', 'stellar-dust'],
    imageHint: '元素周期表与超新星'
  },
  {
    id: 'type-ia-standard-candle',
    title: 'Ia型超新星作为标准烛光',
    category: 'significance',
    content: 'Ia型超新星由于其峰值亮度极其一致，使其成为测量宇宙距离的"标准烛光"。1998年，天文学家通过观测遥远的Ia型超新星发现宇宙加速膨胀，从而推断出暗能量的存在。',
    keyPoints: [
      '峰值光度偏差<10%',
      '可测量到100亿光年',
      '2011年诺贝尔奖',
      '暗能量发现的关键证据'
    ],
    relatedTopics: ['dark-energy', 'cosmology'],
    imageHint: '哈勃图与标准烛光'
  },
  {
    id: 'neutron-star',
    title: '中子星形成',
    category: 'remnant',
    content: '中子星是超新星爆发后留下的致密天体。质量约为太阳的1.4-2倍，半径仅10-20公里。一茶匙中子星物质重达10亿吨。它们以惊人的速度旋转，成为脉冲星。',
    keyPoints: [
      '密度: 10^14 g/cm³',
      '磁场强度: 10^12 高斯',
      '自转周期: 毫秒到几秒',
      '表面温度: 100万度'
    ],
    relatedTopics: ['pulsar', 'magnetar'],
    imageHint: '中子星结构图'
  },
  {
    id: 'black-hole',
    title: '黑洞形成',
    category: 'remnant',
    content: '当恒星核心质量超过奥本海默-沃尔科夫极限（约2-3倍太阳质量）时，中子简并压也无法抵抗引力，形成黑洞。黑洞的引力场强到连光都无法逃逸。',
    keyPoints: [
      '事件视界: 史瓦西半径',
      '太阳质量黑洞半径约3公里',
      '时空极度弯曲',
      '吸积盘产生相对论性喷流'
    ],
    relatedTopics: ['gamma-ray-burst'],
    imageHint: '黑洞艺术想象图'
  },
  {
    id: 'gamma-ray-burst',
    title: '伽马射线暴',
    category: 'phenomenon',
    content: '伽马射线暴是宇宙中最剧烈的爆发现象。长暴（持续几秒到几分钟）与大质量恒星的核心塌缩超新星相关，短暴（持续小于2秒）与中子星并合相关。',
    keyPoints: [
      '能量: 10^54 erg 几秒内',
      '喷流速度接近光速',
      '相对论性束流效应',
      '可在整个宇宙可见'
    ],
    relatedTopics: ['type-ic', 'black-hole'],
    imageHint: '伽马暴示意图'
  },
  {
    id: 'supernova-remnant',
    title: '超新星遗迹',
    category: 'remnant',
    content: '超新星爆发后，抛射物以每秒数千公里的速度向外膨胀，与星际介质相互作用，形成绚丽的超新星遗迹。著名的蟹状星云就是公元1054年超新星的遗迹。',
    keyPoints: [
      '膨胀速度: 1,000-10,000 km/s',
      '蟹状星云直径约11光年',
      '激波加速粒子到相对论性能量',
      '产生同步辐射发光'
    ],
    relatedTopics: ['stellar-dust', 'nebula'],
    imageHint: '蟹状星云照片'
  },
  {
    id: 'historical-sn1054',
    title: '历史超新星 - SN 1054',
    category: 'history',
    content: '公元1054年，中国天文学家记录了"客星"，这颗超新星白天可见，持续了23天。它的遗迹就是蟹状星云。这是人类历史上最著名的超新星记录。',
    keyPoints: [
      '记载于《宋会要》',
      '峰值亮度: -6等，超过金星',
      '白天可见23天',
      '夜晚可见约2年'
    ],
    relatedTopics: ['supernova-remnant'],
    imageHint: '宋史记载与蟹状星云'
  },
  {
    id: 'sn1987a',
    title: 'SN 1987A',
    category: 'history',
    content: '1987年在大麦哲伦云中发现的超新星，是望远镜时代最亮的超新星。距离约16万光年。中微子探测器在光到达前3小时探测到了中微子信号，验证了核心塌缩理论。',
    keyPoints: [
      '距离: 168,000 光年',
      '峰值亮度: 约3等',
      '检测到24个中微子',
      '前身星是蓝超巨星'
    ],
    relatedTopics: ['neutrino-drive', 'historical-observations'],
    imageHint: 'SN 1987A 哈勃照片'
  },
  {
    id: 'stellar-dust',
    title: '恒星尘埃与恒星形成',
    category: 'significance',
    content: '超新星抛射的重元素富集了星际介质，为新一代恒星和行星系统的形成提供了物质基础。我们的太阳系就是在46亿年前由超新星 enriched 的气体云中形成的。',
    keyPoints: [
      '太阳含有2%重元素',
      '地球完全由重元素组成',
      '超新星触发恒星形成',
      '生命必需元素来自超新星'
    ],
    relatedTopics: ['nucleosynthesis'],
    imageHint: '恒星形成区'
  }
];

export const topicCategories = [
  { id: 'mechanism', name: '爆发机制', icon: '⚛️' },
  { id: 'phenomenon', name: '观测现象', icon: '🌟' },
  { id: 'significance', name: '宇宙意义', icon: '🌌' },
  { id: 'remnant', name: '残留天体', icon: '💫' },
  { id: 'history', name: '历史记录', icon: '📜' }
];
