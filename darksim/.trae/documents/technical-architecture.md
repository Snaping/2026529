## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层"
        A["React UI层"] --> B["模拟画布组件 Canvas"]
        A --> C["控制面板组件"]
        A --> D["科普面板组件"]
        A --> E["数据仪表组件"]
    end

    subgraph "模拟引擎层"
        F["粒子系统核心"] --> G["引力计算模块"]
        F --> H["时间积分模块"]
        F --> I["碰撞/边界处理"]
        G --> J["Barnes-Hut优化<br/>(可选)"]
    end

    subgraph "渲染层"
        B --> K["Canvas 2D渲染器"]
        K --> L["辉光/拖尾效果"]
        K --> M["背景星空渲染"]
    end

    subgraph "状态管理层"
        N["Zustand Store"] --> O["模拟参数状态"]
        N --> P["UI状态"]
        N --> Q["实时统计数据"]
    end

    A --> N
    F --> N
    K --> N
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand
- **渲染方案**：Canvas 2D API（原生，无第三方渲染库）
- **物理引擎**：自研简化版N体引力模拟（直接在主线程用requestAnimationFrame驱动）
- **后端**：无（纯前端应用）
- **路由**：无多页面路由需求，单页应用

## 3. 项目结构

```
src/
├── components/
│   ├── SimulationCanvas.tsx    # 模拟画布主组件
│   ├── ControlPanel.tsx        # 控制面板
│   ├── DataDashboard.tsx       # 实时数据仪表
│   ├── SciencePanel.tsx        # 科普面板
│   ├── PresetSelector.tsx      # 预设场景选择
│   └── InteractionOverlay.tsx  # 鼠标交互覆盖层
├── engine/
│   ├── simulation.ts           # 模拟核心引擎
│   ├── particle.ts             # 粒子数据结构与操作
│   ├── gravity.ts              # 引力计算
│   ├── integrator.ts           # 时间积分器
│   └── presets.ts              # 预设场景定义
├── hooks/
│   ├── useSimulation.ts        # 模拟循环Hook
│   ├── useInteraction.ts       # 交互Hook
│   └── useStats.ts             # 统计计算Hook
├── store/
│   └── simulationStore.ts      # Zustand状态管理
├── pages/
│   └── Home.tsx                # 主页面
├── utils/
│   └── math.ts                 # 数学工具函数
├── App.tsx
└── main.tsx
```

## 4. 核心算法说明

### 4.1 引力计算

采用直接求和法计算粒子间引力，时间复杂度O(N²)。对于200-500粒子的规模，主线程可流畅运行。

```
F_ij = G * m_i * m_j / (r_ij² + ε²)
```

其中ε为软化参数，防止近距离时力发散。

### 4.2 时间积分

采用Leapfrog（蛙跳）积分法，比Euler法更好的能量守恒特性：

```
v(t + dt/2) = v(t) + a(t) * dt/2
x(t + dt) = x(t) + v(t + dt/2) * dt
a(t + dt) = F(x(t + dt)) / m
v(t + dt) = v(t + dt/2) + a(t + dt) * dt/2
```

### 4.3 渲染优化

- 使用离屏Canvas缓存静态背景（星空）
- 粒子辉光效果通过多层绘制实现（外层半透明大圆 + 内层亮芯）
- 拖尾效果通过半透明矩形覆盖实现帧叠加
- 统计数据每5帧更新一次，避免DOM频繁刷新
