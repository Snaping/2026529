import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface TurbineAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function TurbineAnimation({
  width = 600,
  height = 400,
  className = ''
}: TurbineAnimationProps) {
  const turbineFlowField: FlowField = (x, y, t) => {
    const tScale = 0.003;
    const cx = width / 2;
    const cy = height / 2;
    const bladeRadius = 120;
    
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    
    let vx = 1.5;
    let vy = 0;
    
    if (dist < bladeRadius + 20 && dist > 30) {
      const angle = Math.atan2(dy, dx);
      const rotationAngle = t * tScale * 2;
      
      const bladeCount = 3;
      const bladeAngle = (Math.PI * 2) / bladeCount;
      let minBladeDist = Math.PI;
      
      for (let i = 0; i < bladeCount; i++) {
        const bladePhase = rotationAngle + i * bladeAngle;
        let bladeDist = Math.abs(angle - bladePhase);
        bladeDist = Math.min(bladeDist, Math.PI * 2 - bladeDist);
        minBladeDist = Math.min(minBladeDist, bladeDist);
      }
      
      const bladeInfluence = Math.max(0, 1 - minBladeDist / 0.3);
      const rotationalVelocity = 3 * bladeInfluence;
      
      const tangentialX = -Math.sin(angle) * rotationalVelocity;
      const tangentialY = Math.cos(angle) * rotationalVelocity;
      
      vx = vx * (1 - bladeInfluence * 0.5) + tangentialX;
      vy = vy * (1 - bladeInfluence * 0.5) + tangentialY;
      
      const pressureDrop = bladeInfluence * 0.5;
      vx -= pressureDrop;
    }
    
    if (dist > bladeRadius && dist < bladeRadius + 100) {
      const wakeFactor = (dist - bladeRadius) / 100;
      const rotationAngle = t * tScale * 2;
      const angle = Math.atan2(dy, dx);
      
      const wakeRotation = Math.sin(angle * 3 - rotationAngle * 2) * 0.5 * (1 - wakeFactor);
      vy += wakeRotation;
      vx *= 0.8 + wakeFactor * 0.2;
    }
    
    const hubDist = Math.sqrt(dx * dx + (dy * 2) * (dy * 2));
    if (hubDist < 30) {
      const factor = 1 - hubDist / 30;
      vx *= 1 - factor * 0.9;
      vy *= 1 - factor * 0.9;
    }
    
    const shear = Math.sin(t * tScale + y * 0.02) * 0.2;
    vy += shear;
    
    return [vx, vy];
  };

  const { canvasRef } = useParticleSystem({
    count: 180,
    colors: ['#00ff88', '#64ffda', '#9d4edd', '#e6f1ff'],
    flowField: turbineFlowField,
    width,
    height
  });

  return (
    <div className={`canvas-container rounded-xl overflow-hidden border border-matrix-green/30 ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full"
        style={{ aspectRatio: `${width}/${height}` }}
      />
      
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <g className="animate-spin" style={{ transformOrigin: 'center', animationDuration: '3s' }}>
          {[0, 1, 2].map(i => (
            <path
              key={i}
              d={`M ${width / 2} ${height / 2}
                  Q ${width / 2 + Math.cos(i * 2.094) * 60} ${height / 2 + Math.sin(i * 2.094) * 60 - 10}
                    ${width / 2 + Math.cos(i * 2.094) * 120} ${height / 2 + Math.sin(i * 2.094) * 120}`}
              stroke="#00ff88"
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
              opacity="0.8"
            />
          ))}
        </g>
        
        <circle cx={width / 2} cy={height / 2} r="25" fill="#112240" stroke="#00ff88" strokeWidth="3" />
        <circle cx={width / 2} cy={height / 2} r="8" fill="#00ff88" />
      </svg>
      
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-matrix-green">💨 风力机流动演示</span>
      </div>
      
      <div className="absolute bottom-4 right-4 text-xs text-slate font-mono">
        贝茨极限 · 尾迹效应 · 风能捕获
      </div>
    </div>
  );
}
