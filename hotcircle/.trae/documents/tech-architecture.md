## 1. 架构设计

```mermaid
flowchart TB
    "前端展示层" --> "P-V图动画引擎"
    "前端展示层" --> "效率计算器模块"
    "前端展示层" --> "科学讲解模块"
    "P-V图动画引擎" --> "Canvas 2D渲染器"
    "P-V图动画引擎" --> "卡诺循环数学模型"
    "效率计算器模块" --> "参数状态管理(Zustand)"
    "科学讲解模块" --> "SVG活塞动画"
    "科学讲解模块" --> "CSS过渡动画"
    "参数状态管理(Zustand)" --> "P-V图动画引擎"
    "参数状态管理(Zustand)" --> "效率计算器模块"
    "参数状态管理(Zustand)" --> "科学讲解模块"
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + Tailwind CSS@3 + Vite
- **初始化工具**：vite-init（react-ts模板）
- **后端**：无（纯前端应用）
- **动画**：Canvas 2D API（P-V图）+ CSS Animations / Transitions（UI交互）+ SVG（活塞动画）
- **状态管理**：Zustand（共享T_H、T_C等全局参数）
- **数学计算**：自行实现卡诺循环的热力学公式

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面——包含P-V图动画、效率计算器、科学原理讲解三个模块 |

## 4. 核心数学模型

### 4.1 卡诺循环四个状态点

设理想气体物质的量 n，通用气体常数 R：

- **状态A**（高温等温膨胀起点）：V_A, T_H, P_A = nRT_H / V_A
- **状态B**（高温等温膨胀终点/绝热膨胀起点）：V_B > V_A, T_H, P_B = nRT_H / V_B
- **状态C**（绝热膨胀终点/低温等温压缩起点）：V_C > V_B, T_C, P_C = nRT_C / V_C
- **状态D**（低温等温压缩终点/绝热压缩起点）：V_D, T_C, P_D = nRT_C / V_D

绝热关系：T_H * V_B^(γ-1) = T_C * V_C^(γ-1)，T_C * V_D^(γ-1) = T_H * V_A^(γ-1)

### 4.2 效率计算

η = 1 - T_C / T_H

Q_H = nRT_H * ln(V_B / V_A)（等温膨胀吸热）
Q_C = nRT_C * ln(V_C / V_D)（等温压缩放热）
W = Q_H - Q_C

## 5. 组件结构

```
src/
├── components/
│   ├── PVDiagram.tsx        # P-V图Canvas动画主组件
│   ├── EfficiencyCalc.tsx    # 效率计算器组件
│   ├── EnergyFlow.tsx        # 能量流向动画组件
│   ├── ScienceExplainer.tsx  # 科学原理讲解组件
│   └── PistonAnimation.tsx   # 活塞-气缸SVG动画组件
├── hooks/
│   └── useCarnotCycle.ts     # 卡诺循环数学计算Hook
├── store/
│   └── carnotStore.ts        # Zustand全局状态
├── pages/
│   └── Home.tsx              # 主页面布局
├── utils/
│   └── thermodynamics.ts     # 热力学公式工具函数
├── App.tsx
└── main.tsx
```

## 6. 性能考虑

- Canvas动画使用 `requestAnimationFrame`，帧率控制在60fps
- 状态参数变化时使用节流（throttle）避免过度重绘
- SVG活塞动画使用CSS transform而非JS操作DOM
- 数学计算结果缓存，仅在T_H/T_C变化时重算
