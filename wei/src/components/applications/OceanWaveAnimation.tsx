import { useParticleSystem } from '@/hooks/useParticleSystem';
import type { FlowField } from '@/types';

interface OceanWaveAnimationProps {
  width?: number;
  height?: number;
  className?: string;
}

export default function OceanWaveAnimation({
  width = 600,
  height = 300,
  className = ''
}: OceanWaveAnimationProps) {
  const oceanWaveFlowField: FlowField = (x, y, t) => {
    const tScale = 0.002;
    const meanSeaLevel = height * 0.6;
    
    const wave1 = Math.sin(x * 0.015 + t * tScale) * 20;
    const wave2 = Math.sin(x * 0.025 - t * tScale * 1.3) * 12;
    const wave3 = Math.sin(x * 0.008 + t * tScale * 0.6) * 25;
    
    const totalWave = wave1 + wave2 + wave3;
    const seaSurface = meanSeaLevel + totalWave;
    
    const depth = seaSurface - y;
    
    let vx: number;
    let vy: number;
    
    if (depth > 0) {
      const decay = Math.exp(-depth * 0.02);
      const orbitalSpeed = 0.8 * decay;
      
      const phase = x * 0.015 + t * tScale;
      vx = Math.cos(phase) * orbitalSpeed;
      vy = -Math.sin(phase) * orbitalSpeed * 0.8;
      
      const stokesDrift = 0.15 * decay;
      vx += stokesDrift;
      
      if (depth < 20) {
        const surfaceMix = Math.sin(t * tScale * 2 + x * 0.05) * 0.3;
        vx += surfaceMix;
        vy += surfaceMix * 0.5;
      }
    } else {
      vx = 0.3 + Math.sin(t * tScale * 0.5 + x * 0.01) * 0.1;
      vy = Math.sin(t * tScale + x * 0.02) * 0.1;
    }
    
    return [vx, vy];
  };

  const { canvasRef } = useParticleSystem({
    count: 150,
    colors: ['#64ffda', '#00ff88', '#9d4edd', '#e6f1ff'],
    flowField: oceanWaveFlowField,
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
      
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 h-[60%] bg-gradient-to-b from-deep-blue/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-gradient-to-t from-navy/50 to-transparent" />
      </div>
      
      <div className="absolute top-4 left-4 glass-card px-3 py-2 text-sm">
        <span className="text-matrix-green">🌊 海浪与洋流演示</span>
      </div>
      
      <div className="absolute bottom-4 right-4 text-xs text-slate font-mono">
        斯托克斯漂移 · 波浪轨道运动
      </div>
    </div>
  );
}
