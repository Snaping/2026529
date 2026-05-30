## 1. 架构设计

```mermaid
graph TD
    A["用户浏览器"] --> B["React 前端应用"]
    B --> C["动画引擎"]
    B --> D["数据可视化层"]
    B --> E["状态管理 (Zustand)"]
    C --> F["SVG 形态动画"]
    C --> G["时间轴控制"]
    D --> H["环境数据图表"]
    D --> I["演化分析图表"]
    E --> J["三叶虫演化数据 (Mock)"]
    E --> K["环境变化数据 (Mock)"]
```

## 2. 技术描述

- **前端**：React@18 + TypeScript + Vite
- **样式**：TailwindCSS@3
- **状态管理**：Zustand
- **动画**：CSS Transitions + 自定义SVG变形动画
- **图表**：Recharts
- **图标**：lucide-react
- **后端**：无（纯前端项目，使用Mock数据）

## 3. 项目结构

```
src/
├── components/
│   ├── Timeline/          # 时间轴组件
│   ├── Trilobite/         # 三叶虫SVG动画组件
│   ├── InfoPanel/         # 信息面板
│   ├── EnvironmentChart/  # 环境数据图表
│   ├── EvolutionAnalysis/ # 演化分析组件
│   └── PlayerControls/    # 播放控制组件
├── data/
│   ├── trilobites.ts      # 三叶虫形态数据
│   └── environment.ts     # 环境变化数据
├── hooks/
│   └── useAnimation.ts    # 动画控制Hook
├── store/
│   └── useStore.ts        # 全局状态管理
├── types/
│   └── index.ts           # 类型定义
├── utils/
│   └── morphing.ts        # SVG变形工具
├── App.tsx
└── main.tsx
```

## 4. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页 - 完整的演化动画展示 |

## 5. 数据模型

### 5.1 地质时期数据
```typescript
interface GeologicPeriod {
  id: string;
  name: string;
  nameCN: string;
  startYear: number;  // 百万年前
  endYear: number;
  color: string;
  description: string;
}
```

### 5.2 三叶虫形态数据
```typescript
interface TrilobiteMorphology {
  periodId: string;
  speciesName: string;
  speciesCN: string;
  // 形态参数
  bodyLength: number;      // 体长比例
  bodyWidth: number;       // 体宽比例
  cephalonShape: string;   // 头甲形状
  thoraxSegments: number;  // 胸节数
  pygidiumSize: number;    // 尾甲大小
  spineLength: number;     // 刺长
  eyeSize: number;         // 眼睛大小
  // SVG路径
  svgPath: string;
  // 特征描述
  features: string[];
  // 演化原因
  evolutionReason: string;
}
```

### 5.3 环境数据
```typescript
interface EnvironmentData {
  year: number;  // 百万年前
  oxygenLevel: number;  // 大气含氧量 %
  temperature: number;  // 平均温度 °C
  seaLevel: number;     // 海平面变化 m
  co2Level: number;     // CO2浓度 ppm
}
```

## 6. 核心算法

### 6.1 SVG形态插值算法
使用线性插值在两个SVG路径之间平滑过渡：
```typescript
function interpolatePath(pathA: string, pathB: string, t: number): string
```

### 6.2 时间轴动画控制
根据播放速度计算当前帧对应的地质时期和形态插值因子。

## 7. 性能优化

- SVG路径预计算，避免实时解析
- 使用 `requestAnimationFrame` 进行动画帧控制
- 组件懒加载和memo优化
- 图表数据节流更新
