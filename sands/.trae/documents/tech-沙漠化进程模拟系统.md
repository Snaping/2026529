## 1. Architecture Design

本系统为纯前端单页应用，采用 React + TypeScript + Vite 技术栈，通过 Canvas 实现元胞自动机的高性能渲染，使用状态管理维护模拟参数和网格数据。

```mermaid
flowchart TD
    A["用户界面层<br/>React Components"] --> B["状态管理层<br/>React Hooks/Context"]
    B --> C["模拟引擎层<br/>元胞自动机算法"]
    C --> D["数据模型层<br/>TypeScript 类型定义"]
    A --> E["渲染层<br/>Canvas 2D API"]
    C --> E
    B --> F["图表组件<br/>recharts"]
    A --> G["样式层<br/>TailwindCSS 3"]
```

## 2. Technology Description

- **前端框架**: React@18 + TypeScript + Vite@5
- **样式方案**: TailwindCSS@3 + CSS Variables
- **图表库**: recharts@2 (轻量级 React 图表库)
- **图标库**: lucide-react (现代 SVG 图标)
- **渲染引擎**: HTML5 Canvas 2D API (高性能网格渲染)
- **状态管理**: React useState + useReducer + Context
- **初始化工具**: vite-init (npm create vite@latest)
- **后端**: 无 (纯前端应用)
- **数据库**: 无 (使用 localStorage 持久化用户配置)

## 3. Route Definitions

| Route | 用途 |
|-------|------|
| / | 主沙盘页面，包含完整的模拟功能 |

系统为单页应用，所有功能模块均在同一页面内通过组件组合实现。

## 4. API Definitions

本项目为纯前端应用，无后端 API 接口。内部模块接口定义如下：

### 4.1 元胞自动机引擎接口

```typescript
// 元胞状态枚举
enum CellState {
  DESERT = 'desert',      // 沙漠
  SEMI_DESERT = 'semi',   // 半沙漠
  GRASSLAND = 'grass',    // 草原
  FOREST = 'forest',      // 森林
  WATER = 'water',        // 水体
  CITY = 'city',          // 城市/建设用地
}

// 元胞数据结构
interface Cell {
  state: CellState;
  vegetation: number;     // 植被覆盖率 0-100
  erosion: number;        // 土壤侵蚀度 0-100
  moisture: number;       // 土壤湿度 0-100
  elevation: number;      // 海拔高度 (用于地形)
}

// 环境参数
interface EnvParams {
  precipitation: number;  // 年降水量 (mm) 0-800
  temperature: number;    // 年均气温 (°C) -10-40
  windSpeed: number;      // 风力强度 0-10
  humanActivity: number;  // 人类活动强度 0-10
}

// 绿化策略参数
interface GreenStrategy {
  treePlanting: number;   // 植树造林强度 0-10
  sandControl: number;    // 防沙工程等级 0-10
  waterSupplement: number; // 生态补水力度 0-10
}

// 模拟引擎类
interface ISimulationEngine {
  grid: Cell[][];
  params: EnvParams;
  strategy: GreenStrategy;
  generation: number;
  
  init(scenario: ScenarioConfig): void;
  step(): void;           // 单步演化
  run(): void;            // 连续运行
  pause(): void;          // 暂停
  reset(): void;          // 重置
  getStats(): SimulationStats;
}
```

### 4.2 数据统计类型

```typescript
interface SimulationStats {
  generation: number;
  vegetationRate: number;     // 植被覆盖率 %
  erosionRate: number;        // 平均土壤侵蚀度 %
  desertArea: number;         // 沙漠面积占比 %
  greenArea: number;          // 绿化面积占比 %
  waterArea: number;          // 水体面积占比 %
  population: number;         // 估算人口承载
  carbonSequestration: number; // 碳汇量估算
}

interface ScenarioConfig {
  id: string;
  name: string;
  description: string;
  gridSize: number;
  initialGrid: CellState[][];
  defaultParams: EnvParams;
  defaultStrategy: GreenStrategy;
}
```

## 5. Data Model

### 5.1 数据模型定义

