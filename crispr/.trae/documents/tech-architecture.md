## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React应用"]
        A1["动画引擎(Canvas)"]
        A2["UI组件层"]
        A3["状态管理(Zustand)"]
    end
    subgraph "动画引擎"
        B1["DNA双螺旋渲染器"]
        B2["Cas9蛋白渲染器"]
        B3["粒子系统"]
        B4["动画控制器"]
    end
    A1 --> B1
    A1 --> B2
    A1 --> B3
    A1 --> B4
    A2 --> A3
    A3 --> B4
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS + Vite
- **动画引擎**：原生Canvas 2D API（性能优先，无需WebGL复杂度）
- **状态管理**：Zustand（轻量级，管理动画状态）
- **图标**：lucide-react
- **字体**：Orbitron（显示字体）+ Noto Sans SC（中文字体）
- **后端**：无（纯前端项目）
- **数据库**：无（数据内置于代码中）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 动画演示主页（Hero + CRISPR动画 + 控制面板） |
| /breakthroughs | 国内前沿成果展示页（团队卡片 + 时间线） |

## 4. 项目文件结构

```
src/
├── components/
│   ├── animation/
│   │   ├── DNAHelix.tsx          # DNA双螺旋Canvas渲染
│   │   ├── Cas9Protein.tsx       # Cas9蛋白渲染
│   │   ├── AnimationStage.tsx    # 动画阶段管理
│   │   └── ParticleEffect.tsx    # 粒子效果
│   ├── ui/
│   │   ├── ControlBar.tsx        # 播放控制栏
│   │   ├── StageInfo.tsx         # 阶段解说面板
│   │   └── HeroSection.tsx       # Hero区域
│   └── layout/
│       └── Navbar.tsx            # 导航栏
├── pages/
│   ├── Home.tsx                  # 动画演示主页
│   └── Breakthroughs.tsx        # 前沿成果页
├── store/
│   └── useAnimationStore.ts     # 动画状态管理
├── data/
│   └── teams.ts                  # 国内团队数据
├── hooks/
│   └── useCanvasAnimation.ts    # Canvas动画Hook
├── utils/
│   └── dnaRenderer.ts           # DNA绘制工具函数
├── App.tsx
└── main.tsx
```

## 5. 动画引擎设计

### 5.1 渲染层次

1. **背景层**：粒子系统 + 深色渐变
2. **DNA层**：双螺旋结构，碱基对标记
3. **蛋白层**：Cas9蛋白 + sgRNA
4. **效果层**：切割闪光、辉光脉动、碱基高亮
5. **UI叠加层**：HTML/CSS控制面板

### 5.2 动画状态机

```mermaid
stateDiagram-v2
    "IDLE" --> "SCANNING": 开始演示
    "SCANNING" --> "PAM_RECOGNIZED": 找到PAM
    "PAM_RECOGNIZED" --> "UNWINDING": PAM结合完成
    "UNWINDING" --> "RNA_PAIRING": 解旋完成
    "RNA_PAIRING" --> "CLEAVING": 配对完成
    "CLEAVING" --> "COMPLETED": 切割完成
    "COMPLETED" --> "IDLE": 重新开始
```

### 5.3 性能策略

- 使用requestAnimationFrame驱动动画循环
- Canvas离屏渲染减少重绘
- 粒子数量根据屏幕尺寸动态调整
- 使用CSS transform进行UI面板动画，避免触发布局重排
