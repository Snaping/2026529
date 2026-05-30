## 1. 架构设计

```mermaid
graph TD
    A["React 应用层"] --> B["UI 组件层"]
    A --> C["3D 场景层"]
    B --> D["控制面板组件"]
    B --> E["信息面板组件"]
    B --> F["知识库组件"]
    C --> G["Three.js 渲染器"]
    C --> H["粒子系统"]
    C --> I["动画控制器"]
    H --> J["核心粒子"]
    H --> K["激波粒子"]
    H --> L["抛射物粒子"]
    H --> M["背景星场"]
    G --> N["后期处理 (Bloom, EffectComposer)"]
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3
- **3D 渲染**: Three.js@0.160
- **动画控制**: GSAP@3
- **UI 组件**: 自定义组件 + Lucide React 图标
- **无后端服务，纯前端静态应用**

## 3. 目录结构

```
src/
├── components/
│   ├── ControlPanel/      # 控制面板组件
│   ├── InfoPanel/         # 信息展示面板
│   ├── KnowledgeBase/     # 知识库组件
│   └── TypeSelector/      # 超新星类型选择器
├── scenes/
│   ├── SupernovaScene.ts  # 3D 场景主类
│   ├── particles/         # 粒子系统模块
│   │   ├── CoreParticles.ts
│   │   ├── ShockwaveParticles.ts
│   │   ├── EjectaParticles.ts
│   │   └── StarField.ts
│   └── effects/           # 特效模块
│       ├── BloomEffect.ts
│       └── PostProcessing.ts
├── hooks/
│   ├── useAnimation.ts    # 动画控制 Hook
│   └── useScene.ts        # 场景管理 Hook
├── data/
│   ├── supernovaTypes.ts  # 超新星类型数据
│   └── astronomyKnowledge.ts # 天文学知识数据
├── types/
│   └── index.ts           # TypeScript 类型定义
├── App.tsx
└── main.tsx
```

## 4. 核心组件说明

### 4.1 粒子系统架构

| 组件 | 用途 | 技术实现 |
|------|------|----------|
| CoreParticles | 模拟恒星核心塌缩过程 | BufferGeometry + PointsMaterial，动态缩小半径 |
| ShockwaveParticles | 激波向外传播效果 | RingGeometry + ShaderMaterial，扩张动画 |
| EjectaParticles | 外层物质抛射 | BufferGeometry + PointsMaterial，随机速度向量 |
| StarField | 背景星空环境 | InstancedBufferGeometry，高效渲染 |

### 4.2 动画阶段控制

| 阶段 | 时长 | 效果描述 |
|------|------|----------|
| 核心塌缩 | 0-2s | 核心粒子半径缩小，密度增加，亮度增强 |
| 反弹激波 | 2-3s | 激波从核心向外爆发，产生强烈闪光 |
| 物质抛射 | 3-8s | 大量粒子向外扩散，形成星云状结构 |
| 余辉扩散 | 8s+ | 抛射物继续扩散，亮度逐渐衰减 |

## 5. 超新星类型数据定义

```typescript
interface SupernovaType {
  id: string;
  name: string;
  chineseName: string;
  description: string;
  progenitorStar: string;
  mechanism: string;
  peakLuminosity: string;
  duration: string;
  spectrum: string;
  remnants: string;
  color: {
    core: string;
    shockwave: string;
    ejecta: string;
  };
  particleCount: {
    core: number;
    shockwave: number;
    ejecta: number;
  };
}
```

## 6. 天文学知识数据结构

```typescript
interface AstronomyTopic {
  id: string;
  title: string;
  category: 'mechanism' | 'phenomenon' | 'significance' | 'history';
  content: string;
  keyPoints: string[];
  relatedTopics: string[];
  imageHint?: string;
}
```

## 7. 性能优化策略

1. **粒子优化**: 使用 BufferGeometry 替代普通 Geometry，减少 draw call
2. **实例化渲染**: 背景星场使用 InstancedMesh 高效渲染
3. **LOD 策略**: 远距离粒子降低细节
4. **帧率控制**: 动画循环使用 requestAnimationFrame，自动适配屏幕刷新率
5. **资源预加载**: 纹理和着色器预编译
