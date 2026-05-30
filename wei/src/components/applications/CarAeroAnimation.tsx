import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface CarAeroAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function CarAeroAnimation({
  width = 700,
  height = 300,
  className = ''
}: CarAeroAnimationProps) {
  const carAeroFlowField: FlowField = (x, y, t) => {
    const tScale = 0.002;
    const groundY = height * 0.75;
    const carFront = width * 0.25;
    const carRear = width * 0.75;
    const carTop = groundY - height * 0.25;
    const carBottom = groundY - 5;
    
    let vx = 3;
    let vy = 0;
    
    const distToGround = groundY - y;
    if (distToGround < 30) {
      const blFactor = 1 - distToGround / 30;
      vx *= 1 - blFactor * 0.8;
    }
    
    if (x > carFront && x < carRear && y < groundY && y > carTop - 20) {
      const carCenterX = (carFront + carRear) / 2;
      const carWidth = carRear - carFront;
      const carHeight = groundY - carTop;
      
      const nx = (x - carCenterX) / (carWidth / 2);
      const ny = (y - (carTop + carHeight / 2)) / (carHeight / 2);
      
      if (nx >= -1 && nx <= 1 && ny >= -1 && ny <= 1) {
        const roofCurve = Math.cos(nx * Math.PI / 2) * 0.8 + 0.2;
        const targetY = carTop + carHeight * (1 - roofCurve * (1 - Math.abs(nx) * 0.3));
        
        if (y < targetY) {
          vy = (targetY - y) * 0.1;
        } else {
          vy = (targetY - y) * 0.05;
        }
        
        const speedReduction = 0.3 + 0.7 * (1 - Math.abs(nx) * 0.5);
        vx *= speedReduction;
      }
    }
    
    if (x > carRear && x < carRear + 150 && y < groundY) {
      const wakeFactor = 1 - (x - carRear) / 150;
      vx *= 1 - 0.6 * wakeFactor;
      vy += Math.sin(t * tScale * 4 + x * 0.1) * 0.8 * wakeFactor;
      
      const vortexPair = Math.sin((y - groundY + 30) * 0.05) * 0.5;
      vy += vortexPair * wakeFactor;
    }
    
    const ambient = Math.sin(t * tScale + x * 0.02) * 0.1;
    vy += ambient;
    
    return [vx, vy];
  };

  const { canvasRef } = useParticleSystem({
    count: 160,
    colors: ['#64ffda', '#ff6b35', '#e6f1ff', '#00ff88'],
    flowField: carAeroFlowField,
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
          <linearGradient id="carGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1a365d" />
            <stop offset="100%" stopColor="#0a192f" />
          </linearGradient>
        </defs>
        
        <line x1="0" y1={height * 0.75} x2={width} y2={height * 0.75} stroke="#334155" strokeWidth="3" />
        
        <path
          d={`M ${width * 0.25} ${height * 0.75}
              Q ${width * 0.28} ${height * 0.55} ${width * 0.35} ${height * 0.52}
              L ${width * 0.55} ${height * 0.5}
              Q ${width * 0.65} ${height * 0.48} ${width * 0.7} ${height * 0.55}
              L ${width * 0.75} ${height * 0.75}
              Z`}
          fill="url(#carGradient)"
          stroke="#64ffda"
          strokeWidth="2"
        />
        
        <circle cx={width * 0.35} cy={height * 0.75} r="18" fill="#112240" stroke="#64ffda" strokeWidth="2" />
        <circle cx={width * 0.65} cy={height * 0.75} r="18" fill="#112240" stroke="#64ffda" strokeWidth="2" />
      </svg>
      
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-energy-orange">🚗 汽车空气动力学演示</span>
      </div>
      
      <div className="absolute bottom-4 right-4 text-xs text-slate font-mono">
        尾流区 · 分离流 · 压差阻力
      </div>
    </div>
  );
}
