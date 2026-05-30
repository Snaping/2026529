## 1. 架构设计

```mermaid
graph TD
    A["浏览器端 (React SPA)"] --> B["主应用容器 (App.tsx)"]
    B --> C["路由管理 (React Router)"]
    B --> D["全局状态 (Context API)"]
    B --> E["Canvas渲染引擎"]
    
    C --> C1["/ 演示控制台"]
    C --> C2["/explore 磁场探索"]
    C --> C3["/applications 应用展示"]
    
    E --> E1["磁场计算模块"]
    E --> E2["磁场线渲染器"]
    E --> E3["粒子系统 (磁屑)"]
    E --> E4["热力图渲染器"]
    
    D --> D1["磁铁配置状态"]
    D --> D2["动画参数状态"]
    D --> D3["显示选项状态"]
    
    E1 --> F1["毕奥-萨伐尔定律计算"]
    E1 --> F2["磁偶极子模型"]
    E1 --> F3["场强梯度计算"]
    
    E3 --> G1["粒子运动物理"]
    E3 --> G2["布朗运动模拟"]
    E3 --> G3["碰撞检测"]
    
    style A fill:#0a1628,stroke:#3b82f6,color:#fff
    style E fill:#1e293b,stroke:#06b6d4,color:#fff
    style E1 fill:#1e3a5f,stroke:#f97316,color:#fff
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3 + 自定义CSS变量
- **路由管理**: React Router DOM@6
- **Canvas渲染**: 原生Canvas 2D API + 自定义渲染循环
- **动画引擎**: requestAnimationFrame + 自定义时间轴管理
- **物理计算**: 纯JavaScript实现毕奥-萨伐尔定律和磁偶极子模型
- **字体**: Google Fonts (Orbitron, Inter)

## 3. 核心技术实现

### 3.1 磁场计算算法

基于磁偶极子模型计算磁场强度和方向：
```
B = (μ₀ / 4π) * [3(m·r̂)r̂ - m] / r³
```
其中：
- μ₀：真空磁导率
- m：磁偶极矩矢量
- r：观测点相对于偶极子的位置矢量
- r̂：位置单位矢量

### 3.2 磁场线追踪算法

采用四阶龙格-库塔(RK4)方法沿磁场方向积分追踪磁场线：
```
k1 = h * f(x, t)
k2 = h * f(x + k1/2, t + h/2)
k3 = h * f(x + k2/2, t + h/2)
k4 = h * f(x + k3, t + h)
x(t+h) = x(t) + (k1 + 2k2 + 2k3 + k4) / 6
```

### 3.3 粒子系统架构

每个磁屑粒子包含：
- 位置 (x, y)
- 速度 (vx, vy)
- 角度 θ
- 尺寸 size
- 生命周期 age

## 4. 目录结构

```
src/
├── components/
│   ├── layout/
│   │   ├── Header.tsx          # 顶部导航
│   │   └── Navigation.tsx      # 页面导航
│   ├── canvas/
│   │   ├── MagneticCanvas.tsx  # 磁场画布主组件
│   │   ├── FieldLineRenderer.ts # 磁场线渲染器
│   │   ├── ParticleSystem.tsx  # 粒子系统
│   │   └── HeatmapRenderer.ts  # 热力图渲染
│   ├── controls/
│   │   ├── ControlPanel.tsx    # 控制面板
│   │   ├── MagnetSelector.tsx  # 磁铁选择器
│   │   ├── ParameterSlider.tsx # 参数滑块
│   │   └── CompassProbe.tsx    # 探测指针
│   └── ui/
│       ├── GlassCard.tsx       # 玻璃拟态卡片
│       └── GlowButton.tsx      # 发光按钮
├── hooks/
│   ├── useMagneticField.ts     # 磁场计算Hook
│   ├── useAnimationLoop.ts     # 动画循环Hook
│   └── useCanvas.ts            # Canvas管理Hook
├── physics/
│   ├── MagneticField.ts        # 磁场计算核心
│   ├── FieldLineTracer.ts      # 磁场线追踪
│   └── ParticlePhysics.ts      # 粒子物理
├── types/
│   └── magnetic.ts             # 类型定义
├── contexts/
│   └── SimulationContext.tsx   # 模拟状态管理
├── pages/
│   ├── ConsolePage.tsx         # 演示控制台
│   ├── ExplorePage.tsx         # 磁场探索
│   └── ApplicationsPage.tsx    # 应用展示
├── utils/
│   ├── math.ts                 # 数学工具
│   └── colors.ts               # 颜色工具
├── App.tsx
├── main.tsx
└── index.css
```

## 5. 路由定义

| 路由 | 页面 | 用途 |
|-------|------|------|
| `/` | 演示控制台 | 主页面，包含磁铁演示、磁场线和磁屑动画 |
| `/explore` | 磁场探索 | 交互式探测、热力图展示 |
| `/applications` | 应用展示 | 磁场应用案例和原理解析 |

## 6. 核心数据模型

### 6.1 磁铁配置

```typescript
interface MagnetConfig {
  type: 'bar' | 'horseshoe';
  position: { x: number; y: number };
  rotation: number;
  strength: number;
  size: { width: number; height: number };
  poleSeparation: number;
}
```

### 6.2 磁场点数据

```typescript
interface FieldPoint {
  position: { x: number; y: number };
  field: { Bx: number; By: number };
  magnitude: number;
  angle: number;
}
```

### 6.3 粒子数据

```typescript
interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  size: number;
  age: number;
  maxAge: number;
}
```

### 6.4 模拟参数

```typescript
interface SimulationParams {
  fieldLineDensity: number;
  particleCount: number;
  animationSpeed: number;
  showFieldLines: boolean;
  showParticles: boolean;
  showHeatmap: boolean;
  lineOpacity: number;
  particleOpacity: number;
}
```

## 7. 性能优化策略

1. **空间分区**：使用网格空间分区减少粒子碰撞检测复杂度
2. **对象池**：粒子对象复用，避免频繁GC
3. **离屏Canvas**：热力图预渲染到离屏Canvas
4. **帧率自适应**：根据设备性能动态调整粒子数量和渲染精度
5. **Web Worker**：磁场计算移至Web Worker，避免阻塞主线程
6. **增量渲染**：磁场线采用增量更新而非全量重绘
