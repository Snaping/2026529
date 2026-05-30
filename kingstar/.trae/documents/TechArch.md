# 行星凌日几何动画演示平台 - 技术架构文档

## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层"
        A["React 组件层"] --> B["Canvas 渲染层"]
        A --> C["UI 交互层"]
        B --> D["物理引擎/动画循环"]
        C --> E["状态管理 (React Hooks)"]
    end
    
    subgraph "数据层"
        F["天文常数配置"] --> D
        G["知识点数据"] --> E
        H["学科解析内容"] --> E
    end
    
    subgraph "工具层"
        I["数学计算工具"] --> D
        J["坐标转换工具"] --> D
    end
```

## 2. 技术描述

- **前端框架**: React@18 + TypeScript + Vite
- **样式方案**: TailwindCSS@3 + CSS Variables
- **动画渲染**: HTML5 Canvas API + requestAnimationFrame
- **图标方案**: Lucide React
- **字体方案**: Google Fonts (Orbitron + Roboto)
- **构建工具**: Vite
- **代码规范**: ESLint + Prettier

## 3. 项目结构

```
src/
├── components/
│   ├── AnimationCanvas/      # Canvas动画渲染组件
│   ├── ControlPanel/         # 控制面板组件
│   ├── KnowledgeCard/        # 知识点卡片组件
│   ├── DataPanel/            # 实时数据面板
│   └── StarBackground/       # 星空背景组件
├── hooks/
│   ├── useAnimationLoop.ts   # 动画循环Hook
│   └── usePhysics.ts         # 物理计算Hook
├── utils/
│   ├── astronomy.ts          # 天文计算工具
│   ├── math.ts               # 数学工具
│   └── coordinates.ts        # 坐标转换工具
├── data/
│   ├── constants.ts          # 天文常数
│   └── knowledge.ts          # 知识点数据
├── types/
│   └── index.ts              # TypeScript类型定义
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 核心组件定义

### 4.1 AnimationCanvas 组件

| 属性 | 类型 | 说明 |
|------|------|------|
| isPlaying | boolean | 动画播放状态 |
| speed | number | 动画速度倍率 |
| viewScale | number | 视角缩放比例 |
| onDataUpdate | (data: AnimationData) => void | 数据更新回调 |

### 4.2 ControlPanel 组件

| 属性 | 类型 | 说明 |
|------|------|------|
| isPlaying | boolean | 播放状态 |
| speed | number | 当前速度 |
| onPlayToggle | () => void | 播放/暂停切换 |
| onSpeedChange | (speed: number) => void | 速度调节 |
| onReset | () => void | 重置动画 |

### 4.3 KnowledgeCard 组件

| 属性 | 类型 | 说明 |
|------|------|------|
| category | 'math' \| 'physics' \| 'astronomy' | 学科分类 |
| title | string | 知识点标题 |
| content | string | 知识点内容 |
| details | KnowledgeDetail | 详细解析 |
| isExpanded | boolean | 是否展开 |
| onToggle | () => void | 展开/收起 |

## 5. 核心数据结构

### 5.1 天文物理数据

```typescript
interface PlanetState {
  x: number;           // X坐标 (天文单位)
  y: number;           // Y坐标 (天文单位)
  angle: number;       // 轨道角度 (弧度)
  velocity: number;    // 轨道速度
}

interface TransitData {
  isTransiting: boolean;     // 是否处于凌日状态
  transitProgress: number;   // 凌日进度 0-1
  shadowX: number;           // 太阳表面投影X
  shadowY: number;           // 太阳表面投影Y
  shadowSize: number;        // 投影相对大小
}
```

### 5.2 知识点数据结构

```typescript
interface KnowledgePoint {
  id: string;
  category: 'math' | 'physics' | 'astronomy';
  title: string;
  summary: string;
  details: {
    principle: string;      // 原理说明
    formula?: string;       // 数学公式
    diagram?: string;       // 图示描述
    example?: string;       // 实例说明
  };
}
```

## 6. 性能优化策略

1. **Canvas分层渲染**: 静态背景层 + 动态行星层分离
2. **requestAnimationFrame**: 使用系统刷新率同步动画
3. **离屏缓存**: 太阳、星空等静态元素预渲染
4. **节流处理**: 鼠标交互事件节流
5. **状态批处理**: React状态更新合并减少重渲染
