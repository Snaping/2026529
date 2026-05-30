## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React UI层"] --> B["状态管理(Zustand)"]
        C["Three.js渲染层"] --> D["自定义WebGL着色器"]
        E["物理引擎层"] --> F["SPH求解器"]
        E --> G["Navier-Stokes求解器"]
    end
    subgraph "数据层"
        H["粒子数据缓冲区"]
        I["物理参数配置"]
        J["场景预设数据"]
    end
    subgraph "工具层"
        K["性能监控"]
        L["数学工具库"]
        M["分析计算工具"]
    end
    A --> E
    B --> I
    C --> H
    F --> H
    G --> H
    M --> H
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript + Vite@5
- **3D渲染**: Three.js@0.160 + @react-three/fiber@8 + @react-three/drei@9 + @react-three/postprocessing@2
- **状态管理**: Zustand@4
- **样式方案**: TailwindCSS@3
- **UI组件**: Radix UI + lucide-react图标
- **物理算法**: 光滑粒子流体动力学(SPH) + 简化Navier-Stokes方程
- **性能优化**: WebGL InstancedMesh，空间网格哈希，多线程计算(Web Workers)

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主模拟页面，包含3D场景、控制面板、分析面板 |

## 4. 数据模型

### 4.1 粒子数据结构

```mermaid
erDiagram
    PARTICLE {
        Float32Array position
        Float32Array velocity
        Float32Array acceleration
        Float32Array density
        Float32Array pressure
        Float32Array color
        int id
    }
    
    SIMULATION_PARAMS {
        float viscosity
        float restDensity
        float stiffness
        float surfaceTension
        float gravity
        float damping
        int particleCount
    }
    
    SCENE_PRESET {
        string id
        string name
        string description
        string type
        SIMULATION_PARAMS params
        array obstacles
        string thumbnail
    }
```

### 4.2 核心类型定义

```typescript
interface Vector3 {
  x: number;
  y: number;
  z: number;
}

interface Particle {
  position: Vector3;
  velocity: Vector3;
  acceleration: Vector3;
  density: number;
  pressure: number;
  id: number;
}

interface SimulationParams {
  viscosity: number;
  restDensity: number;
  stiffness: number;
  surfaceTension: number;
  gravity: number;
  damping: number;
  particleCount: number;
  smoothingRadius: number;
}

interface ScenePreset {
  id: string;
  name: string;
  description: string;
  type: 'water' | 'air' | 'smoke' | 'custom';
  params: Partial<SimulationParams>;
  obstacles: Obstacle[];
  initialConditions: ParticleInitializer;
}

interface AnalysisData {
  avgVelocity: number;
  maxVelocity: number;
  avgPressure: number;
  maxPressure: number;
  vorticity: number;
  reynoldsNumber: number;
}
```

## 5. 性能优化策略

1. **空间网格哈希**: O(n)邻居搜索，替代O(n²)暴力搜索
2. **GPU加速**: 使用WebGL着色器进行粒子位置更新和渲染
3. **内存池**: 预分配粒子数组，避免频繁GC
4. **LOD系统**: 根据距离动态调整粒子渲染细节
5. **帧时间预算**: 物理计算和渲染分离，确保稳定帧率
6. **Web Worker**: 重度物理计算移至后台线程
