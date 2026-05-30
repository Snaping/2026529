import { useFluidSimulation } from '@/hooks/useFluidSimulation';
import type { FluidParams } from '@/types';

interface FluidSimulationProps {
  width?: number;
  height?: number;
  interactive?: boolean;
  initialParams?: Partial<FluidParams>;
  showControls?: boolean;
  className?: string;
}

export default function FluidSimulation({
  width = 800,
  height = 400,
  interactive = true,
  initialParams,
  showControls = true,
  className = ''
}: FluidSimulationProps) {
  const {
    canvasRef,
    handleMouseMove,
    handleMouseEnter,
    handleMouseLeave,
    setParams,
    params
  } = useFluidSimulation({ width, height, interactive });

  const handleSliderChange = (key: keyof FluidParams, value: number) => {
    setParams({ [key]: value });
  };

  return (
    <div className={`relative ${className}`}>
      <div className="canvas-container rounded-xl overflow-hidden border border-fluid-cyan/20 glow-cyan">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseMove={handleMouseMove}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="w-full cursor-crosshair"
          style={{ aspectRatio: `${width}/${height}` }}
        />
      </div>
      
      {showControls && (
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-card p-4">
            <label className="block text-sm text-light-slate mb-2">粘度系数</label>
            <input
              type="range"
              min="0.001"
              max="0.1"
              step="0.001"
              value={params.viscosity}
              onChange={(e) => handleSliderChange('viscosity', parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="text-sm text-fluid-cyan mt-1 font-mono">{params.viscosity.toFixed(3)}</div>
          </div>
          
          <div className="glass-card p-4">
            <label className="block text-sm text-light-slate mb-2">流速</label>
            <input
              type="range"
              min="1"
              max="20"
              step="0.5"
              value={params.velocity}
              onChange={(e) => handleSliderChange('velocity', parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="text-sm text-fluid-cyan mt-1 font-mono">{params.velocity.toFixed(1)} m/s</div>
          </div>
          
          <div className="glass-card p-4">
            <label className="block text-sm text-light-slate mb-2">密度</label>
            <input
              type="range"
              min="0.1"
              max="3"
              step="0.1"
              value={params.density}
              onChange={(e) => handleSliderChange('density', parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="text-sm text-fluid-cyan mt-1 font-mono">{params.density.toFixed(1)} kg/m³</div>
          </div>
          
          <div className="glass-card p-4">
            <label className="block text-sm text-light-slate mb-2">雷诺数 Re</label>
            <input
              type="range"
              min="10"
              max="10000"
              step="10"
              value={params.reynolds}
              onChange={(e) => handleSliderChange('reynolds', parseFloat(e.target.value))}
              className="w-full"
            />
            <div className="text-sm text-fluid-cyan mt-1 font-mono">{Math.round(params.reynolds)}</div>
          </div>
        </div>
      )}
      
      {interactive && (
        <div className="mt-4 text-center text-sm text-slate">
          💡 移动鼠标到动画区域，可以产生流体扰动效果
        </div>
      )}
    </div>
  );
}
