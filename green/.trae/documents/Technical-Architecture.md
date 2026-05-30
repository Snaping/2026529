# 地理动画平台 - 技术架构文档

## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 应用"] --> B["3D 渲染引擎 (Three.js)"]
        A --> C["图表可视化 (ECharts)"]
        A --> D["UI 组件库"]
        A --> E["状态管理 (Zustand)"]
    end
    
    subgraph "数据层"
        F["气候带数据 (静态 JSON)"] --> A
        G["植被分布数据 (静态 JSON)"] --> A
        H["地理坐标数据 (GeoJSON)"] --> A
    end
    
    subgraph "外部资源"
        I["字体资源 (Google Fonts)"] --> A
        J["纹理贴图 (CDN)"] --> B
    end
    
    style A fill:#1a365d,stroke:#fff,color:#fff
    style B fill:#2d5a27,stroke:#fff,color:#fff
    style C fill:#f97316,stroke:#fff,color:#fff
```

## 2. 技术选型说明

| 技术栈 | 选型 | 说明 |
|--------|------|------|
| 前端框架 | React@18 | 组件化开发，高效的虚拟 DOM 更新 |
| 构建工具 | Vite@5 | 极速开发体验，热更新支持 |
| 样式方案 | TailwindCSS@3 | 原子化 CSS，快速构建响应式界面 |
| 3D 渲染 | Three.js@0.160 | 高性能 WebGL 渲染引擎 |
| 图表库 | ECharts@5 | 丰富的图表类型，优秀的可视化效果 |
| 状态管理 | Zustand@4 | 轻量级状态管理，API 简洁 |
| 动画库 | Framer Motion@11 | 流畅的 React 动画方案 |
| 图标库 | Lucide React | 精美线性图标，支持自定义样式 |

## 3. 路由定义

| 路由 | 页面 | 功能 |
|------|------|------|
| `/` | 首页 | 三维地球全景展示，快速导航入口 |
| `/climate-zones` | 气候带演示 | 纬度带动画演示，生物群落详细展示 |
| `/analysis` | 特征分析 | 气候参数对比，生态关系可视化 |
| `/explore` | 互动探索 | 自由探索模式，区域数据查询 |

## 4. 核心数据结构

### 4.1 气候带数据模型

```typescript
interface ClimateZone {
  id: string;
  name: string;
  nameEn: string;
  latitudeRange: {
    min: number;
    max: number;
  };
  color: string;
  avgTemperature: {
    min: number;
    max: number;
  };
  avgPrecipitation: {
    min: number;
    max: number;
  };
  vegetation: VegetationInfo;
  climate: ClimateInfo;
  representativeAreas: string[];
}

interface VegetationInfo {
  mainTypes: string[];
  characteristicPlants: string[];
  canopyDensity: number;
  averageHeight: number;
  biodiversityIndex: number;
}

