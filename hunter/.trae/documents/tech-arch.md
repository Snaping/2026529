## 1. 架构设计

```mermaid
graph TD
    subgraph "前端应用层"
        A["React 应用入口"] --> B["主场景页面"]
        B --> C["3D场景渲染器"]
        B --> D["UI控制面板"]
        B --> E["信息展示组件"]
    end
    
    subgraph "3D渲染层"
        C --> F["React Three Fiber"]
        F --> G["Three.js"]
        G --> H["WebGL 2.0"]
    end
    
    subgraph "场景组件层"
        I["环境系统"] --> F
        J["生物系统"] --> F
        K["动画系统"] --> F
        L["后期处理"] --> F
    end
    
    subgraph "数据与逻辑层"
        M["运动捕捉数据"] --> K
        N["行为AI引擎"] --> J
        O["状态管理 (Zustand)"] --> B
    end
    
    subgraph "工具库"
        P["@react-three/drei"] --> F
        Q["@react-three/postprocessing"] --> L
        R["three-custom-shader-material"] --> G
    end
```

## 2. 技术描述

- **前端框架**：React@18.3.1 + TypeScript@5.8.3
- **构建工具**：Vite@6.3.5
- **样式方案**：TailwindCSS@3.4.17
- **状态管理**：Zustand@5.0.3
- **3D渲染引擎**：Three.js@0.160.0
- **React 3D 绑定**：@react-three/fiber@8.15.12
- **3D 组件库**：@react-three/drei@9.92.7
- **后期处理**：@react-three/postprocessing@2.15.11
- **动画库**：three-stdlib@2.29.4
- **物理模拟**：使用自定义运动学系统（无需完整物理引擎）

## 3. 目录结构

```
src/
├── components/
│   ├── scene/
│   │   ├── Environment.tsx      # 环境系统（天空、地形、植被）
│   │   ├── Smilodon.tsx         # 剑齿虎组件
│   │   ├── Mammoth.tsx          # 猛犸象组件
│   │   ├── Megatherium.tsx      # 大地懒组件
│   │   ├── Prey.tsx             # 通用猎物组件
│   │   └── Vegetation.tsx       # 植被系统
│   ├── ui/
│   │   ├── ControlPanel.tsx     # 控制面板
│   │   ├── InfoPanel.tsx        # 信息面板
│   │   ├── LoadingScreen.tsx    # 加载界面
│   │   └── TopBar.tsx           # 顶部信息栏
│   └── controls/
│       ├── CameraRig.tsx        # 相机控制系统
│       └── OrbitControls.tsx    # 轨道控制器
├── hooks/
│   ├── useAnimation.ts          # 动画控制Hook
│   ├── useBehaviorAI.ts         # 行为AI Hook
│   └── useSceneState.ts         # 场景状态Hook
├── store/
│   └── sceneStore.ts            # Zustand 状态管理
├── types/
│   ├── animation.ts             # 动画类型定义
│   ├── creatures.ts             # 生物类型定义
│   └── scene.ts                 # 场景类型定义
├── utils/
│   ├── animationUtils.ts        # 动画工具函数
│   ├── modelUtils.ts            # 模型工具函数
│   └── procedural.ts            # 程序化生成工具
├── data/
│   └── motionCapture/           # 运动捕捉数据（程序化模拟）
├── pages/
│   └── Home.tsx                 # 主场景页面
└── App.tsx                      # 应用入口
```

## 4. 核心模块说明

### 4.1 场景渲染模块

- 使用 React Three Fiber 声明式构建 3D 场景
- 程序化生成地形（Perlin 噪声）
- 实例化渲染植被系统（InstancedMesh）
- 自定义天空盒和大气散射着色器

### 4.2 生物建模模块

- 程序化生成低多边形古生物模型
- 骨骼装配和蒙皮系统
- 基于混合形状（Blend Shapes）的面部表情

### 4.3 动画系统模块

- 程序化运动捕捉数据模拟（基于真实猫科动物运动学）
- 动画状态机管理（Idle → Walk → Run → Stalk → Pounce → Bite）
- 动画混合和过渡（Animation Blending）
- 反向运动学（IK）用于足部贴合地形

### 4.4 行为AI模块

- 有限状态机（FSM）驱动生物行为
- 感知系统（视觉、听觉范围检测）
- 路径规划和避障
- 捕猎行为状态链：搜索 → 追踪 → 潜伏 → 突袭 → 终结

### 4.5 相机系统模块

- 多种相机模式：自由视角、跟随视角、电影视角、特写视角
- 平滑相机过渡和阻尼
- 碰撞检测防止穿墙

## 5. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主场景页面，包含完整的3D捕猎场景 |

## 6. 数据模型

### 6.1 生物数据模型

```mermaid
classDiagram
    class Creature {
        +String id
        +String species
        +Vector3 position
        +Quaternion rotation
        +Number health
        +Number stamina
        +String currentState
        +AnimationMixer mixer
        +update(delta) void
    }
    
    class Smilodon {
        +Number biteForce
        +Number detectionRange
        +stalk(prey) void
        +pounce(prey) void
    }
    
    class Prey {
        +Number alertness
        +Number speed
        +flee(predator) void
        +graze() void
    }
    
    Creature <|-- Smilodon
    Creature <|-- Prey
```

### 6.2 动画数据模型

```typescript
interface MotionClip {
  name: string;
  duration: number;
  tracks: Array<{
    nodeName: string;
    property: 'position' | 'rotation' | 'scale';
    times: number[];
    values: number[];
  }>;
}

interface AnimationState {
  current: string;
  target: string;
  blendWeight: number;
  speed: number;
}

interface CreatureState {
  id: string;
  species: 'smilodon' | 'mammoth' | 'megatherium' | 'horse' | 'wolf';
  position: [number, number, number];
  rotation: [number, number, number, number];
  animation: AnimationState;
  health: number;
  behavior: 'idle' | 'walk' | 'run' | 'stalk' | 'pounce' | 'flee' | 'graze';
}

interface SceneState {
  isPlaying: boolean;
  timeScale: number;
  currentTime: number;
  cameraMode: 'free' | 'follow' | 'cinematic' | 'closeup';
  creatures: CreatureState[];
  selectedCreature: string | null;
  huntPhase: 'setup' | 'stalking' | 'chase' | 'confrontation' | 'conclusion';
}
```

## 7. 性能优化策略

1. **模型优化**：使用低多边形模型配合法线贴图
2. **实例化渲染**：植被使用 InstancedMesh，单次 draw call 渲染数千个物体
3. **LOD系统**：远处生物和植被使用简化模型
4. **视锥体剔除**：Three.js 内置视锥体剔除
5. **阴影优化**：使用 PCF 软阴影，限制阴影距离
6. **动画优化**：关键帧简化，GPU 蒙皮
7. **后期处理**：根据设备性能动态调整后期效果质量

## 8. 浏览器兼容性

- 支持 WebGL 2.0 的现代浏览器（Chrome 90+, Firefox 80+, Safari 15+）
- 使用 WebGL 1.0 降级方案
- 响应式设计，支持多种屏幕尺寸
