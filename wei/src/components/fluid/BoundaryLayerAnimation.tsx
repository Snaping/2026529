import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface BoundaryLayerAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function BoundaryLayerAnimation({
  width = 800,
  height = 400,
  className = ''
}: BoundaryLayerAnimationProps) {
  const boundaryLayerFlowField: FlowField = (x, y, t) => {
    const wallY = height - 50;
    const boundaryThickness = 80;
    
    const distFromWall = wallY - y;
    
    let vx: number;
    if (distFromWall <= 0) {
      vx = 0;
    } else if (distFromWall < boundaryThickness) {
      const eta = distFromWall / boundaryThickness;
      const blasiusProfile = 1 - Math.exp(-eta * 5) * (1 + eta * 5 + eta * eta * 12.5);
      vx = blasiusProfile * 3;
    } else {
      vx = 3;
    }
    
    const tScale = 0.002;
    const perturbation = Math.sin(x * 0.05 + t * tScale) * 0.2;
    let vy = perturbation * Math.exp(-Math.pow(distFromWall / boundaryThickness, 2));
    
    if (distFromWall < boundaryThickness && distFromWall > 20) {
      const instaGain = Math.sin(t * tScale * 3) * 0.1;
      const TollmienSchlichting = Math.sin(x * 0.08 - t * tScale * 4) * instaGain;
      vx += TollmienSchlichting;
      vy += TollmienSchlichting * 0.5;
    }
    
    return [vx, vy];
  };

  const { canvasRef } = useParticleSystem({
    count: 150,
    colors: ['#64ffda', '#ff6b35', '#e6f1ff'],
    flowField: boundaryLayerFlowField,
    width,
    height
  });

  return (
    <div className={`canvas-container rounded-xl overflow-hidden border border-fluid-cyan/30 ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full"
        style={{ aspectRatio: `${width}/${height}` }}
      />
      
      <div className="absolute bottom-[50px] left-0 right-0 h-[1px] bg-energy-orange/50" />
      <div className="absolute bottom-[50px] left-0 right-0 h-[80px] border-t border-dashed border-energy-orange/30 pointer-events-none" />
      
      <div className="absolute bottom-0 left-0 right-0 h-[50px] bg-gradient-to-t from-midnight to-transparent flex items-center justify-center">
        <span className="text-xs text-energy-orange font-mono">壁面（无滑移边界条件）</span>
      </div>
      
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-fluid-cyan">📐 边界层流动演示</span>
      </div>
      
      <div className="absolute bottom-[90px] right-4 text-xs text-slate font-mono">
        δ = 边界层厚度
      </div>
    </div>
  );
}
