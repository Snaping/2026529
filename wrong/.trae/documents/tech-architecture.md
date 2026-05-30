## 1. 架构设计

```mermaid
graph TB
    subgraph "前端层"
        A["React SPA<br/>Vite + TypeScript"]
        B["路由层<br/>React Router v7"]
        C["状态管理<br/>Zustand"]
        D["样式层<br/>Tailwind CSS"]
    end
    subgraph "组件层"
        E["页面组件<br/>Home / IllusionDetail / Gallery"]
        F["错觉演示组件<br/>Canvas / SVG / CSS 动画"]
        G["UI 组件<br/>Card / Slider / Tag / Panel"]
    end
    subgraph "数据层"
        H["错觉数据集<br/>静态 JSON 数据"]
        I["分类与标签<br/>类别映射表"]
    end
    A --> B
    A --> C
    A --> D
    B --> E
    E --> F
    E --> G
    E --> H
    E --> I
```

纯前端架构，无后端服务。所有错觉演示通过 CSS 动画、SVG 绘图和 Canvas 2D 渲染实现，数据内嵌于前端代码中。

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：Tailwind CSS@3 + 自定义 CSS 动画
- **状态管理**：Zustand（错觉交互状态、参数控制）
- **路由**：React Router v7
- **图标**：lucide-react
- **画布渲染**：Canvas 2D API + SVG + 纯 CSS 动画
- **后端**：无，纯前端静态应用
- **数据**：静态 JSON 数据，嵌入前端

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 首页 - Hero展示、分类导航、精选错觉 |
| `/gallery` | 分类浏览页 - 全部错觉网格展示、筛选搜索 |
| `/illusion/:id` | 错觉详情页 - 交互演示、原理解析、参数控制 |

## 4. 数据模型

### 4.1 错觉数据模型

```typescript
interface Illusion {
  id: string;
  name: string;
  nameEn: string;
  category: IllusionCategory;
  tags: string[];
  description: string;
  phenomenon: string;
  principle: string;
  history: string;
  relatedIds: string[];
  thumbnail: string;
  hasReveal: boolean;
  parameters: IllusionParameter[];
}

type IllusionCategory =
  | "motion"
  | "geometric"
  | "color"
  | "brightness"
  | "depth"
  | "cognitive";

interface IllusionParameter {
  key: string;
  label: string;
  min: number;
  max: number;
  default: number;
  step: number;
}
```

### 4.2 分类映射

| category 值 | 中文名称 | 颜色标识 |
|------------|---------|---------|
| motion | 运动错觉 | #f59e0b (琥珀) |
| geometric | 几何错觉 | #7c3aed (紫) |
| color | 颜色错觉 | #ec4899 (粉) |
| brightness | 亮度错觉 | #06b6d4 (青) |
| depth | 深度错觉 | #22c55e (绿) |
| cognitive | 认知错觉 | #f97316 (橙) |

## 5. 组件架构

```
src/
├── pages/
│   ├── Home.tsx              # 首页
│   ├── Gallery.tsx           # 分类浏览页
│   └── IllusionDetail.tsx    # 错觉详情页
├── components/
│   ├── layout/
│   │   ├── Header.tsx        # 顶部导航
│   │   └── Footer.tsx        # 底部信息
│   ├── home/
│   │   ├── HeroSection.tsx   # Hero 动画区域
│   │   ├── CategoryNav.tsx   # 分类导航卡片
│   │   └── FeaturedIllusions.tsx # 精选错觉
│   ├── gallery/
│   │   ├── FilterBar.tsx     # 筛选栏
│   │   └── IllusionGrid.tsx  # 错觉网格
│   ├── detail/
│   │   ├── IllusionCanvas.tsx    # 错觉演示画布
│   │   ├── ControlPanel.tsx      # 参数控制面板
│   │   ├── ExplanationPanel.tsx  # 原理解析面板
│   │   └── RelatedIllusions.tsx  # 相关错觉推荐
│   └── ui/
│       ├── GlassCard.tsx     # 玻璃拟态卡片
│       ├── TagBadge.tsx      # 类别标签
│       └── Slider.tsx        # 自定义滑块
├── illusions/
│   ├── data.ts               # 错觉数据集
│   ├── categories.ts         # 分类配置
│   └── renderers/            # 各错觉的渲染器
│       ├── rotatingSnakes.ts
│       ├── hermannGrid.ts
│       ├── mullerLyer.ts
│       ├── ebbinghaus.ts
│       ├── checkerShadow.ts
│       ├── cafeWall.ts
│       ├── zollner.ts
│       ├── poggendorff.ts
│       ├── penroseStairs.ts
│       ├── impossibleTriangle.ts
│       ├── rubinsVase.ts
│       ├── spinningDancer.ts
│       ├── peripheralDrift.ts
│       ├── simultaneousContrast.ts
│       ├── colorAssimilation.ts
│       └── duckRabbit.ts
├── hooks/
│   ├── useIllusion.ts        # 错觉数据查询
│   └── useTheme.ts           # 主题管理
├── store/
│   └── illusionStore.ts      # Zustand 状态管理
└── lib/
    └── utils.ts              # 工具函数
```

## 6. 关键技术实现

### 6.1 错觉渲染器设计

每个错觉渲染器导出一个统一接口：

```typescript
interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}
```

- `render`：静态绘制错觉图案
- `animate`：可选，运行动画循环，返回取消函数
- `reveal`：可选，揭示真相模式（如覆盖参考线、移除干扰元素）

### 6.2 交互参数系统

通过 Zustand store 管理当前错觉的参数状态，滑块组件双向绑定参数值，参数变化时触发渲染器重绘。

### 6.3 性能优化

- Canvas 渲染使用 requestAnimationFrame
- 组件卸载时清理动画循环
- 图片资源懒加载
- 路由级别代码分割（如需要）
