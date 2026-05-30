## 1. 架构设计

```mermaid
graph TD
    A["React App"] --> B["状态管理层 (Zustand)"]
    A --> C["组件层"]
    B --> D["睡眠周期数据"]
    B --> E["播放控制状态"]
    C --> F["BrainWaveCanvas 脑波组件"]
    C --> G["EyeAnimation 眼动组件"]
    C --> H["Timeline 时间轴组件"]
    C --> I["DreamAnalysis 梦境解析组件"]
    C --> J["ControlPanel 控制面板组件"]
    C --> K["StarBackground 星空背景组件"]
    F --> L["Canvas API 波形绘制"]
    G --> M["SVG + CSS 动画"]
    I --> N["梦境数据 (mock)"]
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3
- **状态管理**: Zustand
- **图标库**: lucide-react
- **动画方案**: 
  - Canvas API (脑波绘制)
  - CSS Animations/Transitions
  - requestAnimationFrame (高频动画)

## 3. 数据模型

### 3.1 睡眠阶段定义

```typescript
interface SleepStage {
  id: 'wake' | 'n1' | 'n2' | 'n3' | 'rem';
  name: string;
  nameCn: string;
  duration: number;
  color: string;
  description: string;
  brainWaves: BrainWaveConfig;
  eyeMovement: EyeMovementConfig;
  dreamInfo: DreamInfo;
}

interface BrainWaveConfig {
  delta: { amplitude: number; frequency: number };
  theta: { amplitude: number; frequency: number };
  alpha: { amplitude: number; frequency: number };
  beta: { amplitude: number; frequency: number };
}

interface EyeMovementConfig {
  type: 'still' | 'slow' | 'rapid' | 'none';
  speed: number;
  range: number;
}

interface DreamInfo {
  hasDreams: boolean;
  dreamType: string;
  characteristics: string[];
  analysis: string;
  psychologicalMeaning: string;
}
```

### 3.2 播放状态

```typescript
interface PlayState {
  isPlaying: boolean;
  currentStage: SleepStage['id'];
  currentTime: number;
  cycleTime: number;
  speed: number;
}
```

## 4. 核心组件结构

```
src/
├── components/
│   ├── BrainWaveCanvas.tsx    # 脑波Canvas动画
│   ├── EyeAnimation.tsx       # 眼球运动SVG动画
│   ├── SleepTimeline.tsx      # 睡眠周期时间轴
│   ├── DreamAnalysis.tsx      # 梦境解析面板
│   ├── ControlPanel.tsx       # 播放控制面板
│   ├── StarBackground.tsx     # 星空背景效果
│   └── StageInfoCard.tsx      # 阶段信息卡片
├── hooks/
│   ├── useSleepCycle.ts       # 睡眠周期逻辑hook
│   └── useAnimationFrame.ts   # 动画帧hook
├── store/
│   └── useSleepStore.ts       # Zustand状态管理
├── data/
│   └── sleepData.ts           # 睡眠阶段数据
├── types/
│   └── sleep.ts               # 类型定义
├── utils/
│   └── waveGenerator.ts       # 波形生成工具
├── App.tsx
└── main.tsx
```

## 5. 动画实现方案

### 5.1 脑波动画
- 使用 Canvas 2D API 实时绘制
- 采用叠加正弦波算法模拟真实脑波
- 不同频段使用不同颜色和透明度
- 波形随睡眠阶段平滑过渡

### 5.2 眼动动画
- SVG 实现眼球和眼睑结构
- REM阶段：requestAnimationFrame 驱动快速随机运动
- NREM阶段：CSS transition 实现缓慢移动或静止
- 眼睑开合动画模拟睡眠深度

### 5.3 星空背景
- Canvas 粒子系统
- 随机生成星星位置和大小
- 缓慢的闪烁和漂移效果
- 性能优化：对象池复用粒子
