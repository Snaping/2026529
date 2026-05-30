## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        "A[3D场景引擎]" --- "B[BEM计算引擎]"
        "B" --- "C[状态管理 Store]"
        "C" --- "D[参数控制面板]"
        "C" --- "E[受力分析面板]"
        "C" --- "F[数据仪表盘]"
        "C" --- "G[知识点面板]"
        "A" --- "H[风能转化动画]"
    end
```

纯前端架构，BEM计算在浏览器端完成，无需后端服务。

## 2. 技术说明

- **前端**: React@18 + TypeScript + tailwindcss@3 + vite
- **初始化工具**: vite-init (react-ts模板)
- **3D渲染**: three + @react-three/fiber + @react-three/drei + @react-three/postprocessing
- **公式渲染**: KaTeX (katex)
- **图表**: recharts (轻量级React图表库)
- **状态管理**: zustand
- **后端**: 无
- **数据库**: 无

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 仿真主页面：3D场景 + 控制面板 + 数据仪表盘 + 风能转化动画 |
| /knowledge | 知识点解析页面：BEM理论讲解 + 公式可视化 + Betz极限 |

## 4. API定义

无后端API。所有BEM计算在客户端完成。

### 核心计算接口(TypeScript类型)

```typescript
interface BEMParams {
  windSpeed: number;        // 风速 m/s
  rotorRadius: number;      // 叶轮半径 m
  bladeCount: number;       // 叶片数量
  rotationalSpeed: number;  // 转速 rpm
  airDensity: number;       // 空气密度 kg/m³
  bladeSections: BladeSection[]; // 叶素截面参数
}

interface BladeSection {
  radialPosition: number;   // 径向位置 r/R
  chord: number;            // 弦长 m
  twist: number;            // 扭转角 deg
  airfoilCl: number[];      // 升力系数曲线
  airfoilCd: number[];      // 阻力系数曲线
}

interface BEMResult {
  powerCoefficient: number; // Cp 功率系数
  thrustCoefficient: number;// Ct 推力系数
  axialInduction: number[]; // 轴向诱导因子
  tangentialInduction: number[]; // 切向诱导因子
  sectionForces: SectionForce[]; // 各截面受力
  totalPower: number;       // 总功率 W
  electricPower: number;    // 电功率 W
  mechanicalLoss: number;   // 机械损耗 W
}

interface SectionForce {
  radialPos: number;        // 径向位置
  lift: number;             // 升力 N/m
  drag: number;             // 阻力 N/m
  tangentialForce: number;  // 切向力 N/m
  normalForce: number;      // 法向力 N/m
  angleOfAttack: number;    // 攻角 deg
  inflowAngle: number;      // 入流角 deg
}
```

## 5. 服务器架构图

无后端服务。

## 6. 数据模型

### 6.1 数据模型定义

无持久化数据库。所有数据为运行时状态，通过zustand管理。

### 6.2 数据定义语言

不适用。

## 7. 关键算法：BEM迭代求解

```
1. 初始化轴向诱导因子 a = 0, 切向诱导因子 a' = 0
2. 对每个叶素截面:
   a. 计算入流角 φ = atan(V(1-a) / (Ωr(1+a')))
   b. 计算攻角 α = φ - β (β为扭转角+桨距角)
   c. 由翼型数据插值获取 Cl(α), Cd(α)
   d. 计算法向力系数 Cn = Cl·cos(φ) + Cd·sin(φ)
   e. 计算切向力系数 Ct = Cl·sin(φ) - Cd·cos(φ)
   f. 更新 a = 1 / (1 + (4·sin²φ) / (σ·Cn))  (σ为实度)
   g. 更新 a' = 1 / (4·sinφ·cosφ/(σ·Ct) - 1)
   h. 若 a > 0.4, 应用Glauert修正
   i. 重复a-h直到收敛
3. 积分求总推力和总扭矩
4. 计算Cp, Ct, 功率等
```
