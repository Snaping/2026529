## 1. 架构设计

```mermaid
flowchart TD
    A["前端 React SPA"] --> B["主页面 - 酸雨模拟"]
    A --> C["详情页面 - 深入分析"]
    B --> D["Canvas 粒子动画引擎"]
    B --> E["化学方程式组件"]
    B --> F["地理场景组件"]
    B --> G["模拟控制台组件"]
    C --> H["化学机制图解"]
    C --> I["地理影响可视化"]
    C --> J["环境数据图表"]
    C --> K["区域案例展示"]
    D --> L["粒子系统"]
    D --> M["天气效果"]
    D --> N["分子动画"]
```

## 2. 技术说明

- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init
- 动画引擎：Canvas 2D API + requestAnimationFrame
- 图表库：recharts（环境影响数据可视化）
- 状态管理：zustand
- 路由：react-router-dom
- 后端：无（纯前端项目）
- 数据：内置Mock数据

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主页面 - 酸雨形成模拟动画 |
| /detail | 详情页面 - 深入分析（化学机制、地理影响、环境数据、区域案例、防治措施） |

## 4. 核心组件结构

| 组件 | 职责 |
|------|------|
| SimulationCanvas | Canvas动画引擎，渲染粒子系统、天气效果、分子运动 |
| SimController | 模拟步骤控制，播放/暂停/步进 |
| ChemicalEquation | 化学方程式展示与交互 |
| SceneSelector | 地理场景切换器 |
| KnowledgeCard | 科普知识卡片 |
| ChemMechanism | 化学反应路径图解 |
| GeoFactor | 地理影响因子可视化 |
| EnvDataChart | 环境影响数据图表 |
| CaseStudy | 区域案例研究展示 |
| PreventionMeasures | 防治措施展示 |

## 5. 数据模型

### 5.1 模拟步骤数据

```typescript
interface SimStep {
  id: number
  title: string
  description: string
  equation: string
  equationDetail: string
  particles: ParticleConfig
  weatherEffect: WeatherConfig
}

interface ParticleConfig {
  type: 'so2' | 'nox' | 'h2o' | 'h2so4' | 'hno3' | 'rain'
  color: string
  speed: number
  count: number
  direction: 'up' | 'down' | 'spread'
}

interface WeatherConfig {
  cloudDarkness: number
  rainIntensity: number
  rainColor: string
  windSpeed: number
}
```

### 5.2 地理场景数据

```typescript
interface GeoScene {
  id: string
  name: string
  description: string
  backgroundGradient: string[]
  impactLevel: 'low' | 'medium' | 'high' | 'critical'
  soilPh: number
  waterPh: number
  vegetationEffect: string
}
```

### 5.3 详情页数据

```typescript
interface ChemReaction {
  from: string
  to: string
  equation: string
  conditions: string
  description: string
}

interface GeoFactorData {
  factor: string
  impact: number
  description: string
}

interface EnvDataPoint {
  year: number
  phValue: number
  so2Emission: number
  noxEmission: number
  affectedArea: number
}

interface CaseStudyData {
  region: string
  description: string
  phRange: string
  mainPollutant: string
  timeline: string
  measures: string[]
}
```
