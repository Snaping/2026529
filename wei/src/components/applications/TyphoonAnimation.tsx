import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface TyphoonAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function TyphoonAnimation({
  width = 600,
  height = 400,
  className = ''
}: TyphoonAnimationProps) {
  const typhoonFlowField: FlowField = (x, y, t) => {
    const tScale = 0.001;
    const cx = width / 2 + Math.sin(t * tScale * 0.3) * 30;
    const cy = height / 2 + Math.cos(t * tScale * 0.2) * 20;
    
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    if (dist < 5) return [0, 0];
    
    const angle = Math.atan2(dy, dx);
    const eyeRadius = 40;
    const maxWindRadius = 120;
    
    let rotationalSpeed: number;
    let inwardSpeed: number;
    
    if (dist < eyeRadius) {
      const ratio = dist / eyeRadius;
      rotationalSpeed = ratio * 2;
      inwardSpeed = 0;
    } else if (dist < maxWindRadius) {
      const ratio = 1 - (dist - eyeRadius) / (maxWindRadius - eyeRadius);
      rotationalSpeed = 3 + ratio * 2;
      inwardSpeed = ratio * 0.5;
    } else {
      const ratio = Math.max(0, 1 - (dist - maxWindRadius) / 200);
      rotationalSpeed = 1 + ratio * 2;
      inwardSpeed = ratio * 0.2;
    }
    
    const vx = -Math.sin(angle) * rotationalSpeed - Math.cos(angle) * inwardSpeed;
    const vy = Math.cos(angle) * rotationalSpeed - Math.sin(angle) * inwardSpeed;
    
    const spiralWave = Math.sin(dist * 0.05 - t * tScale * 2) * 0.3;
    return [vx + spiralWave, vy + spiralWave * 0.5];
  };

  const { canvasRef } = useParticleSystem({
    count: 200,
    colors: ['#64ffda', '#9d4edd', '#ff6b35', '#00ff88'],
    flowField: typhoonFlowField,
    width,
    height
  });

  return (
    <div className={`canvas-container rounded-xl overflow-hidden border border-math-purple/30 ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full"
        style={{ aspectRatio: `${width}/${height}` }}
      />
      
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80px] h-[80px] rounded-full border-2 border-dashed border-energy-orange/50 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[240px] h-[240px] rounded-full border border-fluid-cyan/30 pointer-events-none" />
      
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-math-purple">🌀 台风结构演示</span>
      </div>
      
      <div className="absolute bottom-4 right-4 text-xs space-y-1 text-right">
        <div className="text-energy-orange">眼区 · 下沉气流</div>
        <div className="text-fluid-cyan">眼壁 · 最大风速区</div>
        <div className="text-slate">螺旋雨带 · 外围环流</div>
      </div>
    </div>
  );
}
