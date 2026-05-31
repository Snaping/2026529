## 1. 架构设计

本项目采用纯前端单页应用架构，无需后端服务，所有数据和状态管理均在客户端完成，学习历史通过 localStorage 持久化存储。

```mermaid
graph TD
    A["用户浏览器"] --> B["React SPA 应用层"]
    B --> C["组件层"]
    C --> C1["五度圈交互组件"]
    C --> C2["调号显示组件"]
    C --> C3["关系大小调组件"]
    C --> C4["原理说明组件"]
    C --> C5["学习历史组件"]
    C --> C6["知识百科组件"]
    B --> D["状态管理层"]
    D --> D1["React Context"]
    D --> D2["自定义 Hooks"]
    B --> E["数据层"]
    E --> E1["音乐理论数据"]
    E --> E2["localStorage 持久化"]
    B --> F["样式层"]
    F --> F1["Tailwind CSS"]
    F --> F2["CSS 动画"]
```

## 2. 技术描述

- **前端框架**：React@18 + TypeScript
- **构建工具**：Vite@5
- **样式方案**：Tailwind CSS@3 + CSS 变量
- **状态管理**：React Context + useReducer
- **动画方案**：CSS Transitions + Framer Motion
- **图标方案**：Lucide React
- **数据存储**：localStorage（学习历史记录）
- **图形绘制**：SVG（五度圈圆盘、五线谱调号）
- **后端服务**：无（纯前端应用）
- **数据库**：无（本地存储）

## 3. 路由定义

| 路由 | 页面/组件 | 功能说明 |
|------|----------|----------|
| / | 主页面 | 五度圈交互圆盘、调号显示、关系大小调展示 |
| /theory | 原理说明 | 五度圈原理、调号计算方法、关系大小调规律 |
| /history | 学习历史 | 学习记录时间线、学习进度统计 |
| /encyclopedia | 知识百科 | 音乐理论知识点列表、详情展示 |

## 4. 数据模型

### 4.1 调式数据结构

```typescript
interface KeySignature {
  major: string;           // 大调名称（如：C大调）
  minor: string;           // 关系小调名称（如：a小调）
  majorEn: string;         // 大调英文名称
  minorEn: string;         // 小调英文名称
  sharps: number;          // 升号数量
  flats: number;           // 降号数量
  sharpNotes: string[];    // 升号音符顺序
  flatNotes: string[];     // 降号音符顺序
  scale: string[];         // 大调音阶
  minorScale: string[];    // 小调音阶
  position: number;        // 在五度圈上的位置角度
}
```

### 4.2 学习历史记录结构

```typescript
interface LearningRecord {
  id: string;
  keyName: string;         // 调式名称
  timestamp: number;       // 访问时间戳
  duration: number;        // 停留时长（秒）
  viewCount: number;       // 查看次数
  mastery: number;         // 掌握程度（0-100）
}

interface LearningHistory {
  records: LearningRecord[];
  totalVisitTime: number;  // 总学习时长
  totalKeysLearned: number; // 已学习调式数量
  lastVisit: number;       // 最后访问时间
}
```

### 4.3 知识点数据结构

```typescript
interface KnowledgePoint {
  id: string;
  title: string;           // 知识点标题
  category: 'theory' | 'scale' | 'chord' | 'history'; // 分类
  content: string;         // 详细内容
  examples: string[];      // 示例
  relatedKeys: string[];   // 相关调式
  difficulty: 1 | 2 | 3;   // 难度等级
}
```

### 4.4 初始化数据

五度圈完整调式数据（12个大调及其关系小调）：
- C大调 / a小调（0升降）
- G大调 / e小调（1升）
- D大调 / b小调（2升）
- A大调 / 升f小调（3升）
- E大调 / 升c小调（4升）
- B大调 / 升g小调（5升）
- 升F大调 / 升d小调（6升）
- 降G大调 / 降e小调（6降）
- 降D大调 / 降b小调（5降）
- 降A大调 / f小调（4降）
- 降E大调 / c小调（3降）
- 降B大调 / g小调（2降）
- F大调 / d小调（1降）

## 5. 核心组件结构

```
src/
├── components/
│   ├── CircleOfFifths/       # 五度圈交互组件
│   │   ├── CircleOfFifths.tsx
│   │   ├── CircleNode.tsx
│   │   └── RotationControls.tsx
│   ├── KeySignature/         # 调号显示组件
│   │   ├── KeySignature.tsx
│   │   └── StaffNotation.tsx
│   ├── RelativeKeys/         # 关系大小调组件
│   │   └── RelativeKeys.tsx
│   ├── Theory/               # 原理说明组件
│   │   ├── TheorySection.tsx
│   │   └── CollapsiblePanel.tsx
│   ├── History/              # 学习历史组件
│   │   ├── Timeline.tsx
│   │   └── ProgressStats.tsx
│   ├── Encyclopedia/         # 知识百科组件
│   │   ├── KnowledgeCard.tsx
│   │   └── KnowledgeModal.tsx
│   └── Layout/               # 布局组件
│       ├── Header.tsx
│       ├── Navigation.tsx
│       └── PageTransition.tsx
├── context/
│   └── MusicContext.tsx      # 全局音乐状态管理
├── hooks/
│   ├── useCircleRotation.ts  # 五度圈旋转逻辑
│   ├── useLearningHistory.ts # 学习历史管理
│   └── useKeySignature.ts    # 调号计算逻辑
├── data/
│   ├── keySignatures.ts      # 调式数据
│   └── knowledgePoints.ts    # 知识点数据
├── utils/
│   ├── musicTheory.ts        # 音乐理论计算工具
│   └── storage.ts            # 本地存储工具
├── types/
│   └── index.ts              # TypeScript 类型定义
├── App.tsx
├── main.tsx
└── index.css
```

## 6. 技术要点

### 6.1 五度圈旋转实现
- 使用 SVG 绘制同心圆结构
- 通过 CSS transform: rotate() 实现旋转动画
- 自定义 Hook 管理旋转角度和选中状态
- 支持鼠标拖拽、触摸滑动、点击跳转三种交互方式

### 6.2 调号可视化
- SVG 绘制五线谱
- 根据调号数据动态渲染升降记号
- 实现音符逐个淡入的动画效果

### 6.3 学习历史追踪
- 监听路由变化和调式选择事件
- 使用 setInterval 记录停留时长
- localStorage 持久化存储
- 提供数据导出功能（JSON格式）

### 6.4 性能优化
- React.memo 优化组件重渲染
- SVG 元素复用，避免不必要的重绘
- 使用 requestAnimationFrame 优化动画性能
- 学习历史数据懒加载和分页展示
