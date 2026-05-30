## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端应用"
        A["React组件层"] --> B["状态管理层 (Zustand)"]
        A --> C["工具函数层"]
        D["样式层 (Tailwind CSS)"] --> A
    end
    
    subgraph "核心模块"
        E["衰变曲线组件"]
        F["年代计算组件"]
        G["考古演示组件"]
        H["粒子背景组件"]
    end
    
    A --> E
    A --> F
    A --> G
    A --> H
    
    C --> I["碳14衰变计算逻辑"]
    C --> J["动画控制工具"]
```

## 2. 技术描述
- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand
- **图表实现**：原生SVG + 自定义动画
- **图标库**：lucide-react
- **动画实现**：CSS动画 + React状态驱动 + requestAnimationFrame

## 3. 路由定义
| 路由 | 用途 |
|-----|------|
| / | 主页，包含所有功能模块 |

## 4. 核心数据模型

### 4.1 碳14衰变计算
```typescript
// 碳14半衰期（年）
const HALF_LIFE_C14 = 5730;

// 计算t年后剩余碳14比例
function calculateRemainingRatio(years: number): number {
  return Math.pow(0.5, years / HALF_LIFE_C14);
}

// 根据剩余比例反推年代
function calculateAge(ratio: number): number {
  return -HALF_LIFE_C14 * Math.log2(ratio);
}
```

### 4.2 考古演示步骤
```typescript
interface DemoStep {
  id: number;
  title: string;
  description: string;
  duration: number;
}

const demoSteps: DemoStep[] = [
  { id: 1, title: "样本采集", description: "从古董中提取有机物质样本", duration: 2000 },
  { id: 2, title: "实验室处理", description: "净化样本，去除污染物质", duration: 2000 },
  { id: 3, title: "碳14检测", description: "使用加速器质谱仪测量碳14比例", duration: 2500 },
  { id: 4, title: "年代计算", description: "根据衰变公式计算样本年代", duration: 2000 },
  { id: 5, title: "结果公布", description: "得出古董的真实年代", duration: 1500 },
];
```

## 5. 项目结构

```
src/
├── components/
│   ├── DecayCurve.tsx        # 碳14衰变曲线组件
│   ├── AgeCalculator.tsx     # 年代计算组件
│   ├── ArchaeologyDemo.tsx   # 考古演示组件
│   ├── ParticleBackground.tsx # 粒子背景组件
│   └── PrincipleSection.tsx  # 原理说明组件
├── hooks/
│   ├── useCarbonDating.ts    # 碳14计算hook
│   └── useAnimation.ts       # 动画控制hook
├── utils/
│   └── carbonMath.ts         # 碳14计算工具函数
├── pages/
│   └── Home.tsx              # 主页
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 技术要点

### 6.1 性能优化
- 使用React.memo优化重渲染
- 动画使用requestAnimationFrame确保流畅
- 粒子效果使用Canvas绘制，性能优先

### 6.2 交互体验
- 所有可交互元素有明确的视觉反馈
- 动画可暂停、可重播
- 数据更新有平滑过渡效果

### 6.3 响应式实现
- 使用Tailwind的响应式工具类
- 图表组件根据容器尺寸自适应
- 移动端简化复杂交互
