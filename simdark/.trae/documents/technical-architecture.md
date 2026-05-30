## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A[Canvas渲染引擎] --> B[粒子系统]
        A --> C[辉光/拖尾特效]
        D[UI控制层] --> E[参数面板]
        D --> F[理论面板]
        D --> G[数据仪表]
    end
    subgraph "物理引擎层"
        H[N体引力计算器] --> I[Plummer软化]
        J[Leapfrog积分器] --> K[速度/位置更新]
        L[密度估算器] --> M[径向密度轮廓]
        N[能量监测器] --> O[动能/势能/总能量]
    end
    subgraph "状态管理"
        P[Zustand Store] --> Q[模拟参数]
        P --> R[运行状态]
        P --> S[统计数据]
    end
    B --> H
    H --> J
    J --> B
    L --> G
    N --> G
    E --> P
    P --> H
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS + Vite
- **项目初始化**：vite-init (react-ts 模板)
- **渲染**：HTML5 Canvas 2D (高性能粒子渲染)
- **状态管理**：Zustand
- **公式渲染**：KaTeX (轻量级LaTeX数学公式渲染)
- **图标**：lucide-react
- **后端**：无（纯前端模拟）
- **数据库**：无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 模拟主页（唯一页面，单页应用） |

## 4. 核心模块设计

### 4.1 物理引擎模块 (src/utils/physics.ts)

```
- computeForces(particles, G, softening): 计算所有粒子间引力
- leapfrogStep(particles, forces, dt): 蛙跳积分推进一步
- estimateDensity(particles, center, bins): 径向密度估计
- computeEnergy(particles, G, softening): 动能+势能+总能量
```

### 4.2 粒子系统模块 (src/utils/particles.ts)

```
- createUniformSphere(N, R): 均匀球内随机分布
- createDoubleHalo(N, R, separation): 双晕初始条件
- createCosmicWeb(N, R): 丝状结构初始条件
- addPerturbation(particles, amplitude): 添加密度扰动
```

### 4.3 渲染引擎模块 (src/utils/renderer.ts)

```
- renderParticles(ctx, particles, camera): 绘制粒子
- renderGlow(ctx, x, y, radius, color): 辉光效果
- renderDensityHeatmap(ctx, particles, camera): 密度热力图叠加
- renderTrails(ctx, trailBuffer): 粒子拖尾
```

### 4.4 状态管理 (src/store/simulationStore.ts)

```
- parameters: { N, G, softening, dt, initialRadius }
- status: 'idle' | 'running' | 'paused'
- statistics: { time, avgDensity, maxDensity, energy }
- activeScene: 'uniform' | 'double-halo' | 'cosmic-web'
```

## 5. 组件架构

```
App
├── SimulationCanvas        (Canvas画布 + 动画循环)
│   └── ParticleRenderer    (底层渲染逻辑)
├── ControlPanel            (左侧浮动控制)
│   ├── ParameterSliders    (物理参数滑块)
│   ├── PlaybackControls    (播放/暂停/重置)
│   └── SceneSelector       (预设场景选择)
├── TheoryPanel             (右侧理论面板)
│   ├── TheoryNav           (章节导航)
│   └── TheorySection       (各理论章节，含KaTeX公式)
├── DataDashboard           (底部数据条)
│   ├── StatCard            (单个统计数字)
│   └── MiniChart           (密度轮廓迷你图)
└── DensityProfile          (径向密度图弹窗)
```

## 6. 性能优化策略

- **Canvas离屏渲染**：辉光效果使用离屏Canvas混合
- **空间分区**（可选）：网格化加速邻近粒子搜索
- **requestAnimationFrame**：与浏览器刷新率同步
- **Web Worker**（扩展）：大规模粒子时将引力计算移至Worker
- **粒子LOD**：远距离粒子降级渲染

## 7. 关键算法伪码

### 7.1 引力计算（Plummer软化）

```
for i in 0..N-1:
  for j in i+1..N-1:
    r = pos[j] - pos[i]
    dist2 = dot(r, r) + eps²
    inv_dist3 = dist2^(-3/2)
    f = G * m[i] * m[j] * inv_dist3 * r
    force[i] += f
    force[j] -= f
```

### 7.2 Leapfrog积分

```
# 半步速度更新
v(t + dt/2) = v(t) + a(t) * dt/2
# 全步位置更新
x(t + dt) = x(t) + v(t + dt/2) * dt
# 计算新加速度
a(t + dt) = F(x(t + dt)) / m
# 半步速度更新
v(t + dt) = v(t + dt/2) + a(t + dt) * dt/2
```
