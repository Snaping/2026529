import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface AirfoilAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function AirfoilAnimation({
  width = 800,
  height = 300,
  className = ''
}: AirfoilAnimationProps) {
  const airfoilFlowField: FlowField = (x, y, t) => {
    const tScale = 0.002;
    
    const cx = width / 2;
    const cy = height / 2;
    
    const chord = width * 0.35;
    const thickness = height * 0.12;
    
    const nx = (x - cx) / chord * 2;
    
    let airfoilY = 0;
    if (nx >= -1 && nx <= 1) {
      const thicknessDist = 5 * thickness * (
        0.2969 * Math.sqrt(Math.abs(nx)) -
        0.1260 * nx -
        0.3516 * nx * nx +
        0.2843 * nx * nx * nx -
        0.1015 * nx * nx * nx * nx
      );
      const camber = 0.02 * (1 - nx) * (1 + nx) * thickness;
      airfoilY = cy + camber - Math.sign(nx) * thicknessDist * 0.5;
    }
    
    let vx = 2.5;
    let vy = 0;
    
    const distToSurface = Math.abs(y - airfoilY);
    if (distToSurface < 30 && nx >= -1 && nx <= 1) {
      const influence = 1 - distToSurface / 30;
      
      const surfaceAngle = nx >= -1 && nx <= 1 ? 
        Math.atan2(-0.04 * nx * thickness, 1) * influence : 0;
      
      vx = 2.5 * Math.cos(surfaceAngle) * (1 - influence * 0.3);
      vy = 2.5 * Math.sin(surfaceAngle) * (1 - influence * 0.3);
      
      if (distToSurface < 10) {
        vx *= 0.3;
        vy *= 0.3;
      }
    }
    
    if (nx > 1 && nx < 3) {
      const wakeFactor = 1 - (nx - 1) / 2;
      vx *= 1 - 0.4 * wakeFactor;
      vy += Math.sin(t * tScale * 3 + x * 0.05) * 0.5 * wakeFactor;
    }
    
    const ambient = Math.sin(t * tScale + x * 0.02) * 0.1;
    vy += ambient;
    
    return [vx, vy];
  };

  const { canvasRef } = useParticleSystem({
    count: 180,
    colors: ['#64ffda', '#e6f1ff', '#00ff88'],
    flowField: airfoilFlowField,
    width,
    height
  });

  return (
    <div className={`canvas-container rounded-xl overflow-hidden border border-fluid-cyan/20 ${className}`}>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className="w-full"
        style={{ aspectRatio: `${width}/${height}` }}
      />
      
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id="airfoilGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#1a365d" />
            <stop offset="50%" stopColor="#112240" />
            <stop offset="100%" stopColor="#0a192f" />
          </linearGradient>
        </defs>
        
        <path
          d={`M ${width * 0.15} ${height / 2} 
              Q ${width * 0.3} ${height / 2 - height * 0.12} ${width * 0.5} ${height / 2 - height * 0.02}
              Q ${width * 0.55} ${height / 2} ${width * 0.5} ${height / 2 + height * 0.08}
              Q ${width * 0.3} ${height / 2 + height * 0.1} ${width * 0.15} ${height / 2}
              Z`}
          fill="url(#airfoilGradient)"
          stroke="#64ffda"
          strokeWidth="2"
        />
        
        <line
          x1={width * 0.1}
          y1={height / 2}
          x2={width * 0.6}
          y2={height / 2}
          stroke="#64ffda"
          strokeWidth="1"
          strokeDasharray="5,5"
          opacity="0.5"
        />
      </svg>
      
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-fluid-cyan">✈️ 翼型绕流演示</span>
      </div>
    </div>
  );
}
