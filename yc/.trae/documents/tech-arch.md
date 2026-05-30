## 1. 架构设计

```mermaid
graph TD
    A["浏览器"] --> B["React 应用层"]
    B --> C["组件层"]
    C --> C1["标题导航组件"]
    C --> C2["实验选择组件"]
    C --> C3["棋盘格演示组件"]
    C --> C4["统计分析组件"]
    C --> C5["对照实验组件"]
    C --> C6["动画控制组件"]
    B --> D["逻辑层"]
    D --> D1["遗传算法模块"]
    D --> D2["动画控制模块"]
    D --> D3["数据统计模块"]
    B --> E["样式层"]
    E --> E1["Tailwind CSS"]
    E --> E2["动画CSS"]
```

## 2. 技术描述
- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3
- **动画方案**：CSS Animations + Framer Motion
- **图表方案**：Recharts
- **图标方案**：Lucide React

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 孟德尔遗传定律演示主页 |

## 4. 核心数据结构

### 4.1 基因型定义
```typescript
interface Genotype {
  alleles: [string, string];
  trait: string;
  isDominant: boolean;
}

interface Parent {
  id: 'male' | 'female';
  genotype: Genotype;
  gametes: string[];
}

interface Offspring {
  genotype: string;
  phenotype: string;
  probability: number;
}

interface ExperimentResult {
  punnettSquare: string[][];
  offspring: Offspring[];
  phenotypeRatio: Record<string, number>;
  genotypeRatio: Record<string, number>;
}
```

### 4.2 实验配置
```typescript
interface ExperimentConfig {
  type: 'monohybrid' | 'dihybrid';
  trait: string;
  parent1: Genotype;
  parent2: Genotype;
  animationSpeed: number;
}
```

## 5. 组件结构

```
src/
├── components/
│   ├── Header/
│   │   └── index.tsx
│   ├── ExperimentSelector/
│   │   └── index.tsx
│   ├── PunnettSquare/
│   │   ├── index.tsx
│   │   └── GameteCell.tsx
│   ├── StatisticsPanel/
│   │   ├── index.tsx
│   │   └── RatioChart.tsx
│   ├── ControlPanel/
│   │   └── index.tsx
│   ├── ComparisonPanel/
│   │   └── index.tsx
│   └── PeaVisualizer/
│       └── index.tsx
├── hooks/
│   ├── useGenetics.ts
│   └── useAnimation.ts
├── utils/
│   └── genetics.ts
├── types/
│   └── index.ts
├── App.tsx
└── main.tsx
```

## 6. 遗传算法实现

### 6.1 配子生成算法
- 根据亲本基因型生成所有可能的配子组合
- 支持单对性状和双对性状的独立分配定律

### 6.2 棋盘格填充算法
- 雄配子×雌配子矩阵计算
- 基因型组合判断
- 显隐性性状判定

### 6.3 比例统计算法
- 基因型频率计算
- 表现型频率计算
- 最简整数比化简
