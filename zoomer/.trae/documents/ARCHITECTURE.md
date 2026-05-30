## 1. 架构设计

```mermaid
graph TD
    A["用户交互层<br/>(React UI)"] --> B["状态管理层<br/>(Zustand)"]
    B --> C["分形渲染引擎<br/>(Canvas API)"]
    C --> D["核心算法层<br/>(曼德博集计算)"]
    
    subgraph "前端应用"
        A
        B
        C
        D
    end
    
    E["动画系统<br/>(requestAnimationFrame)"] --> C
    F["色彩映射模块"] --> C
    G["性能优化模块<br/>(Web Workers)"] --> D
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript + Vite@5
- **样式方案**: TailwindCSS@3
- **状态管理**: Zustand
- **图标库**: Lucide React
- **渲染技术**: HTML5 Canvas 2D API
- **动画引擎**: requestAnimationFrame + 自定义缓动函数
- **性能优化**: Web Workers 并行计算、自适应迭代次数

## 3. 目录结构

```
src/
├── components/
│   ├── MandelbrotCanvas.tsx    # 分形画布主组件
│   ├── ControlPanel.tsx        # 控制面板
│   ├── InfoPanel.tsx           # 信息面板
│   └── ColorSchemeSelector.tsx # 色彩方案选择器
├── hooks/
│   ├── useMandelbrotRenderer.ts # 分形渲染Hook
│   ├── useAnimationLoop.ts     # 动画循环Hook
│   └── useInteraction.ts       # 交互处理Hook
├── utils/
│   ├── mandelbrot.ts           # 曼德博集核心算法
│   ├── colorSchemes.ts         # 色彩映射方案
│   └── easing.ts               # 缓动函数
├── store/
│   └── useFractalStore.ts      # Zustand状态管理
├── workers/
│   └── mandelbrot.worker.ts    # Web Worker
├── pages/
│   └── Index.tsx               # 主页
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 核心数据结构

### 视口参数 (Viewport)
```typescript
interface Viewport {
  centerX: number;      // 中心X坐标 (复平面实部)
  centerY: number;      // 中心Y坐标 (复平面虚部)
  zoom: number;         // 缩放倍数
  iterationCount: number; // 迭代次数
}
```

### 色彩方案 (ColorScheme)
```typescript
interface ColorScheme {
  name: string;
  colors: [number, number, number][];  // RGB颜色控制点
  speed: number;       // 色彩循环速度
}
```

### 动画状态 (AnimationState)
```typescript
interface AnimationState {
  isAnimating: boolean;
  startViewport: Viewport;
  targetViewport: Viewport;
  startTime: number;
  duration: number;
  easing: (t: number) => number;
}
```

## 5. 核心算法

### 曼德博集迭代公式
对于复数 c = x + yi，迭代公式为：
- z₀ = 0
- zₙ₊₁ = zₙ² + c

如果 |zₙ| > 2，则该点不属于曼德博集，记录逃逸时间（迭代次数）。

### 平滑色彩算法
使用连续逃逸时间算法获得平滑色彩：
```
nu = log(log(|z|) / log(2)) / log(2)
smooth_iter = iteration + 1 - nu
```

### 自适应迭代次数
根据缩放级别动态调整迭代次数：
```
iterationCount = baseIterations * log(zoom + 1) / log(10)
```

## 6. 性能优化策略

1. **Web Workers**: 将计算密集型的分形计算移至Worker线程，避免阻塞UI
2. **渐进式渲染**: 先渲染低分辨率预览，再逐步提高精度
3. **自适应迭代**: 缩放倍数低时减少迭代次数，缩放倍数高时增加迭代次数
4. **离屏Canvas**: 使用OffscreenCanvas在Worker中直接渲染
5. **帧缓存**: 非动画状态下缓存渲染结果，避免重复计算

## 7. 色彩方案预设

| 方案名称 | 色彩特点 | 适用场景 |
|---------|---------|---------|
| 霓虹科幻 | 深蓝→紫色→青色→金色 | 科技感主题 |
| 复古朋克 | 橙红→粉红→紫色 | 复古电子风格 |
| 灰度艺术 | 黑→深灰→浅灰→白 | 极简艺术风格 |
| 彩虹光谱 | 红→橙→黄→绿→蓝→紫 | 炫彩视觉效果 |
| 火焰炽热 | 黑→红→橙→黄→白 | 热力图风格 |
| 深海幽蓝 | 黑→深蓝→青→浅蓝 | 深海探索感 |
