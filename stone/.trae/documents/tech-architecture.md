## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React 18 应用"] --> B["React Router"]
        B --> C["首页"]
        B --> D["化石动画页"]
        B --> E["和田玉动画页"]
    end
    subgraph "动画引擎层"
        F["CSS 动画系统"]
        G["Canvas 渲染引擎"]
        H["粒子系统"]
    end
    D --> F
    D --> G
    D --> H
    E --> F
    E --> G
    E --> H
    subgraph "状态管理层"
        I["Zustand Store"]
    end
    A --> I
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **初始化工具**：vite-init
- **后端**：无（纯前端项目）
- **动画方案**：CSS Keyframes + Canvas API + requestAnimationFrame
- **状态管理**：Zustand
- **路由**：react-router-dom

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 首页，双主题入口导航 |
| `/fossil` | 化石形成过程动画页 |
| `/jade` | 和田玉形成过程动画页 |

## 4. 组件架构

### 4.1 公共组件

| 组件名 | 说明 |
|--------|------|
| `Navbar` | 顶部导航栏，毛玻璃效果 |
| `Timeline` | 可交互时间轴组件（支持纵向/横向） |
| `AnimationPlayer` | 动画播放控制器（播放/暂停/重播/进度条） |
| `KnowledgeCard` | 知识信息卡片 |
| `ParticleBackground` | 粒子背景效果 |

### 4.2 化石页面组件

| 组件名 | 说明 |
|--------|------|
| `FossilPage` | 化石形成主页面容器 |
| `DeathStage` | 阶段1：生物死亡动画 |
| `SedimentStage` | 阶段2：沉积覆盖动画 |
| `BurialStage` | 阶段3：埋藏压实动画 |
| `MineralizationStage` | 阶段4：矿化渗透动画 |
| `UpliftStage` | 阶段5：地质抬升动画 |
| `ExposureStage` | 阶段6：风化暴露动画 |

### 4.3 和田玉页面组件

| 组件名 | 说明 |
|--------|------|
| `JadePage` | 和田玉形成主页面容器 |
| `MagmaIntrusionStage` | 阶段1：岩浆侵入动画 |
| `ContactMetasomatismStage` | 阶段2：接触交代动画 |
| `MetamorphicCrystalStage` | 阶段3：变质结晶动画 |
| `TectonicMovementStage` | 阶段4：构造运动动画 |
| `RiverTransportStage` | 阶段5：河流搬运动画 |

## 5. 状态管理

```typescript
interface AnimationStore {
  currentStage: number;
  isPlaying: boolean;
  playbackSpeed: number;
  setStage: (stage: number) => void;
  togglePlay: () => void;
  reset: () => void;
  setSpeed: (speed: number) => void;
}
```

## 6. 动画技术方案

- **CSS动画**：用于阶段过渡、卡片滑入、时间轴脉冲等UI动画
- **Canvas API**：用于粒子系统、矿物质渗透、岩浆流动等复杂动画
- **requestAnimationFrame**：驱动Canvas动画循环，确保60fps流畅体验
- **CSS过渡**：阶段切换时的淡入淡出效果
