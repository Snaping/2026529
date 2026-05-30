import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface ChaosAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function ChaosAnimation({
  width = 800,
  height = 400,
  className = ''
}: ChaosAnimationProps) {
  const lorenzFlowField: FlowField = (x, y, t) => {
    const sigma = 10;
    const rho = 28;
    const beta = 8 / 3;
    const tScale = 0.001;
    
    const nx = (x - width / 2) / 50;
    const ny = (y - height / 2) / 50;
    const nz = Math.sin(t * tScale) * 20;
    
    const dx = sigma * (ny - nx);
    const dy = nx * (rho - nz) - ny;
    const dz = nx * ny - beta * nz;
    
    const vx = dx * 0.1 + Math.sin(t * tScale * 2 + x * 0.01) * 0.3;
    const vy = dy * 0.1 + Math.cos(t * tScale * 1.5 + y * 0.01) * 0.3;
    const vz = dz * 0.1;
    
    const zInfluence = vz * 0.01;
    
    return [vx + zInfluence, vy + zInfluence * 0.5];
  };

  const { canvasRef } = useParticleSystem({
    count: 200,
    colors: ['#9d4edd', '#ff6b35', '#64ffda', '#00ff88'],
    flowField: lorenzFlowField,
    width,
    height
  });

  return (
    <div className={`canvas-container rounded-xl overflow-hidden border border-math-purple/30 glow-purple ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full"
        style={{ aspectRatio: `${width}/${height}` }}
      />
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-math-purple">🦋 混沌与蝴蝶效应</span>
      </div>
      <div className="absolute bottom-4 right-4 text-xs text-slate font-mono">
        Lorenz系统 · 对初始条件的敏感依赖性
      </div>
    </div>
  );
}
