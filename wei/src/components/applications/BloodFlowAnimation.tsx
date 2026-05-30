import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface BloodFlowAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function BloodFlowAnimation({
  width = 600,
  height = 300,
  className = ''
}: BloodFlowAnimationProps) {
  const bloodFlowField: FlowField = (x, y, t) => {
    const tScale = 0.004;
    const centerY = height / 2;
    
    const pulsePhase = Math.sin(t * tScale) * 0.5 + 0.5;
    const baseVelocity = 1.5 + pulsePhase * 2;
    
    const arteryWidth = 60;
    const distFromCenter = Math.abs(y - centerY);
    
    let vx: number;
    let vy = 0;
    
    if (distFromCenter < arteryWidth) {
      const laminarProfile = 1 - Math.pow(distFromCenter / arteryWidth, 2);
      vx = baseVelocity * laminarProfile;
      
      const wallShear = distFromCenter > arteryWidth * 0.8 ? 
        Math.sin(t * tScale * 3 + x * 0.1) * 0.1 * (distFromCenter - arteryWidth * 0.8) / (arteryWidth * 0.2) : 0;
      vy += wallShear;
      
      if (x > width * 0.4 && x < width * 0.6) {
        const stenosis = 1 - Math.exp(-Math.pow((x - width / 2) / 40, 2));
        const stenosisHeight = 25 * stenosis;
        
        if (distFromCenter > arteryWidth - stenosisHeight) {
          vx *= 1.5 + stenosis;
          vy += Math.sign(y - centerY) * 0.5 * stenosis;
        } else {
          vx *= 1 + stenosis * 0.5;
        }
        
        if (x > width * 0.55 && stenosis > 0.3) {
          const reattachment = (x - width * 0.55) / (width * 0.2);
          const turbulence = Math.sin(t * tScale * 5 + x * 0.2) * 0.5 * (1 - reattachment) * stenosis;
          vx += turbulence;
          vy += turbulence * 0.8;
        }
      }
    } else {
      vx = 0.1 + Math.sin(t * tScale + x * 0.01) * 0.05;
      vy = Math.sin(t * tScale * 0.5 + y * 0.03) * 0.1;
    }
    
    const cellMigration = Math.sin(x * 0.05 + t * tScale * 2) * 0.05;
    vy += cellMigration;
    
    return [vx, vy];
  };

  const { canvasRef } = useParticleSystem({
    count: 140,
    colors: ['#ff6b35', '#e6f1ff', '#64ffda', '#9d4edd'],
    flowField: bloodFlowField,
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
      
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="arteryGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ff6b35" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#ff6b35" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#ff6b35" stopOpacity="0.1" />
          </linearGradient>
        </defs>
        
        <path
          d={`M 0 ${height / 2}
              Q ${width * 0.3} ${height / 2} ${width * 0.45} ${height / 2}
              Q ${width * 0.5} ${height / 2 + 20} ${width * 0.55} ${height / 2}
              Q ${width * 0.7} ${height / 2} ${width} ${height / 2}`}
          stroke="#ff6b35"
          strokeWidth="120"
          fill="none"
          opacity="0.15"
        />
        
        <path
          d={`M 0 ${height / 2 - 60}
              Q ${width * 0.3} ${height / 2 - 60} ${width * 0.45} ${height / 2 - 60}
              Q ${width * 0.5} ${height / 2 - 35} ${width * 0.55} ${height / 2 - 60}
              Q ${width * 0.7} ${height / 2 - 60} ${width} ${height / 2 - 60}`}
          stroke="#ff6b35"
          strokeWidth="2"
          fill="none"
        />
        
        <path
          d={`M 0 ${height / 2 + 60}
              Q ${width * 0.3} ${height / 2 + 60} ${width * 0.45} ${height / 2 + 60}
              Q ${width * 0.5} ${height / 2 + 35} ${width * 0.55} ${height / 2 + 60}
              Q ${width * 0.7} ${height / 2 + 60} ${width} ${height / 2 + 60}`}
          stroke="#ff6b35"
          strokeWidth="2"
          fill="none"
        />
        
        <rect
          x={width * 0.42}
          y={height / 2 - 50}
          width={width * 0.16}
          height="100"
          fill="none"
          stroke="#9d4edd"
          strokeWidth="1"
          strokeDasharray="5,5"
          opacity="0.5"
        />
        
        <text x={width * 0.5} y={height / 2 - 60} textAnchor="middle" fill="#9d4edd" fontSize="10">
          狭窄区域
        </text>
      </svg>
      
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-energy-orange">🩸 血流动力学演示</span>
      </div>
      
      <div className="absolute bottom-4 right-4 text-xs text-slate font-mono">
        泊肃叶流动 · 狭窄后湍流 · 壁面剪切应力
      </div>
    </div>
  );
}
