## 1. 架构设计

```mermaid
flowchart TB
    "前端 React + TypeScript" --> "路由层 React Router"
    "路由层 React Router" --> "首页"
    "路由层 React Router" --> "曲轴连杆机构页"
    "路由层 React Router" --> "凸轮机构设计器页"
    "路由层 React Router" --> "运动规律分析页"
    "首页" --> "共享组件: Canvas动画引擎"
    "曲轴连杆机构页" --> "共享组件: Canvas动画引擎"
    "凸轮机构设计器页" --> "共享组件: Canvas动画引擎"
    "运动规律分析页" --> "共享组件: Canvas动画引擎"
    "曲轴连杆机构页" --> "运动学计算模块"
    "凸轮机构设计器页" --> "凸轮轮廓计算模块"
    "运动规律分析页" --> "运动规律计算模块"
    "共享组件: Canvas动画引擎" --> "requestAnimationFrame循环"
    "运动学计算模块" --> "数学库"
    "凸轮轮廓计算模块" --> "数学库"
    "运动规律计算模块" --> "数学库"
```

## 2. 技术说明

- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite
- **初始化工具**：vite-init (react-ts模板)
- **后端**：无（纯前端应用）
- **数据库**：无（参数本地状态管理）
- **动画引擎**：Canvas 2D API + requestAnimationFrame
- **曲线绘制**：SVG + Canvas 混合渲染
- **状态管理**：Zustand
- **路由**：React Router DOM v6

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 首页，模块导航与介绍 |
| `/crank-slider` | 曲轴连杆机构动画演示 |
| `/cam-designer` | 凸轮机构设计器 |
| `/motion-laws` | 常见运动规律分析 |

## 4. 核心计算模块

### 4.1 曲轴连杆运动学

```
滑块位移: s = r·cos(θ) + √(l² - r²·sin²(θ))
滑块速度: v = -r·ω·[sin(θ) + r·sin(2θ)/(2·√(l² - r²·sin²(θ)))]
滑块加速度: a = -r·ω²·[cos(θ) + r·(l²·cos(2θ) + r²·sin⁴(θ))/(l² - r²·sin²(θ))^(3/2)]
```

参数：r=曲柄半径, l=连杆长度, θ=曲柄转角, ω=角速度

### 4.2 凸轮轮廓计算

```
理论轮廓:
  x = e·cos(δ) + (s₀ + s)·sin(δ) - 尖底直动从动件
  y = -e·sin(δ) + (s₀ + s)·cos(δ)

实际轮廓(滚子):
  x_a = x ± r_r·dy/ds / √((dx/ds)² + (dy/ds)²)
  y_a = y ∓ r_r·dx/ds / √((dx/ds)² + (dy/ds)²)

基圆半径: r_b
偏距: e
滚子半径: r_r
推程角: δ_0, 远休止角: δ_s, 回程角: δ_0', 近休止角: δ_s'
```

### 4.3 运动规律

```
等速运动: s = h·δ/δ₀
等加速等减速: s = 2h·δ²/δ₀² (前半程), s = h - 2h(δ₀-δ)²/δ₀² (后半程)
简谐运动: s = h/2·(1 - cos(π·δ/δ₀))
摆线运动: s = h·(δ/δ₀ - 1/(2π)·sin(2π·δ/δ₀))
五次多项式: s = h·(10·(δ/δ₀)³ - 15·(δ/δ₀)⁴ + 6·(δ/δ₀)⁵)
```

## 5. 项目结构

```
src/
├── components/
│   ├── canvas/            # Canvas动画引擎组件
│   │   ├── AnimationCanvas.tsx
│   │   └── CurveChart.tsx
│   ├── layout/            # 布局组件
│   │   ├── Header.tsx
│   │   └── Sidebar.tsx
│   └── ui/                # 通用UI组件
│       ├── ParamSlider.tsx
│       └── TabSelector.tsx
├── pages/
│   ├── Home.tsx
│   ├── CrankSlider.tsx
│   ├── CamDesigner.tsx
│   └── MotionLaws.tsx
├── utils/
│   ├── crankKinematics.ts   # 曲轴连杆运动学计算
│   ├── camProfile.ts        # 凸轮轮廓计算
│   ├── motionLaws.ts        # 运动规律计算
│   └── canvasRenderer.ts    # Canvas渲染工具
├── hooks/
│   ├── useAnimation.ts      # 动画循环Hook
│   └── useCanvas.ts         # Canvas绑定Hook
├── store/
│   └── useMechStore.ts      # Zustand全局状态
├── App.tsx
└── main.tsx
```