```mermaid
erDiagram
    SIMULATION_ENGINE ||--o{ CELL : contains
    SIMULATION_ENGINE ||--|| ENV_PARAMS : has
    SIMULATION_ENGINE ||--|| GREEN_STRATEGY : has
    SIMULATION_ENGINE ||--o{ SIMULATION_STATS : produces
    SCENARIO_CONFIG ||--|| SIMULATION_ENGINE : initializes
    
    CELL {
        CellState state
        number vegetation
        number erosion
        number moisture
        number elevation
    }
    
    ENV_PARAMS {
        number precipitation
        number temperature
        number windSpeed
        number humanActivity
    }
    
    GREEN_STRATEGY {
        number treePlanting
        number sandControl
        number waterSupplement
    }
    
    SIMULATION_STATS {
        number generation
        number vegetationRate
        number erosionRate
        number desertArea
        number greenArea
    }
    
    SCENARIO_CONFIG {
        string id
        string name
        string description
        CellState[][] initialGrid
    }
```

### 5.2 预设场景数据

```typescript
// 预设场景配置
const PRESET_SCENARIOS: ScenarioConfig[] = [
  {
    id: 'taklamakan',
    name: '塔克拉玛干沙漠',
    description: '中国最大的沙漠，位于新疆塔里木盆地，气候极端干旱',
    gridSize: 50,
    defaultParams: {
      precipitation: 30,
      temperature: 12,
      windSpeed: 8,
      humanActivity: 2,
    },
    defaultStrategy: {
      treePlanting: 0,
      sandControl: 0,
      waterSupplement: 0,
    },
  },
  {
    id: 'maowusu',
    name: '毛乌素沙地',
    description: '位于内蒙古鄂尔多斯，中国绿化治理成功典范',
    gridSize: 50,
    defaultParams: {
      precipitation: 250,
      temperature: 8,
      windSpeed: 5,
      humanActivity: 5,
    },
    defaultStrategy: {
      treePlanting: 8,
      sandControl: 7,
      waterSupplement: 4,
    },
  },
  {
    id: 'kubuqi',
    name: '库布齐沙漠',
    description: '位于内蒙古鄂尔多斯高原，中国第七大沙漠',
    gridSize: 50,
    defaultParams: {
      precipitation: 150,
      temperature: 10,
      windSpeed: 6,
      humanActivity: 4,
    },
    defaultStrategy: {
      treePlanting: 5,
      sandControl: 6,
      waterSupplement: 3,
    },
  },
];
```

## 6. 核心模块划分

### 6.1 目录结构

```
src/
├── components/
│   ├── SandboxCanvas.tsx      # 沙盘画布组件
│   ├── ControlPanel.tsx       # 控制面板组件
│   ├── StatsPanel.tsx         # 数据统计面板
│   ├── ChartPanel.tsx         # 趋势图表组件
│   ├── ScenarioSelector.tsx   # 场景选择器
│   ├── Legend.tsx             # 图例组件
│   └── Toolbar.tsx            # 工具栏组件
├── engine/
│   ├── types.ts               # 类型定义
│   ├── constants.ts           # 常量配置
│   ├── SimulationEngine.ts    # 元胞自动机引擎
│   └── scenarios.ts           # 预设场景数据
├── hooks/
│   ├── useSimulation.ts       # 模拟逻辑 Hook
│   └── useLocalStorage.ts     # 本地存储 Hook
├── utils/
│   ├── color.ts               # 颜色处理工具
│   └── math.ts                # 数学计算工具
├── App.tsx                    # 主应用组件
├── main.tsx                   # 入口文件
└── index.css                  # 全局样式
```

### 6.2 核心算法说明

元胞自动机演化规则（每一步）：

1. **邻居影响计算**：每个元胞受周围 8 个邻居元胞的状态影响
2. **环境因子作用**：
   - 降水量增加土壤湿度，促进植被生长
   - 气温影响蒸发速率，过高加速荒漠化
   - 风力增强土壤侵蚀，破坏植被
   - 人类活动可双向影响（过度放牧 vs 生态保护）
3. **绿化策略效果**：
   - 植树造林：提高相邻元胞的植被覆盖率
   - 防沙工程：降低风力侵蚀影响
   - 生态补水：增加土壤湿度
4. **状态转移规则**：
   - 植被率 > 70% → 森林
   - 植被率 40-70% → 草原
   - 植被率 20-40% → 半沙漠
   - 植被率 < 20% → 沙漠
5. **特殊元胞保护**：水体和城市元胞状态不参与自动演化
