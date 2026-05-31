## 1. 架构设计

```mermaid
graph TD
    subgraph "前端应用"
        A["React 组件层"] --> B["状态管理 (Context)"]
        B --> C["API 服务层"]
    end
    subgraph "外部服务"
        D["OpenWeatherMap API"] --> C
        E["空气质量 API (WAQI)"] --> C
    end
    subgraph "可视化"
        F["雷达图组件 (SVG)"] --> A
        G["趋势图组件 (Canvas/SVG)"] --> A
    end
```

## 2. 技术描述
- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite
- **样式方案**: TailwindCSS@3 + CSS变量
- **图表库**: 自定义SVG雷达图 + Recharts趋势图
- **HTTP客户端**: Fetch API / Axios
- **部署**: 静态页面部署

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| / | 首页 - 空气质量可视化主界面 |

## 4. API 集成

### 4.1 OpenWeatherMap API
- **天气数据**: `https://api.openweathermap.org/data/2.5/weather`
- **天气预报**: `https://api.openweathermap.org/data/2.5/forecast`

### 4.2 WAQI (World Air Quality Index) API
- **实时空气质量**: `https://api.waqi.info/feed/:city/`
- **响应类型**: JSON

### 4.3 数据类型定义
```typescript
interface PollutantData {
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  so2: number;
  co: number;
}

interface AQIData {
  aqi: number;
  level: string;
  pollutants: PollutantData;
  city: string;
  timestamp: Date;
}

interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
}
```

## 5. 组件架构
```mermaid
graph TD
    App["App.tsx"] --> Header["Header.tsx"]
    App --> Main["MainContent.tsx"]
    App --> Footer["Footer.tsx"]
    Main --> AQICard["AQICard.tsx"]
    Main --> RadarChart["RadarChart.tsx"]
    Main --> WeatherCard["WeatherCard.tsx"]
    Main --> TrendChart["TrendChart.tsx"]
    Main --> CitySelector["CitySelector.tsx"]
```

## 6. 性能优化
- API数据缓存（localStorage）
- 组件懒加载
- SVG动画优化
- 响应式图片加载