interface ClimateInfo {
  seasons: string[];
  humidity: string;
  sunlight: string;
  windPattern: string;
}
```

### 4.2 气候带数据定义

```typescript
const climateZones: ClimateZone[] = [
  {
    id: 'equatorial',
    name: '赤道雨林带',
    nameEn: 'Equatorial Rainforest',
    latitudeRange: { min: -10, max: 10 },
    color: '#166534',
    avgTemperature: { min: 25, max: 28 },
    avgPrecipitation: { min: 2000, max: 4000 },
    vegetation: {
      mainTypes: ['热带雨林', '季雨林'],
      characteristicPlants: ['望天树', '榕树', '棕榈', '兰花'],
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
    representativeAreas: ['亚马逊盆地', '刚果盆地', '东南亚群岛']
  },
  {
    id: 'tropical-savanna',
    name: '热带草原带',
    nameEn: 'Tropical Savanna',
    latitudeRange: { min: 10, max: 20 },
    color: '#84cc16',
    avgTemperature: { min: 24, max: 30 },
    avgPrecipitation: { min: 500, max: 1500 },
    vegetation: {
      mainTypes: ['稀树草原', '灌木丛'],
      characteristicPlants: ['金合欢', '猴面包树', '禾本科草类'],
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
    representativeAreas: ['非洲撒哈拉以南', '巴西高原', '澳大利亚北部']
  },
  {
    id: 'desert',
    name: '热带荒漠带',
    nameEn: 'Tropical Desert',
    latitudeRange: { min: 20, max: 30 },
    color: '#fbbf24',
    avgTemperature: { min: 15, max: 45 },
    avgPrecipitation: { min: 0, max: 250 },
    vegetation: {
      mainTypes: ['荒漠植被', '多肉植物'],
      characteristicPlants: ['仙人掌', '骆驼刺', '梭梭', '柽柳'],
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
    representativeAreas: ['撒哈拉沙漠', '阿拉伯沙漠', '澳大利亚沙漠']
  },
  {
    id: 'mediterranean',
    name: '地中海气候带',
    nameEn: 'Mediterranean Climate',
    latitudeRange: { min: 30, max: 40 },
    color: '#22c55e',
    avgTemperature: { min: 10, max: 28 },
    avgPrecipitation: { min: 300, max: 1000 },
    vegetation: {
      mainTypes: ['常绿硬叶林', '灌木丛'],
      characteristicPlants: ['橄榄树', '葡萄藤', '月桂树', '松树'],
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
    representativeAreas: ['地中海沿岸', '加州', '智利中部', '南非开普敦']
  },
  {
    id: 'temperate-forest',
    name: '温带落叶阔叶林带',
    nameEn: 'Temperate Deciduous Forest',
    latitudeRange: { min: 40, max: 50 },
    color: '#0ea5e9',
    avgTemperature: { min: -5, max: 25 },
    avgPrecipitation: { min: 700, max: 1500 },
    vegetation: {
      mainTypes: ['落叶阔叶林', '混交林'],
      characteristicPlants: ['橡树', '枫树', '山毛榉', '椴树'],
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
    representativeAreas: ['中国东部', '美国东部', '西欧', '日本']
  },
  {
    id: 'taiga',
    name: '亚寒带针叶林带',
    nameEn: 'Boreal Forest (Taiga)',
    latitudeRange: { min: 50, max: 66 },
    color: '#6366f1',
    avgTemperature: { min: -30, max: 20 },
    avgPrecipitation: { min: 300, max: 800 },
    vegetation: {
      mainTypes: ['针叶林', '泰加林'],
      characteristicPlants: ['云杉', '冷杉', '松树', '落叶松'],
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
    representativeAreas: ['西伯利亚', '加拿大北部', '斯堪的纳维亚']
  },
  {
    id: 'tundra',
    name: '苔原带',
    nameEn: 'Tundra',
    latitudeRange: { min: 66, max: 80 },
    color: '#a5f3fc',
    avgTemperature: { min: -40, max: 10 },
    avgPrecipitation: { min: 150, max: 350 },
    vegetation: {
      mainTypes: ['苔原', '冻原'],
      characteristicPlants: ['苔藓', '地衣', '低矮灌木', '耐寒草本'],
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
    representativeAreas: ['北极圈沿岸', '格陵兰岛', '阿拉斯加北部']
  },
  {
    id: 'polar-ice',
    name: '极地冰原带',
    nameEn: 'Polar Ice Cap',
    latitudeRange: { min: 80, max: 90 },
    color: '#f0f9ff',
    avgTemperature: { min: -60, max: -10 },
    avgPrecipitation: { min: 0, max: 100 },
    vegetation: {
      mainTypes: ['几乎无植被'],
      characteristicPlants: ['冰藻', '雪地微生物'],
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
    representativeAreas: ['南极大陆', '格陵兰冰盖']
  }
];
```

## 5. 目录结构

```
src/
├── assets/              # 静态资源（纹理、图片、字体）
├── components/          # React 组件
│   ├── Globe/          # 3D 地球组件
│   ├── ClimateZones/   # 气候带相关组件
│   ├── Charts/         # 图表组件
│   ├── Layout/         # 布局组件
│   └── UI/             # 通用 UI 组件
├── data/               # 静态数据
│   ├── climateZones.ts # 气候带数据
│   └── vegetation.ts   # 植被数据
├── hooks/              # 自定义 Hooks
├── store/              # 状态管理
├── types/              # TypeScript 类型定义
├── utils/              # 工具函数
├── App.tsx
└── main.tsx
```

## 6. 性能优化策略

1. **3D 渲染优化**
   - 使用纹理压缩减少内存占用
   - 实现 LOD（细节层次）根据距离调整模型精度
   - 限制渲染帧率以节省性能

2. **前端性能优化**
   - 代码分割与懒加载
   - 图片资源延迟加载
   - 使用 React.memo 优化重渲染

3. **数据优化**
   - 静态数据预加载
   - 大数据量分页或虚拟化渲染
   - 使用 Web Worker 处理复杂计算
