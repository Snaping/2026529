# 南极臭氧洞演化动画演示 - 技术架构

## 1. 架构设计

```mermaid
graph TB
    subgraph "前端应用"
        A["React 组件层"] --> B["状态管理层"]
        B --> C["数据处理层"]
        C --> D["可视化渲染层"]
    end
    subgraph "数据服务"
        E["模拟数据生成器"] --> F["统计分析引擎"]
        F --> G["预测算法模块"]
    end
    subgraph "外部库"
        H["D3.js 地图投影"]
        I["Chart.js 图表"]
        J["TailwindCSS 样式"]
    end
    A --> H
    A --> I
    A --> J
    C --> E
    C --> F
    C --> G
```

## 2. 技术栈说明

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **地图可视化**：D3.js@7 (Geo + 地理投影)
- **图表库**：Chart.js@4 + react-chartjs-2
- **状态管理**：Zustand (轻量级状态管理)
- **动画库**：Framer Motion (流畅过渡动画)
- **后端**：无服务端，纯前端应用
- **数据**：内置模拟历史数据 + 算法生成预测数据

## 3. 目录结构

```
src/
├── components/
│   ├── Map/
│   │   ├── OzoneMap.tsx        # 南极地图组件
│   │   └── HeatmapLayer.tsx    # 热力图层
│   ├── Player/
│   │   ├── AnimationPlayer.tsx # 动画播放器
│   │   └── Timeline.tsx        # 时间轴
│   ├── Analysis/
│   │   ├── TrendChart.tsx      # 趋势图表
│   │   └── StatsPanel.tsx      # 统计面板
│   ├── Prediction/
│   │   ├── PredictionForm.tsx  # 参数表单
│   │   └── SimulationResult.tsx # 模拟结果
│   └── Alert/
│       └── WarningSystem.tsx   # 预警系统
├── data/
│   ├── historicalData.ts       # 历史模拟数据
│   └── geography.ts            # 地理数据
├── hooks/
│   ├── useOzoneData.ts         # 数据处理Hook
│   └── usePrediction.ts        # 预测算法Hook
├── store/
│   └── appStore.ts             # 应用状态
├── utils/
│   ├── statistics.ts           # 统计分析工具
│   └── prediction.ts           # 预测算法
├── App.tsx
└── main.tsx
```

## 4. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面 - 完整的动画演示界面 |

## 5. 核心数据模型

### 5.1 臭氧浓度数据模型

```typescript
interface OzoneDataPoint {
  year: number;
  month: number;
  grid: OzoneGridCell[][];  // 经纬度网格数据
  stats: {
    minConcentration: number;      // 最低浓度 (DU)
    maxConcentration: number;      // 最高浓度 (DU)
    avgConcentration: number;      // 平均浓度 (DU)
    holeArea: number;              // 臭氧洞面积 (百万平方公里)
    belowThreshold: number;        // 低于220DU的面积
  };
}

interface OzoneGridCell {
  lat: number;           // 纬度
  lon: number;           // 经度
  value: number;         // 臭氧浓度 (Dobson Units)
}
```

### 5.2 预测参数模型

```typescript
interface PredictionParams {
  startYear: number;
  endYear: number;
  cfcEmissionRate: number;     // CFC排放系数 (0-2)
  temperatureFactor: number;   // 温度影响因子 (0.5-1.5)
  circulationFactor: number;   // 大气环流因子 (0.5-1.5)
  recoveryEffort: number;      // 修复措施力度 (0-1)
}

interface PredictionResult {
  year: number;
  predicted: OzoneDataPoint;
  confidence: number;          // 预测置信度
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}
```

## 6. 核心算法

### 6.1 臭氧洞面积计算
```typescript
function calculateHoleArea(grid: OzoneGridCell[][], threshold: number = 220): number {
  // 计算所有浓度低于阈值的网格面积之和
  // 使用极坐标投影面积校正
}
```

### 6.2 趋势预测算法
- 基于历史数据的多项式回归
- 蒙特卡洛模拟生成置信区间
- 多因子加权预测模型

### 6.3 预警判定逻辑
```typescript
function assessRisk(stats: OzoneStats): RiskLevel {
  if (stats.minConcentration < 100) return 'critical';
  if (stats.minConcentration < 150) return 'high';
  if (stats.holeArea > 20) return 'high';
  if (stats.holeArea > 15) return 'medium';
  return 'low';
}
```

## 7. 性能优化策略

- **数据预加载**：启动时预加载所有历史数据
- **按需渲染**：地图热力图使用Canvas分层渲染
- **动画优化**：使用requestAnimationFrame控制帧率
- **内存管理**：自动清理离屏Canvas资源
- **缓存策略**：预测结果缓存，避免重复计算
