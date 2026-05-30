## 1. 架构设计

```mermaid
flowchart TD
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Vite 5 构建工具"]
        C["TailwindCSS 3 样式"]
        D["Zustand 状态管理"]
        E["React Router 路由"]
    end
    
    subgraph "核心模块"
        F["Canvas 动画引擎"]
        G["数据可视化组件"]
        H["天文计算工具库"]
        I["音频频谱分析"]
    end
    
    subgraph "数据层"
        J["Mock 天文数据"]
        K["天文公式计算"]
        L["实时信号模拟"]
    end
    
    subgraph "外部资源"
        M["Google Fonts"]
        N["KaTeX 数学公式"]
    end
    
    A --> F
    A --> G
    A --> H
    A --> I
    F --> K
    F --> L
    G --> J
    G --> K
    H --> K
    I --> L
    A --> E
    A --> D
    A --> C
    B --> A
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **状态管理**：Zustand@4
- **路由管理**：React Router DOM@6
- **图标库**：Lucide React@0.400
- **数学公式**：KaTeX@0.16
- **Canvas 渲染**：原生 Canvas 2D API
- **数据可视化**：自定义 Canvas 图表组件
- **后端**：无（纯前端应用，所有计算和模拟在浏览器端完成）
- **初始化工具**：vite-init
- **项目模板**：react-ts

## 3. 目录结构

```
src/
├── components/
│   ├── layout/           # 布局组件
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── StarBackground.tsx
│   ├── phenomena/        # 天文现象组件
│   │   ├── Pulsar/
│   │   │   ├── PulsarAnimation.tsx
│   │   │   ├── SpectrumChart.tsx
│   │   │   └── FoldDiagram.tsx
│   │   ├── Eclipse/
│   │   │   └── EclipseAnimation.tsx
│   │   ├── Orbit/
│   │   │   └── OrbitAnimation.tsx
│   │   └── GravitationalLens/
│   │       └── LensAnimation.tsx
│   ├── ui/               # 通用UI组件
│   │   ├── Card.tsx
│   │   ├── ControlPanel.tsx
│   │   ├── Slider.tsx
│   │   │   └── Button.tsx
│   └── visualization/    # 数据可视化组件
│       ├── SpectrumAnalyzer.tsx
│       └── DataChart.tsx
├── hooks/                # 自定义Hooks
│   ├── useAnimation.ts
│   ├── useCanvas.ts
│   └── useAstronomyCalc.ts
├── pages/                # 页面组件
│   ├── Home.tsx
│   ├── PulsarDemo.tsx
│   ├── EclipseDemo.tsx
│   ├── OrbitDemo.tsx
│   └── LensDemo.tsx
├── store/                # Zustand状态管理
│   └── useAppStore.ts
├── utils/                # 工具函数
│   ├── astronomy/        # 天文计算工具
│   │   ├── orbital.ts
│   │   ├── pulsar.ts
│   │   └── relativity.ts
│   ├── math/             # 数学工具
│   │   ├── fft.ts
│   │   └── interpolation.ts
│   └── canvas/           # Canvas工具
│       ├── renderer.ts
│       └── particles.ts
├── data/                 # Mock数据
│   ├── phenomena.ts
│   └── pulsarData.ts
├── types/                # TypeScript类型定义
│   ├── astronomy.ts
│   └── components.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 4. 路由定义

| 路由路径 | 页面组件 | 功能说明 |
|----------|----------|----------|
| `/` | Home | 首页 - 天文现象列表展示 |
| `/pulsar` | PulsarDemo | 脉冲星信号演示页面 |
| `/eclipse` | EclipseDemo | 日食现象演示页面 |
| `/orbit` | OrbitDemo | 行星轨道演示页面 |
| `/lens` | LensDemo | 引力透镜演示页面 |

## 5. 核心数据模型

### 5.1 天文现象类型定义

```typescript
interface Phenomenon {
  id: string;
  name: string;
  category: 'pulsar' | 'eclipse' | 'orbit' | 'lens';
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  previewImage: string;
  route: string;
  principles: Principle[];
}

interface Principle {
  id: string;
  title: string;
  content: string;
  formulas?: Formula[];
  diagrams?: Diagram[];
}

interface Formula {
  id: string;
  latex: string;
  description: string;
  variables: Variable[];
}

interface Variable {
  symbol: string;
  name: string;
  unit: string;
}
```

### 5.2 脉冲星数据模型

```typescript
interface PulsarParams {
  period: number;           // 周期 (秒)
  pulseWidth: number;       // 脉冲宽度 (毫秒)
  dispersionMeasure: number; // 色散量
  noiseLevel: number;       // 噪声水平
  beamAngle: number;        // 波束角度
  rotationSpeed: number;    // 自转速度
}

interface PulsarData {
  timeSeries: number[];     // 时间序列数据
  frequencies: number[];    // 频率数据
  spectrum: number[];       // 频谱数据
  foldedData: number[][];   // 折叠数据
}
```

### 5.3 动画控制状态

```typescript
interface AnimationState {
  isPlaying: boolean;
  playbackSpeed: number;
  currentTime: number;
  duration: number;
  isFullscreen: boolean;
}
```

## 6. 天文计算核心算法

### 6.1 脉冲星信号模拟

- **周期信号生成**：基于正弦函数和高斯脉冲的合成信号
- **色散效应模拟**：频率相关的时间延迟计算
- **噪声叠加**：高斯白噪声和有色噪声模拟
- **FFT频谱分析**：快速傅里叶变换计算频谱
- **周期折叠算法**：按周期对时间序列进行相位折叠

### 6.2 轨道力学计算

- **开普勒方程求解**：牛顿迭代法求解偏近点角
- **二体问题模拟**：万有引力定律计算轨道
- **轨道参数转换**：轨道根数到位置速度的转换

### 6.3 引力透镜计算

- **光线追迹算法**：基于史瓦西度规的光线弯曲计算
- **爱因斯坦半径计算**：透镜质量和距离参数计算

## 7. 性能优化策略

1. **Canvas 渲染优化**：使用 requestAnimationFrame，分层渲染，脏矩形更新
2. **计算优化**：Web Worker 处理 FFT 等耗时计算，避免阻塞主线程
3. **内存管理**：及时释放离屏 Canvas，对象池复用
4. **动画帧率控制**：根据设备性能动态调整帧率
5. **懒加载**：按需加载各现象演示组件

## 8. 依赖包清单

```json
{
  "dependencies": {
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.26.0",
    "zustand": "^4.5.0",
    "lucide-react": "^0.400.0",
    "katex": "^0.16.0"
  },
  "devDependencies": {
    "@types/react": "^18.3.0",
    "@types/react-dom": "^18.3.0",
    "@types/katex": "^0.16.0",
    "@vitejs/plugin-react": "^4.3.0",
    "autoprefixer": "^10.4.0",
    "postcss": "^8.4.0",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.5.0",
    "vite": "^5.3.0"
  }
}
```
