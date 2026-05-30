import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface VortexAnimationProps {
  width?: number;
  height?: number;
  vortexCount?: number;
  className?: string;
}

export default function VortexAnimation({
  width = 800,
  height = 400,
  vortexCount = 3,
  className = ''
}: VortexAnimationProps) {
  const vortexFlowField: FlowField = (x, y, t) => {
    const cx = width / 2;
    const cy = height / 2;
    
    let totalVx = 0;
    let totalVy = 0;
    
    for (let i = 0; i < vortexCount; i++) {
      const angle = (i / vortexCount) * Math.PI * 2 + t * 0.001;
      const radius = Math.min(width, height) * 0.25;
      const vcx = cx + Math.cos(angle) * radius;
      const vcy = cy + Math.sin(angle) * radius;
      
      const dx = x - vcx;
      const dy = y - vcy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 5) continue;
      
      const strength = 50 / (dist + 10);
      const vx = -dy / dist * strength;
      const vy = dx / dist * strength;
      
      totalVx += vx;
      totalVy += vy;
    }
    
    const backgroundAngle = t * 0.0005;
    totalVx += Math.cos(backgroundAngle) * 0.5;
    totalVy += Math.sin(backgroundAngle) * 0.5;
    
    return [totalVx, totalVy];
  };

  const { canvasRef } = useParticleSystem({
    count: 200,
    colors: ['#64ffda', '#9d4edd', '#00ff88', '#ff6b35'],
    flowField: vortexFlowField,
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
        <span className="text-math-purple">🌀 涡旋动力学演示</span>
      </div>
    </div>
  );
}
