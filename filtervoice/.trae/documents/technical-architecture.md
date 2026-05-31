
## 1. 架构设计

```mermaid
graph TD
    A["用户界面"] --> B["音频采集模块"]
    B --> C["Web Audio API"]
    C --> D["AnalyserNode FFT分析"]
    C --> E["BiquadFilterNode 滤波"]
    D --> F["频谱数据"]
    E --> G["波形数据"]
    F --> H["Canvas 频谱可视化"]
    G --> I["Canvas 波形可视化"]
    J["控制面板"] --> C
```

## 2. 技术栈说明

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite
- **样式**: TailwindCSS@3
- **音频处理**: Web Audio API (原生)
  - MediaStreamSource - 麦克风音频采集
  - AnalyserNode - FFT频谱分析
  - BiquadFilterNode - 低通/高通/带通滤波
- **可视化**: Canvas 2D API
- **无后端架构

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 主界面 - 频谱分析与滤波器 |

## 4. 核心模块

### 4.1 音频处理模块 (hooks/useAudioProcessor.ts
- `useAudioProcessor` hook
- 音频采集、FFT分析、滤波器控制

### 4.2 可视化组件
- `WaveformVisualizer - 波形可视化组件
- `SpectrumVisualizer - 频谱可视化组件

### 4.3 控制面板
- `ControlPanel - 滤波器参数调节组件

## 5. 核心数据结构

```typescript
interface FilterType = 'lowpass' | 'highpass' | 'bandpass' | 'none';

interface AudioState {
  isRecording: boolean;
  filterType: FilterType;
  cutoffFrequency: number;
  frequencyData: Uint8Array;
  timeDomainData: Uint8Array;
}
```

