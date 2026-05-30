## 1. 架构设计

本项目采用纯前端架构，使用React + TypeScript + Vite构建，Canvas API实现动画渲染，无需后端服务。

```mermaid
graph TD
    A["用户界面层"] --> B["React组件"]
    B --> C["状态管理 (useState/useReducer)"]
    B --> D["动画控制模块"]
    D --> E["Canvas渲染引擎"]
    C --> F["NS模型核心算法"]
    F --> G["车辆元胞自动机"]
    F --> H["行人模拟"]
    F --> I["智能交通调度"]
    I --> J["红绿灯控制"]
    I --> K["可变限速"]
    C --> L["数据统计模块"]
```

## 2. 技术描述

- 前端：React@18 + TypeScript + Vite
- 样式：TailwindCSS@3
- 动画渲染：Canvas 2D API
- 状态管理：React Hooks (useState, useEffect, useRef, useReducer)
- 构建工具：Vite
- 部署：静态页面部署

## 3. 目录结构

```
simtraffic/
├── src/
│   ├── components/
│   │   ├── Canvas/              # Canvas渲染组件
│   │   ├── ControlPanel/        # 控制面板组件
│   │   ├── ParameterPanel/      # 参数调节面板
│   │   ├── SceneSelector/       # 场景选择器
│   │   └── StatsPanel/          # 数据统计面板
│   ├── models/
│   │   ├── NSModel.ts           # NS模型核心算法
│   │   ├── Vehicle.ts           # 车辆类
│   │   ├── Pedestrian.ts        # 行人类
│   │   └── TrafficLight.ts      # 交通灯类
│   ├── scenes/
│   │   ├── SingleLane.ts        # 单车道场景
│   │   ├── DoubleLane.ts        # 双车道场景
│   │   ├── Intersection.ts      # 十字路口场景
│   │   └── CityBlock.ts         # 城市街区场景
│   ├── utils/
│   │   ├── animation.ts         # 动画工具函数
│   │   └── stats.ts             # 统计工具函数
│   ├── types/
│   │   └── index.ts             # 类型定义
│   ├── App.tsx                  # 主应用组件
│   ├── main.tsx                 # 入口文件
│   └── index.css                # 全局样式
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── tsconfig.json
```

## 4. 核心算法定义

### 4.1 NS模型核心算法 (Nagel-Schreckenberg)

```typescript
// 车辆加速：如果当前速度小于最大速度，速度加1
accelerate(vehicle: Vehicle, maxSpeed: number): void

// 安全减速：如果与前车距离小于当前速度，减速到距离值
decelerate(vehicle: Vehicle, frontDistance: number): void

// 随机减速：以概率p随机减速1
randomDecelerate(vehicle: Vehicle, probability: number): void

// 位置更新：车辆移动v个元胞
move(vehicle: Vehicle): void
```

### 4.2 车辆接口定义

```typescript
interface Vehicle {
  id: number;
  position: number;
  lane: number;
  speed: number;
  maxSpeed: number;
  color: string;
  length: number;
}
```

### 4.3 行人接口定义

```typescript
interface Pedestrian {
  id: number;
  x: number;
  y: number;
  direction: 'left' | 'right' | 'up' | 'down';
  speed: number;
  waiting: boolean;
}
```

### 4.4 交通灯接口定义

```typescript
interface TrafficLight {
  id: number;
  x: number;
  y: number;
  state: 'red' | 'yellow' | 'green';
  timer: number;
  greenDuration: number;
  redDuration: number;
}
```

## 5. 配置参数

| 参数名称 | 默认值 | 取值范围 | 说明 |
|---------|--------|----------|------|
| vehicleDensity | 0.3 | 0.1 - 0.8 | 车辆密度 |
| maxSpeed | 5 | 1 - 10 | 最大速度 (元胞/步) |
| slowdownProbability | 0.3 | 0 - 1 | 随机减速概率 |
| animationSpeed | 10 | 1 - 30 | 动画帧率 (fps) |
| pedestrianCount | 10 | 0 - 50 | 行人数量 |
| enableTrafficLight | true | true/false | 启用红绿灯 |
| enableSmartControl | false | true/false | 启用智能调度 |
