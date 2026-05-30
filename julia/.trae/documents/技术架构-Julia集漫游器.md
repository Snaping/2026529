
## 1. 架构设计

```mermaid
graph TD
    A["React App"] --> B["JuliaCanvas 核心渲染层"]
    A --> C["UI组件层"]
    A --> D["状态管理层"]
    B --> B1["Canvas渲染器"]
    B --> B2["Julia算法"]
    B --> B3["颜色映射"]
    C --> C1["控制面板"]
    C --> C2["状态栏"]
    C --> C3["操作提示"]
    D --> D1["视图状态"]
    D --> D2["参数状态"]
    D --> D3["键盘事件"]
```

## 2. 技术描述
- **前端框架**: React@18 + Vite@5
- **样式方案**: TailwindCSS@3
- **渲染技术**: HTML5 Canvas 2D API
- **状态管理**: React Hooks (useState, useEffect, useRef)
- **性能优化**: requestAnimationFrame, 离屏渲染, 像素数据复用

## 3. 核心算法实现
### 3.1 Julia集算法
```
f(z) = z² + c
z = x + yi
迭代公式:
x_{n+1} = x_n² - y_n² + c_re
y_{n+1} = 2x_n y_n + c_im
```

### 3.2 逃逸时间算法
- 对每个像素对应的复数值进行迭代
- 当 |z| > 2 时判定逃逸
- 记录逃逸时间（迭代次数）用于着色

## 4. 核心模块设计

| 模块 | 文件名 | 职责 |
|------|--------|------|
| Julia渲染器 | JuliaRenderer.js | 封装Julia集算法和Canvas渲染逻辑 |
| 颜色映射 | colorMaps.js | 预设颜色方案定义 |
| 预设参数 | presets.js | 经典Julia集参数预设 |
| 主画布组件 | JuliaCanvas.jsx | Canvas组件和渲染循环 |
| 控制面板 | ControlPanel.jsx | 参数调节UI |
| 状态栏 | StatusBar.jsx | 信息显示 |

## 5. 交互设计
### 5.1 键盘快捷键
| 按键 | 功能 |
|------|------|
| ↑/↓/←/→ | 上下左右移动 |
| +/- 或 W/S | 缩放 |
| R | 重置视图 |
| 空格 | 暂停/继续动画 |

### 5.2 可调节参数
- c实部 (-2.0 ~ 2.0
- c虚部 (-2.0 ~ 2.0)
- 最大迭代次数 (50 ~ 1000)
- 颜色方案选择
- 预设分形选择

## 6. 性能优化策略
1. 使用ImageData批量像素操作
2. 实现自适应渲染质量
3. 漫游时降低分辨率，停止时提高质量
4. 平滑动画过渡
5. requestAnimationFrame 渲染循环
