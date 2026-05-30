import React, { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { generateTrilobitePath } from '@/utils/morphing';
import { easeInOutCubic } from '@/utils/morphing';

interface TrilobiteSVGProps {
  className?: string;
}

export const TrilobiteSVG: React.FC<TrilobiteSVGProps> = ({ className }) => {
  const { currentTrilobite, nextTrilobite, morphProgress, currentPeriod } = useStore();

  const interpolatedPath = useMemo(() => {
    if (!currentTrilobite || !nextTrilobite) return '';
    
    const t = easeInOutCubic(morphProgress);
    
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    
    const params = {
      bodyLength: lerp(currentTrilobite.bodyLength, nextTrilobite.bodyLength, t),
      bodyWidth: lerp(currentTrilobite.bodyWidth, nextTrilobite.bodyWidth, t),
      spineLength: lerp(currentTrilobite.spineLength, nextTrilobite.spineLength, t),
      eyeSize: lerp(currentTrilobite.eyeSize, nextTrilobite.eyeSize, t),
      pygidiumSize: lerp(currentTrilobite.pygidiumSize, nextTrilobite.pygidiumSize, t),
    };
    
    return generateTrilobitePath(params);
  }, [currentTrilobite, nextTrilobite, morphProgress]);

  const currentParams = useMemo(() => {
    if (!currentTrilobite) return { eyeSize: 12, thoraxSegments: 15 };
    const t = easeInOutCubic(morphProgress);
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
    return {
      eyeSize: lerp(currentTrilobite.eyeSize, nextTrilobite?.eyeSize || currentTrilobite.eyeSize, t),
      thoraxSegments: Math.round(lerp(currentTrilobite.thoraxSegments, nextTrilobite?.thoraxSegments || currentTrilobite.thoraxSegments, t))
    };
  }, [currentTrilobite, nextTrilobite, morphProgress]);

  if (!currentTrilobite) return null;

  return (
    <svg 
      viewBox="0 0 100 120" 
      className={className}
      style={{ filter: 'drop-shadow(0 0 20px rgba(212, 165, 116, 0.3))' }}
    >
      <defs>
        <linearGradient id="trilobiteGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#d4a574" />
          <stop offset="50%" stopColor="#b8956a" />
          <stop offset="100%" stopColor="#8b6914" />
        </linearGradient>
        <linearGradient id="axialGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#e8c9a0" />
          <stop offset="100%" stopColor="#c4a060" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="1" result="coloredBlur"/>
          <feMerge>
            <feMergeNode in="coloredBlur"/>
            <feMergeNode in="SourceGraphic"/>
          </feMerge>
        </filter>
      </defs>
      
      <path 
        d={interpolatedPath} 
        fill="url(#trilobiteGradient)" 
        stroke="#6b4423"
        strokeWidth="0.8"
        filter="url(#glow)"
        className="transition-all duration-300"
      />
      
      <path 
        d="M 50,15 L 50,90" 
        stroke="url(#axialGradient)" 
        strokeWidth="4"
        strokeLinecap="round"
        opacity="0.6"
      />
      
      {Array.from({ length: currentParams.thoraxSegments }).map((_, i) => {
        const y = 20 + i * (55 / currentParams.thoraxSegments);
        const width = 18 - Math.abs(i - currentParams.thoraxSegments / 2) * 0.5;
        return (
          <g key={i}>
            <line 
              x1={50 - width} 
              y1={y} 
              x2={50 + width} 
              y2={y} 
              stroke="#8b6914" 
              strokeWidth="0.5"
              opacity="0.5"
            />
            <circle cx={50 - width - 2} cy={y} r="1" fill="#a07830" opacity="0.4" />
            <circle cx={50 + width + 2} cy={y} r="1" fill="#a07830" opacity="0.4" />
          </g>
        );
      })}
      
      <ellipse 
        cx={50 - currentParams.eyeSize - 2} 
        cy={22} 
        rx={currentParams.eyeSize / 2} 
        ry={currentParams.eyeSize / 3}
        fill="#2d3436"
        opacity="0.8"
      />
      <ellipse 
        cx={50 + currentParams.eyeSize + 2} 
        cy={22} 
        rx={currentParams.eyeSize / 2} 
        ry={currentParams.eyeSize / 3}
        fill="#2d3436"
        opacity="0.8"
      />
      
      <ellipse 
        cx={50 - currentParams.eyeSize - 2} 
        cy={21} 
        rx={currentParams.eyeSize / 6} 
        ry={currentParams.eyeSize / 8}
        fill="#fff"
        opacity="0.6"
      />
      <ellipse 
        cx={50 + currentParams.eyeSize - 1} 
        cy={21} 
        rx={currentParams.eyeSize / 6} 
        ry={currentParams.eyeSize / 8}
        fill="#fff"
        opacity="0.6"
      />

      <text 
        x="50" 
        y="115" 
        textAnchor="middle" 
        fill={currentPeriod?.color || '#d4a574'} 
        fontSize="6"
        fontFamily="Cinzel, serif"
        fontWeight="bold"
      >
        {currentTrilobite.speciesCN}
      </text>
    </svg>
  );
};
