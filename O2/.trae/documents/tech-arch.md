## 1. 架构设计

```mermaid
graph TD
    A["React 应用层"] --> B["状态管理 (Zustand)"]
    A --> C["UI组件层"]
    C --> D["场景组件 (Scene)"]
    C --> E["粒子系统 (ParticleSystem)"]
    C --> F["控制面板 (ControlPanel)"]
    C --> G["数据监测 (DataMonitor)"]
    D --> H["SVG 场景渲染"]
    E --> I["Canvas 粒子动画"]
    B --> J["动画状态"]
    B --> K["环境状态"]
    B --> L["数据状态"]
```

## 2. 技术描述
- **前端**：React 18 + TypeScript + Vite
- **样式**：Tailwind CSS 3 + 自定义 CSS 动画
- **状态管理**：Zustand
- **图标**：Lucide React
- **动画技术**：Canvas API + CSS Animation + requestAnimationFrame
- **图表**：原生 SVG 实现实时曲线，无需额外图表库

## 3. 目录结构
```
src/
├── components/
│   ├── photosynthesis/
│   │   ├── Scene.tsx          # 主场景组件（植物、叶绿体）
│   │   ├── ParticleSystem.tsx # 粒子动画系统
│   │   ├── ControlPanel.tsx   # 控制面板
│   │   ├── DataMonitor.tsx    # 数据监测面板
│   │   └── ReactionFormula.tsx # 化学反应式展示
│   └── Empty.tsx
├── hooks/
│   ├── usePhotosynthesis.ts   # 光合作用逻辑 Hook
│   ├── useParticleAnimation.ts # 粒子动画 Hook
│   └── useTheme.ts
├── store/
│   └── usePhotosynthesisStore.ts # 状态管理
├── types/
│   └── photosynthesis.ts      # 类型定义
├── utils/
│   ├── particleUtils.ts       # 粒子工具函数
│   └── utils.ts
├── pages/
│   └── Home.tsx
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 路由定义
| 路由 | 用途 |
|------|------|
| / | 主页 - 光合作用演示动画 |

## 5. 核心数据模型

### 5.1 粒子类型
```typescript
interface Particle {
  id: string;
  type: 'h2o' | 'o2' | 'co2' | 'atp' | 'nadph' | 'glucose' | 'sunlight';
  x: number;
  y: number;
  vx: number;
  vy: number;
  opacity: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  path: { x: number; y: number }[];
  pathIndex: number;
}

interface AnimationState {
  isPlaying: boolean;
  speed: number;
  timeOfDay: 'day' | 'night';
  currentStage: 'light' | 'dark' | 'both';
  oxygenLevel: number;
  co2Level: number;
  glucoseLevel: number;
  atpLevel: number;
}
```

### 5.2 状态管理
```typescript
interface PhotosynthesisStore {
  animation: AnimationState;
  particles: Particle[];
  togglePlay: () => void;
  setSpeed: (speed: number) => void;
  toggleDayNight: () => void;
  setStage: (stage: 'light' | 'dark' | 'both') => void;
  updateLevels: (levels: Partial<AnimationState>) => void;
  addParticle: (particle: Particle) => void;
  removeParticle: (id: string) => void;
}
```

## 6. 技术实现要点

### 6.1 粒子动画系统
- 使用 Canvas API 进行高性能粒子渲染
- 通过 requestAnimationFrame 实现 60fps 流畅动画
- 每种分子类型有独立的运动路径和行为逻辑
- 粒子池管理，避免频繁创建销毁对象

### 6.2 昼夜环境系统
- CSS 变量控制背景渐变和整体色调
- 切换时使用 2s 平滑过渡动画
- 夜间模式下光反应停止，只显示呼吸作用

### 6.3 数据监测
- 使用 SVG polyline 绘制实时氧气浓度曲线
- 保留最近 60 秒的数据点
- 数值实时更新并带有平滑过渡效果

### 6.4 性能优化
- Canvas 分层渲染（背景层 + 粒子层）
- 离屏 canvas 预渲染静态元素
- 粒子数量上限控制（最多 150 个活跃粒子）
- requestAnimationFrame 自动暂停时停止动画循环
