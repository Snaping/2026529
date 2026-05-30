import type { Phenomenon } from '../types/astronomy';

export const phenomenaData: Phenomenon[] = [
  {
    id: 'pulsar',
    name: '脉冲星信号',
    category: 'pulsar',
    description: '探索脉冲星的灯塔模型，观察规则周期的射电脉冲，分析其频谱特征和周期折叠图，理解中子星的极端物理环境。',
    difficulty: 'advanced',
    previewImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=pulsar%20neutron%20star%20emitting%20radiation%20beams%20in%20space%20with%20golden%20and%20cyan%20light&image_size=square',
    route: '/pulsar',
    principles: [
      {
        id: 'lighthouse',
        title: '灯塔模型',
        content: '脉冲星是高速自转的中子星，其磁场轴与自转轴不重合。当辐射波束扫过地球时，我们就能观测到周期性的脉冲信号，就像灯塔的光芒一样。',
        formulas: [
          {
            id: 'period',
            latex: 'P = \\frac{2\\pi}{\\omega}',
            description: '脉冲周期与角速度的关系',
            variables: [
              { symbol: 'P', name: '脉冲周期', unit: 's' },
              { symbol: '\\omega', name: '自转角速度', unit: 'rad/s' }
            ]
          }
        ]
      },
      {
        id: 'dispersion',
        title: '色散效应',
        content: '星际介质中的自由电子会使不同频率的射电波以不同速度传播，导致高频信号先到达，低频信号后到达。这种效应称为色散，可用于测量脉冲星的距离。',
        formulas: [
          {
            id: 'delay',
            latex: '\\Delta t = 4.1488 \\times 10^3 \\times DM \\times \\left(\\frac{1}{\\nu_1^2} - \\frac{1}{\\nu_2^2}\\right)',
            description: '色散延迟公式',
            variables: [
              { symbol: 'DM', name: '色散量', unit: 'pc/cm³' },
              { symbol: '\\nu', name: '观测频率', unit: 'MHz' },
              { symbol: '\\Delta t', name: '时间延迟', unit: 's' }
            ]
          }
        ]
      },
      {
        id: 'folding',
        title: '周期折叠',
        content: '周期折叠是将观测数据按脉冲周期进行叠加的技术，能够从噪声中提取微弱的周期信号。通过多次折叠，信噪比可以显著提高。',
        formulas: [
          {
            id: 'snr',
            latex: 'SNR \\propto \\sqrt{N}',
            description: '信噪比与折叠次数的关系',
            variables: [
              { symbol: 'N', name: '折叠次数', unit: '' },
              { symbol: 'SNR', name: '信噪比', unit: '' }
            ]
          }
        ]
      },
      {
        id: 'physics',
        title: '脉冲星物理',
        content: '脉冲星是质量约为1.4倍太阳质量的中子星，半径仅约10公里。其表面磁场强度可达10¹²高斯，自转周期从毫秒到数秒不等。',
        formulas: [
          {
            id: 'magfield',
            latex: 'B = 3.2 \\times 10^{19} \\sqrt{P \\dot{P}}',
            description: '脉冲星表面磁场估计',
            variables: [
              { symbol: 'B', name: '磁场强度', unit: 'G' },
              { symbol: '\\dot{P}', name: '周期变化率', unit: 's/s' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'eclipse',
    name: '日食现象',
    category: 'eclipse',
    description: '观察太阳、月球、地球的三体运动，理解日食形成的几何条件，区分日全食、日环食和日偏食，学习沙罗周期的奥秘。',
    difficulty: 'beginner',
    previewImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=solar%20eclipse%20with%20corona%20visible%20in%20dark%20space%20orange%20and%20gold%20tones&image_size=square',
    route: '/eclipse',
    principles: [
      {
        id: 'geometry',
        title: '日食几何',
        content: '日食发生在新月时，月球运行到太阳和地球之间，遮挡住太阳的光芒。日食的类型取决于日、月、地三者的相对位置和距离。',
        formulas: [
          {
            id: 'apparent',
            latex: '\\theta = 2 \\arctan\\left(\\frac{R}{d}\\right)',
            description: '天体视直径计算公式',
            variables: [
              { symbol: '\\theta', name: '视直径', unit: 'rad' },
              { symbol: 'R', name: '天体半径', unit: 'km' },
              { symbol: 'd', name: '距离', unit: 'km' }
            ]
          }
        ]
      },
      {
        id: 'saros',
        title: '沙罗周期',
        content: '沙罗周期是日食和月食的重复周期，约为18年11天8小时。经过一个沙罗周期后，太阳、地球和月球的相对位置会几乎完全重复。',
        formulas: [
          {
            id: 'saros-period',
            latex: 'T_{Saros} = 6585.321 \\text{ 天}',
            description: '沙罗周期长度',
            variables: []
          }
        ]
      },
      {
        id: 'types',
        title: '日食类型',
        content: '当月球视直径大于太阳时发生日全食；当月球视直径小于太阳时发生日环食；当月球只遮挡部分太阳时发生日偏食。',
        formulas: []
      }
    ]
  },
  {
    id: 'orbit',
    name: '行星轨道',
    category: 'orbit',
    description: '通过开普勒定律的可视化演示，理解行星椭圆轨道的特征，观察近日点、远日点，探索万有引力如何支配天体运动。',
    difficulty: 'intermediate',
    previewImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=solar%20system%20planets%20orbiting%20sun%20with%20elliptical%20orbits%20in%20blue%20space&image_size=square',
    route: '/orbit',
    principles: [
      {
        id: 'kepler1',
        title: '开普勒第一定律',
        content: '行星沿椭圆轨道绕太阳运行，太阳位于椭圆的一个焦点上。这个定律打破了行星沿圆形轨道运行的传统观念。',
        formulas: [
          {
            id: 'ellipse',
            latex: 'r = \\frac{a(1-e^2)}{1+e\\cos\\theta}',
            description: '椭圆轨道极坐标方程',
            variables: [
              { symbol: 'a', name: '半长轴', unit: 'AU' },
              { symbol: 'e', name: '偏心率', unit: '' },
              { symbol: '\\theta', name: '真近点角', unit: 'rad' }
            ]
          }
        ]
      },
      {
        id: 'kepler2',
        title: '开普勒第二定律',
        content: '行星与太阳的连线在相等时间内扫过相等的面积。这意味着行星在近日点附近运动较快，在远日点附近运动较慢。',
        formulas: [
          {
            id: 'areal',
            latex: '\\frac{dA}{dt} = \\frac{L}{2m} = \\text{常数}',
            description: '面积速度守恒',
            variables: [
              { symbol: 'L', name: '角动量', unit: 'kg·m²/s' },
              { symbol: 'm', name: '行星质量', unit: 'kg' }
            ]
          }
        ]
      },
      {
        id: 'kepler3',
        title: '开普勒第三定律',
        content: '行星公转周期的平方与轨道半长轴的立方成正比。这个定律将太阳系内所有行星的轨道运动联系起来。',
        formulas: [
          {
            id: 'period-law',
            latex: 'T^2 \\propto a^3',
            description: '周期-半长轴关系',
            variables: [
              { symbol: 'T', name: '公转周期', unit: '年' },
              { symbol: 'a', name: '半长轴', unit: 'AU' }
            ]
          }
        ]
      },
      {
        id: 'gravity',
        title: '万有引力定律',
        content: '牛顿的万有引力定律解释了开普勒定律的物理本质。任意两个质点之间的引力与它们质量的乘积成正比，与距离的平方成反比。',
        formulas: [
          {
            id: 'newton-gravity',
            latex: 'F = G\\frac{Mm}{r^2}',
            description: '万有引力定律',
            variables: [
              { symbol: 'G', name: '引力常数', unit: 'N·m²/kg²' },
              { symbol: 'M', name: '中心天体质量', unit: 'kg' },
              { symbol: 'r', name: '距离', unit: 'm' }
            ]
          }
        ]
      }
    ]
  },
  {
    id: 'lens',
    name: '引力透镜',
    category: 'lens',
    description: '探索广义相对论的奇妙预言——引力透镜效应。观察光线在引力场中的弯曲，理解爱因斯坦环的形成原理和暗物质探测方法。',
    difficulty: 'advanced',
    previewImage: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=gravitational%20lensing%20einstein%20ring%20around%20black%20hole%20in%20deep%20space%20purple%20and%20cyan&image_size=square',
    route: '/lens',
    principles: [
      {
        id: 'gr-intro',
        title: '广义相对论基础',
        content: '爱因斯坦的广义相对论将引力描述为时空的弯曲。大质量天体周围的时空会发生扭曲，光线沿弯曲时空中的测地线传播，从而产生偏折。',
        formulas: [
          {
            id: 'eef',
            latex: 'G_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}',
            description: '爱因斯坦场方程',
            variables: [
              { symbol: 'G_{\\mu\\nu}', name: '爱因斯坦张量', unit: '' },
              { symbol: 'T_{\\mu\\nu}', name: '能量-动量张量', unit: '' }
            ]
          }
        ]
      },
      {
        id: 'deflection',
        title: '光线偏折',
        content: '当光线从大质量天体附近经过时，会发生偏折。这个效应在1919年日全食期间首次被观测证实，成为广义相对论的重要证据。',
        formulas: [
          {
            id: 'bending',
            latex: '\\alpha = \\frac{4GM}{c^2b}',
            description: '光线偏折角公式',
            variables: [
              { symbol: '\\alpha', name: '偏折角', unit: 'rad' },
              { symbol: 'b', name: '碰撞参数', unit: 'm' }
            ]
          }
        ]
      },
      {
        id: 'einstein-ring',
        title: '爱因斯坦环',
        content: '当光源、透镜天体和观测者完美对齐时，背景光源会被透镜成一个环状的像，称为爱因斯坦环。环的大小与透镜质量直接相关。',
        formulas: [
          {
            id: 'theta-e',
            latex: '\\theta_E = \\sqrt{\\frac{4GM}{c^2} \\frac{D_{LS}}{D_L D_S}}',
            description: '爱因斯坦半径',
            variables: [
              { symbol: 'D_L', name: '透镜距离', unit: 'pc' },
              { symbol: 'D_S', name: '源距离', unit: 'pc' },
              { symbol: 'D_{LS}', name: '透镜到源的距离', unit: 'pc' }
            ]
          }
        ]
      },
      {
        id: 'dark-matter',
        title: '暗物质探测',
        content: '引力透镜效应是探测暗物质的重要手段。通过观测透镜效应的强度，可以推断出透镜天体的总质量，包括不可见的暗物质。',
        formulas: []
      }
    ]
  }
];

export const getPhenomenonById = (id: string): Phenomenon | undefined => {
  return phenomenaData.find(p => p.id === id);
};

export const getPhenomenonByCategory = (category: string): Phenomenon[] => {
  return phenomenaData.filter(p => p.category === category);
};
