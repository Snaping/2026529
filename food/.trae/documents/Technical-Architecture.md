
## 1. 架构设计

```mermaid
graph TD
    A["浏览器"] --> B["React 18 应用层"]
    B --> C["组件层"]
    C --> C1["金字塔可视化组件"]
    C --> C2["能量流动动画组件"]
    C --> C3["演进历史时间线组件"]
    C --> C4["控制面板组件"]
    B --> D["动画层"]
    D --> D1["CSS 动画"]
    D --> D2["requestAnimationFrame"]
    B --> E["数据层"]
    E --> E1["生态系统数据"]
    E --> E2["营养级数据"]
    E --> E3["演进历史数据"]
```

## 2. 技术描述

- **前端**: React@18 + TypeScript + TailwindCSS@3 + Vite
- **动画方案**: CSS Animations + requestAnimationFrame + Framer Motion
- **构建工具**: Vite
- **图标方案**: 自定义 SVG 生物图标
- **状态管理**: React useState/useRef（轻量级本地状态）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面 - 食物链金字塔完整展示 |

## 4. 核心组件结构

```
src/
├── components/
│   ├── FoodPyramid/
│   │   ├── PyramidLevel.tsx      # 金字塔层级组件
│   │   ├── EnergyParticle.tsx    # 能量粒子组件
│   │   └── index.tsx             # 金字塔主组件
│   ├── EvolutionTimeline/
│   │   ├── TimelineNode.tsx      # 时间线节点
│   │   └── index.tsx             # 时间线主组件
│   └── ControlPanel/
│       └── index.tsx             # 控制面板组件
├── data/
│   ├── ecosystem.ts              # 生态系统数据
│   └── evolution.ts              # 演进历史数据
├── hooks/
│   └── useAnimation.ts           # 动画控制hook
├── types/
│   └── index.ts                  # 类型定义
├── App.tsx
└── main.tsx
```

## 5. 数据模型

### 5.1 营养级数据类型

```typescript
interface TrophicLevel {
  id: number;
  name: string;
  chineseName: string;
  energy: number;
  organisms: Organism[];
  color: string;
  description: string;
}

interface Organism {
  name: string;
  emoji: string;
  description: string;
}
```

### 5.2 演进历史数据类型

```typescript
interface EvolutionPeriod {
  id: number;
  periodName: string;
  timeRange: string;
  description: string;
  keyEvents: string[];
  foodChain: string[];
}
```

## 6. 性能优化策略

- 使用 `requestAnimationFrame` 实现平滑动画
- 能量粒子采用对象池复用机制
- 使用 React.memo 优化组件重渲染
- CSS transforms 开启硬件加速
- 动画帧率自动适配设备性能
