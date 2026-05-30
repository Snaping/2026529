## 1. 架构设计

```mermaid
flowchart TD
    "A[前端 React]" --> "B[Canvas 绘制引擎]"
    "A" --> "C[状态管理 Zustand]"
    "A" --> "D[控制面板 UI]"
    "B" --> "E[希尔伯特曲线算法]"
    "B" --> "F[动画帧控制器]"
    "C" --> "G[阶数 / 速度 / 颜色状态]"
    "D" --> "C"
```

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS + Vite
- 初始化工具：vite-init
- 后端：无
- 数据库：无
- 状态管理：Zustand
- 图标：lucide-react
- 动画：requestAnimationFrame + Canvas API

## 3. 路由定义

| 路由 | 用途 |
|-----|------|
| / | 主画布页面，希尔伯特曲线可视化 |

## 4. 核心算法

### 4.1 希尔伯特曲线坐标生成

递归生成希尔伯特曲线的所有坐标点：
- 输入：阶数 n（1-8）
- 输出：4^n 个坐标点的有序数组
- 递归方向：根据希尔伯特曲线的四种旋转变体（A/B/C/D 类型）递归生成

### 4.2 动画控制

- 使用 requestAnimationFrame 实现逐帧绘制
- 每帧绘制若干线段，数量由速度参数控制
- 曲线颜色沿路径渐变（HSL 色相旋转）
- 绘制完成后保持最终状态

## 5. 组件结构

| 组件 | 职责 |
|------|------|
| HilbertCanvas | Canvas 画布，负责曲线绘制和动画循环 |
| ControlPanel | 浮动控制面板，阶数/速度/颜色控制 |
| InfoPanel | 实时信息展示（阶数、进度、曲线属性） |
| useHilbertCurve | 自定义 Hook，封装曲线坐标生成逻辑 |
| useAnimation | 自定义 Hook，封装动画帧控制逻辑 |
| useHilbertStore | Zustand Store，全局状态管理 |

## 6. 状态定义

```typescript
interface HilbertState {
  order: number;           // 阶数 1-8
  speed: number;           // 动画速度 1-10
  isPlaying: boolean;      // 是否正在播放
  progress: number;        // 绘制进度 0-1
  colorTheme: string;      // 颜色主题
  setOrder: (order: number) => void;
  setSpeed: (speed: number) => void;
  setPlaying: (playing: boolean) => void;
  setProgress: (progress: number) => void;
  setColorTheme: (theme: string) => void;
  reset: () => void;
}
```
