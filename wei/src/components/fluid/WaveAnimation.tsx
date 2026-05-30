import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface WaveAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function WaveAnimation({
  width = 800,
  height = 400,
  className = ''
}: WaveAnimationProps) {
  const waveFlowField: FlowField = (x, y, t) => {
    const tScale = 0.002;
    const centerY = height / 2;
    
    const wave1 = Math.sin(x * 0.02 + t * tScale) * 2;
    const wave2 = Math.sin(x * 0.035 - t * tScale * 1.5) * 1.5;
    const wave3 = Math.sin(x * 0.01 + t * tScale * 0.7) * 3;
    
    const totalWave = (wave1 + wave2 + wave3) * 0.5;
    const targetY = centerY + totalWave * 30;
    
    const vy = (targetY - y) * 0.05;
    const vx = 0.5 + Math.sin(t * tScale * 0.5) * 0.3;
    
    const dispersion = Math.sin((x + y) * 0.01 + t * tScale) * 0.3;
    
    return [vx + dispersion, vy + dispersion * 0.5];
  };

  const { canvasRef } = useParticleSystem({
    count: 180,
    colors: ['#64ffda', '#00ff88', '#9d4edd'],
    flowField: waveFlowField,
    width,
    height
  });

  return (
    <div className={`canvas-container rounded-xl overflow-hidden border border-matrix-green/30 glow-green ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full"
        style={{ aspectRatio: `${width}/${height}` }}
      />
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-matrix-green">〰️ 波动传播演示</span>
      </div>
    </div>
  );
}
