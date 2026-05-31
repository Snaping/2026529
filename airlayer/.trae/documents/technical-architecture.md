## 1. 架构设计
```mermaid
graph TD
    A["用户界面层 (React)"] --> B["状态管理层 (Zustand)"]
    A --> C["动画渲染层 (CSS + SVG)"]
    B --> D["数据模型层"]
    D --> E["大气分层数据"]
    D --> F["科普内容数据"]
    C --> G["动画控制模块"]
    C --> H["气象元素组件"]
```

## 2. 技术描述
- **前端**：React@18 + TypeScript + TailwindCSS@3 + Vite@5
- **状态管理**：Zustand（轻量级状态管理）
- **动画方案**：CSS Animations + Transitions + SVG 动画
- **图表绘制**：原生 SVG（无需额外图表库，保持轻量）
- **图标库**：lucide-react
- **后端**：无（纯前端科普应用，数据内置）
- **构建工具**：Vite

## 3. 目录结构
```
src/
├── components/
│   ├── AtmosphereLayer/      # 大气层动画组件
│   ├── TemperatureChart/     # 温度曲线图组件
│   ├── LayerInfoCard/        # 分层信息卡片
│   ├── DetailPanel/          # 详情科普面板
│   ├── WeatherEffects/       # 气象效果组件（云、雨、极光等）
│   └── ControlBar/           # 控制工具栏
├── data/
│   ├── atmosphereData.ts     # 大气分层科学数据
│   └──科普内容数据.ts         # 各层详细科普知识
├── hooks/
│   └── useAnimationControl.ts # 动画控制自定义 Hook
├── store/
│   └── useAtmosphereStore.ts # 全局状态管理
├── types/
│   └── index.ts              # TypeScript 类型定义
├── utils/
│   └── animationUtils.ts     # 动画工具函数
├── App.tsx                   # 主应用组件
├── main.tsx                  # 入口文件
└── index.css                 # 全局样式
```

## 4. 核心数据模型

### 4.1 大气层数据结构
```typescript
interface AtmosphereLayer {
  id: string;
  name: string;
  nameEn: string;
  altitudeRange: [number, number]; // 高度范围 km
  temperatureRange: [number, number]; // 温度范围 °C
  color: {
    start: string;
    end: string;
  };
  features: string[];
  weatherPhenomena: string[];
  detailContent: {
    overview: string;
    composition: string;
    phenomena: string;
    significance: string;
    funFacts: string[];
  };
}
```

### 4.2 温度数据点
```typescript
interface TemperaturePoint {
  altitude: number; // 高度 km
  temperature: number; // 温度 °C
  layerId: string;
  isBoundary: boolean; // 是否为层界点
}
```

### 4.3 动画状态
```typescript
interface AnimationState {
  isPlaying: boolean;
  speed: number; // 0.5x - 3x
  currentAltitude: number;
  selectedLayerId: string | null;
  showDetailPanel: boolean;
}
```

## 5. 核心组件说明

### 5.1 AtmosphereVisualizer
- 垂直展示四层大气结构
- 高度刻度标注
- 动态气象元素渲染
- 点击选择交互

### 5.2 TemperatureCurve
- SVG 绘制温度-高度曲线
- 实时温度指示器跟随动画
- 层界温度点标注
- 坐标网格与数值标注

### 5.3 LayerDetailPanel
- 右侧滑出面板
- 展示选中层的深度科普内容
- 支持富文本格式
- 平滑过渡动画

### 5.4 AnimationControlBar
- 播放/暂停按钮
- 速度调节滑块
- 重置按钮
- 全屏切换

### 5.5 WeatherEffect 系列组件
- CloudEffect：对流层云层动画
- RainEffect：降雨效果
- LightningEffect：闪电闪烁
- PlaneEffect：平流层飞机轨迹
- MeteorEffect：中间层流星
- AuroraEffect：热层极光效果

## 6. 动画实现策略

### 6.1 主循环动画
- 使用 requestAnimationFrame 实现主循环
- 根据 speed 参数控制时间流逝
- 同步更新高度指示器和温度曲线

### 6.2 气象效果
- 不同层级使用不同的 CSS 动画周期
- 使用 CSS 变量实现随机化效果
- 粒子效果使用多重 box-shadow 或伪元素实现

### 6.3 性能优化
- 使用 will-change 提示浏览器优化
- 动画元素使用 transform 和 opacity
- 离屏元素使用 content-visibility
- 限制同时运行的动画数量
