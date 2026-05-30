
## 1. 架构设计

```mermaid
graph TB
    subgraph "前端应用"
        A["React App"] --> B["3D场景模块 (Three.js)"]
        A --> C["UI组件 (React)"]
        A --> D["状态管理 (useState/useRef)"]
        B --> E["双黑洞系统"]
        B --> F["引力波网格"]
        B --> G["星空背景"]
        C --> H["控制面板"]
        C --> I["波形图表"]
        C --> J["信息展示"]
        D --> K["物理参数"]
        D --> L["动画状态"]
    end
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **3D渲染**: Three.js + @react-three/fiber + @react-three/drei
- **后处理效果**: @react-three/postprocessing
- **样式方案**: TailwindCSS@3
- **图表绘制**: Canvas API 原生绘制波形图

## 3. 目录结构

```
src/
├── components/
│   ├── Scene3D/          # 3D场景组件
│   │   ├── BlackHoles.tsx    # 双黑洞组件
│   │   ├── GravityWaves.tsx  # 引力波网格组件
│   │   ├── StarField.tsx     # 星空背景组件
│   │   └── Detector.tsx      # 探测器组件
│   ├── ControlPanel/      # 控制面板
│   │   ├── PlayControls.tsx  # 播放控制
│   │   ├── ParamSliders.tsx  # 参数滑块
│   │   └── Presets.tsx       # 预设场景
│   ├── WaveformChart.tsx  # 波形图表
│   └── InfoPanel.tsx      # 信息面板
├── hooks/
│   ├── usePhysics.ts      # 物理计算hook
│   └── useAnimation.ts    # 动画控制hook
├── utils/
│   ├── physics.ts         # 物理公式计算
│   └── constants.ts       # 物理常量
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 核心数据结构

```typescript
// 黑洞参数
interface BlackHole {
  mass: number;           // 质量 (太阳质量)
  position: [number, number, number];
  velocity: [number, number, number];
  eventHorizon: number;   // 事件视界半径
}

// 引力波参数
interface GravityWaveParams {
  amplitude: number;      // 振幅
  frequency: number;      // 频率
  wavelength: number;     // 波长
  speed: number;          // 传播速度
}

// 模拟状态
interface SimulationState {
  isPlaying: boolean;
  time: number;           // 模拟时间
  timeScale: number;      // 时间缩放
  blackHoles: BlackHole[];
  waveParams: GravityWaveParams;
  showGrid: boolean;
  showOrbit: boolean;
}
```

## 5. 物理计算核心

1. **开普勒第三定律**：计算轨道周期
   - T² = (4π²a³) / G(M₁+M₂)

2. **引力波频率**：
   - f_gw = 2 × f_orbital (双黑洞系统)

3. **引力波应变振幅**：
   - h = (4G/c⁴) × (M₁M₂/(M₁+M₂)) × (ω²r²/d)

4. **轨道衰减**：由于引力波辐射能量损失
   - da/dt = - (64G³M₁M₂(M₁+M₂)) / (5c⁵a³)
