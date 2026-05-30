## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React 应用"]
        B["Canvas 动画引擎"]
        C["Zustand 状态管理"]
    end
    subgraph "渲染层"
        D["海洋波浪渲染"]
        E["OWC 气室结构渲染"]
        F["空气粒子系统"]
        G["涡轮旋转渲染"]
        H["HUD 数据覆盖层"]
    end
    A --> B
    A --> C
    B --> D
    B --> E
    B --> F
    B --> G
    B --> H
    C --> B
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite
- **初始化工具**：vite-init（react-ts 模板）
- **后端**：无（纯前端项目）
- **动画引擎**：原生 Canvas 2D API + requestAnimationFrame
- **状态管理**：Zustand（管理波浪参数、播放状态、实时数据）
- **字体**：Orbitron（标题）+ Noto Sans SC（中文正文）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面 - OWC 波浪能转换器模拟动画 |

## 4. 组件架构

```mermaid
flowchart TB
    App["App"] --> SimPage["SimulationPage"]
    SimPage --> CanvasArea["CanvasArea - 核心动画画布"]
    SimPage --> SidePanel["SidePanel - 右侧面板"]
    SidePanel --> ControlPanel["ControlPanel - 交互控制"]
    SidePanel --> PrinciplePanel["PrinciplePanel - 原理说明"]
    SidePanel --> Dashboard["Dashboard - 数据仪表盘"]
    CanvasArea --> WaveRenderer["WaveRenderer - 海浪渲染"]
    CanvasArea --> ChamberRenderer["ChamberRenderer - 气室结构"]
    CanvasArea --> ParticleSystem["ParticleSystem - 空气粒子"]
    CanvasArea --> TurbineRenderer["TurbineRenderer - 涡轮渲染"]
```

## 5. 核心数据模型

### 5.1 Zustand Store 定义

```typescript
interface SimulationState {
  isPlaying: boolean;
  waveAmplitude: number;      // 波幅 0.5-3.0
  waveFrequency: number;      // 频率 0.3-2.0 Hz
  speedMultiplier: number;    // 速度倍率 0.5-3.0
  time: number;               // 模拟时间
  waterColumnDisplacement: number;  // 水柱位移
  chamberPressure: number;          // 气室压力
  turbineRPM: number;               // 涡轮转速
  instantPower: number;             // 瞬时功率
  currentPhase: 'crest' | 'rising' | 'trough' | 'falling';  // 当前阶段
}
```

### 5.2 物理模型

- **波浪模型**：多正弦波叠加 `y = Σ Aᵢ·sin(ωᵢ·t + φᵢ)`
- **水柱位移**：与波面高度在气室开口处成正比
- **气室压力**：`ΔP ∝ -dV/dt`（体积变化率，即水柱速度）
- **涡轮转速**：与气流速度成正比，威尔斯涡轮特性为始终同向旋转
- **功率输出**：`P ∝ ω·|ΔP|`

## 6. 文件结构

```
src/
├── components/
│   ├── CanvasArea.tsx          # 核心动画画布容器
│   ├── ControlPanel.tsx        # 交互控制面板
│   ├── PrinciplePanel.tsx      # 原理说明面板
│   ├── Dashboard.tsx           # 数据仪表盘
│   └── SidePanel.tsx           # 右侧面板容器
├── hooks/
│   └── useSimulation.ts        # 模拟动画循环 Hook
├── renderers/
│   ├── waveRenderer.ts         # 海浪渲染器
│   ├── chamberRenderer.ts      # 气室结构渲染器
│   ├── particleSystem.ts       # 空气粒子系统
│   └── turbineRenderer.ts      # 涡轮渲染器
├── store/
│   └── useSimulationStore.ts   # Zustand 状态管理
├── pages/
│   └── SimulationPage.tsx      # 模拟主页面
├── utils/
│   └── physics.ts              # 物理计算工具
├── App.tsx
└── main.tsx
```
