## 1. 架构设计

```mermaid
flowchart LR
    A["用户浏览器"] --> B["React SPA (Vite)"]
    B --> C["动画引擎层"]
    B --> D["UI组件层"]
    C --> E["Canvas 2D 流体模拟"]
    C --> F["粒子系统"]
    C --> G["数学公式渲染 (KaTeX)"]
    D --> H["导航组件"]
    D --> I["动画演示组件"]
    D --> J["理论介绍组件"]
    D --> K["应用案例组件"]
    D --> L["交互控制面板"]
    B --> M["数据层 (Mock数据)"]
```

## 2. 技术选型

### 2.1 核心技术栈
- **前端框架**: React@18 + TypeScript - 组件化开发，类型安全
- **构建工具**: Vite@5 - 快速开发体验，热更新
- **样式方案**: TailwindCSS@3 + 自定义CSS变量 - 原子化CSS，主题定制
- **动画引擎**: Framer Motion + 原生 Canvas API - 页面过渡动画 + 高性能流体模拟
- **数学渲染**: KaTeX@0.16 - 高性能 LaTeX 公式渲染

### 2.2 项目初始化
- **初始化方式**: `npm create vite@latest . -- --template react-ts`
- **包管理器**: npm
- **开发服务器**: Vite 内置 dev server (端口 5173)

## 3. 目录结构

```
├── src/
│   ├── components/          # UI 组件
│   │   ├── layout/         # 布局组件 (Navbar, Footer)
│   │   ├── hero/           # 首页英雄区
│   │   ├── fluid/          # 流体力学动画组件
│   │   ├── nonlinear/      # 非线性分析组件
│   │   ├── applications/   # 应用案例组件
│   │   └── common/         # 通用组件 (Card, Button, Slider)
│   ├── hooks/              # 自定义 Hooks
│   │   ├── useFluidSimulation.ts
│   │   ├── useParticleSystem.ts
│   │   └── useScrollAnimation.ts
│   ├── utils/              # 工具函数
│   │   ├── math/           # 数学计算相关
│   │   ├── physics/        # 物理模拟算法
│   │   └── animation/      # 动画辅助函数
│   ├── data/               # Mock 数据
│   │   ├── theories.ts     # 理论突破数据
│   │   └── applications.ts # 应用案例数据
│   ├── types/              # TypeScript 类型定义
│   ├── App.tsx             # 主应用组件
│   ├── main.tsx            # 入口文件
│   └── index.css           # 全局样式 + Tailwind
├── public/                 # 静态资源
├── .trae/
│   └── documents/          # 项目文档
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## 4. 核心组件定义

### 4.1 流体模拟组件 (`FluidSimulation.tsx`)
```typescript
interface FluidParams {
  viscosity: number;      // 粘度系数
  velocity: number;       // 流速
  density: number;        // 密度
  Reynolds: number;       // 雷诺数
}

interface FluidSimulationProps {
  width?: number;
  height?: number;
  interactive?: boolean;
  params?: Partial<FluidParams>;
  onParamsChange?: (params: FluidParams) => void;
}
```

### 4.2 粒子系统组件 (`ParticleSystem.tsx`)
```typescript
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

interface ParticleSystemProps {
  count: number;
  flowField: (x: number, y: number, t: number) => [number, number];
  colors: string[];
}
```

### 4.3 应用案例卡片 (`ApplicationCard.tsx`)
```typescript
interface Application {
  id: string;
  title: string;
  category: 'aerospace' | 'meteorology' | 'ocean' | 'automotive';
  description: string;
  imageUrl: string;
  theoryConnection: string;
  realWorldImpact: string;
}
```

## 5. 动画引擎设计

### 5.1 流体模拟算法
- **基于格子玻尔兹曼方法 (LBM)** 的简化版本
- **稳定流体 (Stable Fluids)** 算法实现实时流体模拟
- **Navier-Stokes 方程** 数值求解：
  - 对流项 (Advection)
  - 扩散项 (Diffusion)
  - 压力项 (Pressure)
  - 粘性项 (Viscosity)

### 5.2 性能优化策略
- **Web Workers** 进行物理计算，避免阻塞主线程
- **多层 Canvas** 分离背景、粒子、UI 层
- **对象池** 复用粒子对象，减少 GC
- **自适应帧率** 根据设备性能调整

## 6. 路由定义

| 路由 | 页面/组件 | 说明 |
|------|----------|------|
| / | App.tsx (单页应用) | 单页滚动式设计，包含所有模块 |
| #hero | HeroSection | 首页英雄区 |
| #fluids | FluidDynamicsSection | 流体力学突破 |
| #nonlinear | NonlinearAnalysisSection | 非线性分析成就 |
| #applications | ApplicationsSection | 现实应用展示 |
| #lab | InteractiveLabSection | 交互实验台 |

## 7. 数据模型

### 7.1 理论突破数据结构
```typescript
interface TheoryBreakthrough {
  id: string;
  title: string;
  field: 'fluid-dynamics' | 'nonlinear-analysis' | 'pde';
  description: string;
  mathematicalFormulation: string;  // LaTeX 格式
  significance: string;
  animationType: 'fluid-flow' | 'vortex' | 'turbulence' | 'chaos' | 'wave';
  year: number;
}
```

### 7.2 应用案例数据结构
```typescript
interface ApplicationCase {
  id: string;
  title: string;
  category: ApplicationCategory;
  thumbnail: string;
  description: string;
  theoryUsed: string[];
  impact: {
    metric: string;
    value: string;
  };
  demoAnimation: 'airfoil' | 'typhoon' | 'ocean-wave' | 'car-aero';
}
```

## 8. 交互设计规范

### 8.1 鼠标交互
- **悬停**：元素产生微缩放 + 发光效果
- **Canvas 拖动**：在流体区域产生扰动源
- **滑块交互**：实时参数调节，动画无卡顿

### 8.2 滚动交互
- **视差滚动**：背景粒子与内容层产生速度差
- **滚动触发**：元素进入视口时触发入场动画
- **滚动进度**：顶部进度条指示阅读进度

### 8.3 无障碍设计
- **键盘导航**：Tab 键可聚焦所有交互元素
- **ARIA 标签**：为复杂动画组件提供描述
- **减少动效**：尊重系统 `prefers-reduced-motion` 设置
