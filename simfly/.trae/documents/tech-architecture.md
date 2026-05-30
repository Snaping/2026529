## 1. 架构设计

```mermaid
flowchart TB
    subgraph "前端层"
        A["React 应用"] --> B["页面路由"]
        B --> C["首页"]
        B --> D["翼型升力演示"]
        B --> E["气流压力可视化"]
        B --> F["鸟类飞行对比"]
    end
    subgraph "核心引擎层"
        G["Canvas 动画引擎"] --> H["翼型渲染器"]
        G --> I["粒子系统"]
        G --> J["流线计算器"]
        G --> K["压力场计算器"]
    end
    subgraph "数据层"
        L["鸟类数据库 (静态)"] --> M["翼型参数"]
        L --> N["飞行参数"]
        L --> O["动画参数"]
    end
    C & D & E & F --> G
    H & I & J & K --> L
```

## 2. 技术说明
- 前端：React@18 + TypeScript + Tailwind CSS@3 + Vite
- 初始化工具：vite-init
- 后端：无（纯前端项目）
- 数据库：无（使用静态数据集）
- 动画：HTML5 Canvas 2D API + requestAnimationFrame
- 图表：轻量自绘Canvas图表（不引入第三方图表库）

## 3. 路由定义
| 路由 | 用途 |
|------|------|
| / | 首页，飞行原理概览与功能导航 |
| /airfoil | 翼型升力演示，交互式攻角调节与升力计算 |
| /airflow | 气流压力可视化，流线动画与压力热力图 |
| /birds | 鸟类飞行对比，不同鸟类飞行特点展示 |

## 4. API定义
无后端API，所有数据为前端静态数据集。

## 5. 服务器架构图
不适用（纯前端项目）。

## 6. 数据模型

### 6.1 数据模型定义

```mermaid
erDiagram
    Bird {
        string id "鸟类标识"
        string name "中文名称"
        string nameEn "英文名称"
        string type "飞行类型"
        number wingspan "翼展(cm)"
        number wingLoading "翼载荷(N/m²)"
        number flightSpeed "飞行速度(km/h)"
        string flightMode "飞行方式描述"
        number flapFreq "扇翅频率(Hz)"
        number aspectRatio "展弦比"
        string description "简介"
    }
    AirfoilParam {
        number angle "攻角(度)"
        number cl "升力系数"
        number cd "阻力系数"
        number clOverCd "升阻比"
    }
    Bird ||--o{ AirfoilParam : "对应翼型参数"
```

### 6.2 数据定义
使用TypeScript接口定义，数据内嵌于前端代码中，无需DDL。
