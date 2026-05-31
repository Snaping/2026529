## 1. 架构设计

```mermaid
flowchart TD
    "React App" --> "Home 页面"
    "Home 页面" --> "OWCSimulation 组件"
    "OWCSimulation 组件" --> "Canvas 动画引擎"
    "OWCSimulation 组件" --> "参数控制面板"
    "OWCSimulation 组件" --> "原理说明面板"
    "OWCSimulation 组件" --> "能量指标面板"
    "Canvas 动画引擎" --> "WaveRenderer 波浪渲染"
    "Canvas 动画引擎" --> "ChamberRenderer 气室渲染"
    "Canvas 动画引擎" --> "AirflowRenderer 气流渲染"
    "Canvas 动画引擎" --> "TurbineRenderer 涡轮渲染"
    "Canvas 动画引擎" --> "LabelRenderer 标注渲染"
    "参数控制面板" --> "Zustand Store"
    "Zustand Store" --> "Canvas 动画引擎"
```

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 状态管理：Zustand（管理模拟参数与动画状态）
- 动画：HTML5 Canvas 2D API + requestAnimationFrame
- 初始化工具：已有 Vite 项目脚手架，无需重新初始化
- 后端：无（纯前端项目）
- 数据库：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面，包含 OWC 模拟动画与交互控制 |

## 4. API 定义

无后端 API，所有数据均为前端模拟计算。

## 5. 组件架构

### 5.1 组件层级

```
App
  └── Home
        └── OWCSimulation（主容器）
              ├── SimulationCanvas（Canvas 动画核心）
              │     ├── 波浪渲染层
              │     ├── 气室结构渲染层
              │     ├── 水柱振荡渲染层
              │     ├── 气流粒子渲染层
              │     ├── 涡轮渲染层
              │     └── 标注渲染层
              ├── ControlPanel（参数控制）
              ├── PrinciplePanel（原理说明）
              └── EnergyIndicator（能量指标）
```

### 5.2 Zustand Store 设计

```typescript
interface OWCStore {
  waveHeight: number;       // 波高 0.5-3.0 m
  waveFrequency: number;    // 波频 0.1-1.0 Hz
  chamberWidth: number;     // 气室宽度
  chamberHeight: number;    // 气室高度
  isPlaying: boolean;       // 动画播放/暂停
  currentPhase: 'compression' | 'expansion';  // 当前阶段
  turbineRPM: number;       // 涡轮转速
  powerOutput: number;      // 功率输出 kW
  setWaveHeight: (v: number) => void;
  setWaveFrequency: (v: number) => void;
  setChamberWidth: (v: number) => void;
  setChamberHeight: (v: number) => void;
  togglePlay: () => void;
}
```

### 5.3 Canvas 渲染流程

每一帧（requestAnimationFrame）：
1. 清空画布
2. 计算当前时间对应的波浪位置（正弦函数叠加）
3. 绘制海底与海水背景
4. 绘制 OWC 气室结构（混凝土壁、开口）
5. 计算气室内水柱位置（受波浪驱动）
6. 绘制气室内水柱
7. 根据水柱运动方向计算气流方向与速度
8. 绘制气流粒子（上排气/下吸气）
9. 绘制 Wells 涡轮（根据气流速度旋转）
10. 绘制发电机与电力输出指示
11. 绘制标注文字与箭头
12. 更新 Zustand store 中的实时数据

## 6. 数据模型

无需数据库，所有计算参数通过 Zustand store 在前端维护。
