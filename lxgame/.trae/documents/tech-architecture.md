## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        "UI[React UI 组件]"
        "Canvas[Canvas 粒子动画引擎]"
        "GameLogic[游戏状态管理]"
    end
    subgraph "数据层"
        "Reactions[化学反应数据集]"
        "GameState[游戏状态 Store]"
    end
    "UI" --> "Canvas"
    "GameLogic" --> "UI"
    "GameLogic" --> "Canvas"
    "Reactions" --> "GameLogic"
    "GameState" --> "GameLogic"
    "GameState" --> "UI"
```

## 2. 技术选型

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：Tailwind CSS@3
- **动画引擎**：原生 Canvas 2D API（粒子系统）
- **状态管理**：React useState/useReducer（无需外部状态库）
- **后端**：无（纯前端应用，数据内置）
- **数据库**：无（游戏数据全部在前端内存中）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 游戏主页面（含开始界面、游戏界面、结算界面） |

单页面应用，通过状态切换不同界面，无需路由。

## 4. 核心模块设计

### 4.1 粒子动画引擎 (ParticleEngine)

```
class ParticleEngine:
  - canvas: HTMLCanvasElement
  - particles: Particle[]
  - container: ContainerBounds
  
  + init(): 初始化画布和粒子
  + addParticles(type, count): 增加指定类型粒子
  + removeParticles(type, count): 减少指定类型粒子
  + setSpeed(multiplier): 设置粒子速度倍率
  + setContainerWidth(width): 调整容器宽度
  + animate(): requestAnimationFrame循环
  + destroy(): 清理资源
```

### 4.2 游戏状态管理 (GameReducer)

```
State:
  - phase: 'start' | 'playing' | 'guessing' | 'result' | 'settlement'
  - currentReaction: Reaction
  - currentDisturbance: Disturbance
  - round: number
  - totalRounds: number
  - score: number
  - streak: number
  - difficulty: 'easy' | 'medium' | 'hard'
  - history: RoundResult[]

Actions:
  - START_GAME
  - TRIGGER_DISTURBANCE
  - SUBMIT_GUESS
  - SHOW_RESULT
  - NEXT_ROUND
  - END_GAME
```

### 4.3 化学反应数据模型

```typescript
interface Reaction {
  id: string
  equation: string
  reactants: Substance[]
  products: Substance[]
  deltaH: number
  gasMolesChange: number
  isExothermic: boolean
}

interface Substance {
  name: string
  formula: string
  color: string
  moles: number
  isGas: boolean
}

interface Disturbance {
  type: 'concentration' | 'temperature' | 'pressure'
  description: string
  direction: 'left' | 'right' | 'none'
  explanation: string
}
```

### 4.4 组件结构

```
App
├── StartScreen          // 开始界面：标题、难度选择、开始按钮
├── GameScreen           // 游戏主界面
│   ├── KnowledgePanel   // 左侧知识面板
│   ├── ReactionContainer // 中央反应容器(Canvas)
│   ├── ScorePanel       // 右侧计分面板
│   ├── DisturbanceBanner // 扰动事件横幅
│   └── GuessButtons     // 底部猜测按钮
├── ResultOverlay        // 结果反馈覆盖层
└── SettlementScreen     // 结算界面
```

## 5. 动画策略

### 5.1 Canvas 粒子系统

- 每种物质对应一组粒子，粒子颜色和大小根据物质类型区分
- 平衡态：粒子在容器内做布朗运动，数量保持动态平衡
- 扰动动画：
  - 浓度变化：粒子从容器外飞入或飞出
  - 温度变化：粒子运动速度加快/减慢，背景色渐变红/蓝
  - 压力变化：容器壁向内/向外移动动画
- 结果动画：粒子群向移动方向偏移，数量重新调整至新平衡

### 5.2 UI 动画

- 使用 CSS transition 和 keyframe animation
- 扰动横幅从顶部滑入
- 猜测按钮 hover 发光放大
- 结果 ✓/✗ 缩放弹入后淡出
- 分数变化数字翻转动画
- 进度条平滑填充
