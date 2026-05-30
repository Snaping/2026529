## 1. 架构设计

```mermaid
graph TD
    A["用户界面层 (React)"] --> B["状态管理层 (Zustand)"]
    B --> C["音频处理层 (Web Audio API)"]
    B --> D["可视化层 (Canvas API)"]
    
    C --> C1["脉冲响应生成器"]
    C --> C2["ConvolverNode 卷积处理器"]
    C --> C3["AnalyserNode 频谱分析"]
    C --> C4["干湿信号混合器"]
    
    D --> D1["脉冲响应波形绘制"]
    D --> D2["频谱柱状图绘制"]
    D --> D3["房间声波传播动画"]
    D --> D4["频率响应曲线绘制"]
    
    A --> A1["控制面板组件"]
    A --> A2["脉冲响应组件"]
    A --> A3["频谱分析组件"]
    A --> A4["房间模拟组件"]
    A --> A5["原理说明组件"]
```

## 2. 技术描述

- **前端框架**: React 18 + TypeScript + Vite
- **样式方案**: TailwindCSS 3 + CSS 变量
- **状态管理**: Zustand
- **图标库**: lucide-react
- **音频处理**: Web Audio API (原生 API，无需额外库)
- **可视化**: HTML5 Canvas API + requestAnimationFrame
- **初始化工具**: vite-init

## 3. 核心数据结构

### 3.1 房间参数类型

```typescript
interface RoomParams {
  roomSize: number;           // 房间大小 (1-10)
  wallMaterial: WallMaterial; // 墙壁材质
  decayTime: number;          // 衰减时间 (0.1-5.0秒)
  wetDryMix: number;          // 干湿比 (0-100%)
  preDelay: number;           // 预延迟 (0-100ms)
  diffusion: number;          // 扩散度 (0-100%)
}

type WallMaterial = 
  | 'concrete'    // 混凝土 - 高反射
  | 'brick'       // 砖块 - 中高反射
  | 'wood'        // 木质 - 中等反射
  | 'carpet'      // 地毯 - 中低反射
  | 'foam'        // 吸音棉 - 低反射
  | 'curtain';    // 窗帘 - 低频吸收

interface MaterialProperties {
  name: string;
  absorption: { [key: string]: number }; // 各频段吸声系数
  reflection: number;      // 反射系数
  color: string;          // 可视化颜色
}
```

### 3.2 音频状态类型

```typescript
interface AudioState {
  isPlaying: boolean;
  impulseResponse: Float32Array;
  drySpectrum: Float32Array;
  wetSpectrum: Float32Array;
  frequencyResponse: { freq: number; db: number }[];
}
```

## 4. 模块设计

### 4.1 自定义 Hooks

| Hook 名称 | 功能描述 |
|-----------|----------|
| `useAudioEngine` | 封装 Web Audio API 逻辑，管理音频上下文、卷积器、分析器 |
| `useImpulseResponse` | 生成脉冲响应，根据房间参数计算 IR 波形 |
| `useReverbSimulation` | 整合混响算法，处理参数变化时的实时更新 |
| `useCanvasAnimation` | Canvas 动画循环管理，处理 requestAnimationFrame |

### 4.2 组件结构

```
src/
├── components/
│   ├── ControlPanel/         # 控制面板
│   │   ├── Slider.tsx       # 自定义滑块
│   │   ├── MaterialSelector.tsx  # 材质选择器
│   │   └── index.tsx
│   ├── ImpulseResponse/      # 脉冲响应可视化
│   │   ├── WaveformCanvas.tsx
│   │   └── index.tsx
│   ├── SpectrumAnalyzer/     # 频谱分析
│   │   ├── SpectrumBars.tsx
│   │   ├── FrequencyCurve.tsx
│   │   └── index.tsx
│   ├── RoomSimulation/       # 房间声学模拟
│   │   ├── RoomCanvas.tsx
│   │   └── index.tsx
│   └── EducationPanel/       # 原理说明
│       ├── AccordionCard.tsx
│       └── index.tsx
├── hooks/
│   ├── useAudioEngine.ts
│   ├── useImpulseResponse.ts
│   ├── useReverbSimulation.ts
│   └── useCanvasAnimation.ts
├── utils/
│   ├── audioMath.ts          # 音频数学计算
│   ├── reverbAlgorithms.ts   # 混响算法实现
│   └── materialPresets.ts    # 材质预设数据
├── store/
│   └── useAppStore.ts        # Zustand 状态管理
├── types/
│   └── audio.ts              # 类型定义
├── App.tsx
└── main.tsx
```

## 5. 关键算法

### 5.1 脉冲响应生成

基于房间参数合成脉冲响应：
- 预延迟段：根据房间大小计算直达声到达时间
- 早期反射：根据图像源法 (Image Source Method) 计算前 20 个反射
- 后期混响：指数衰减噪声，加入扩散和调制

### 5.2 频谱分析

使用 FFT (Fast Fourier Transform) 通过 Web Audio API 的 AnalyserNode 获取：
- 时域数据 → 脉冲响应波形
- 频域数据 → 频谱柱状图
- 频率响应 → 干/湿信号对比

### 5.3 声波传播模拟

在 2D 俯视图中：
- 声波以同心圆方式从声源扩散
- 遇到墙壁边界产生反射波
- 反射强度根据材质衰减
- 使用射线法追踪反射路径

## 6. 性能优化

- Web Audio API 音频处理在独立线程运行
- Canvas 使用离屏缓冲减少重绘
- 所有动画使用 requestAnimationFrame 同步
- 脉冲响应预计算缓存，参数变化时按需更新
- 频谱数据降采样以适应显示分辨率
