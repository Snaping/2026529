## 1. 架构设计
```mermaid
flowchart TD
    "前端 React 应用" --> "Canvas 动画引擎"
    "前端 React 应用" --> "状态管理 Zustand"
    "前端 React 应用" --> "UI 组件层"
    "Canvas 动画引擎" --> "能级跃迁模块"
    "Canvas 动画引擎" --> "波函数模块"
    "Canvas 动画引擎" --> "量子隧穿模块"
    "Canvas 动画引擎" --> "双缝干涉模块"
    "状态管理 Zustand" --> "模块切换"
    "状态管理 Zustand" --> "参数控制"
    "UI 组件层" --> "导航栏"
    "UI 组件层" --> "控制面板"
    "UI 组件层" --> "信息面板"
```

## 2. 技术说明
- 前端：React@18 + tailwindcss@3 + vite
- 初始化工具：vite-init
- 后端：无
- 数据库：无
- 动画：Canvas 2D API + requestAnimationFrame 实现流畅 60fps 动画
- 状态管理：Zustand

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 主页面，包含四个量子现象演示模块 |

## 4. API 定义
无后端，纯前端应用

## 5. 服务器架构图
不适用

## 6. 数据模型
不适用，所有参数均为前端状态
