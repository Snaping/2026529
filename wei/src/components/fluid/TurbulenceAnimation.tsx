import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface TurbulenceAnimationProps {
  width?: number;
  height?: number;
  intensity?: number;
  className?: string;
}

export default function TurbulenceAnimation({
  width = 800,
  height = 400,
  intensity = 1,
  className = ''
}: TurbulenceAnimationProps) {
  const turbulenceFlowField: FlowField = (x, y, t) => {
    const scale = 0.008;
    const tScale = 0.001;
    
    let vx = 0, vy = 0;
    
    for (let octave = 0; octave < 4; octave++) {
      const freq = Math.pow(2, octave) * scale;
      const amp = Math.pow(0.5, octave) * intensity * 3;
      
      const noiseX = Math.sin(x * freq + t * tScale) * Math.cos(y * freq * 0.8);
      const noiseY = Math.cos(x * freq * 0.7) * Math.sin(y * freq + t * tScale * 1.3);
      const noiseZ = Math.sin((x + y) * freq * 0.5 + t * tScale * 0.7);
      
      vx += (noiseX + noiseZ * 0.3) * amp;
      vy += (noiseY + noiseZ * 0.3) * amp;
    }
    
    const meanFlow = 0.5;
    vx += meanFlow;
    
    if (Math.random() < 0.001 * intensity) {
      vx += (Math.random() - 0.5) * 5 * intensity;
      vy += (Math.random() - 0.5) * 5 * intensity;
    }
    
    return [vx, vy];
  };

  const { canvasRef } = useParticleSystem({
    count: 250,
    colors: ['#ff6b35', '#64ffda', '#00ff88', '#e6f1ff'],
    flowField: turbulenceFlowField,
    width,
    height
  });

  return (
    <div className={`canvas-container rounded-xl overflow-hidden border border-energy-orange/30 ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full"
        style={{ aspectRatio: `${width}/${height}` }}
      />
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-energy-orange">🌊 湍流混沌演示</span>
      </div>
      <div className="absolute bottom-4 right-4 text-xs text-slate font-mono">
        多尺度涡旋叠加 · 能量级串
      </div>
    </div>
  );
}
