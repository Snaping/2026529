import React, { useMemo } from 'react';
import { PollutantData, POLLUTANT_LABELS, POLLUTANT_MAX, getAQILevel } from '../types';

interface StarRadarChartProps {
  data: PollutantData;
  aqi: number;
  size?: number;
}

const StarRadarChart: React.FC<StarRadarChartProps> = ({ data, aqi, size = 300 }) => {
  const center = size / 2;
  const radius = size * 0.35;
  
  const levelInfo = getAQILevel(aqi);
  
  const pollutantKeys: (keyof PollutantData)[] = ['pm25', 'pm10', 'o3', 'no2', 'so2', 'co'];
  const numAxes = pollutantKeys.length;
  
  const points = useMemo(() => {
    return pollutantKeys.map((key, index) => {
      const angle = (index * 2 * Math.PI) / numAxes - Math.PI / 2;
      const value = Math.min(data[key] / POLLUTANT_MAX[key], 1);
      const x = center + radius * value * Math.cos(angle);
      const y = center + radius * value * Math.sin(angle);
      return { x, y, key, value, angle };
    });
  }, [data, center, radius, numAxes]);

  const gridLines = useMemo(() => {
    const lines = [];
    const levels = [0.25, 0.5, 0.75, 1];
    
    levels.forEach((level, levelIndex) => {
      const points = pollutantKeys.map((key, index) => {
        const angle = (index * 2 * Math.PI) / numAxes - Math.PI / 2;
        const x = center + radius * level * Math.cos(angle);
        const y = center + radius * level * Math.sin(angle);
        return `${x},${y}`;
      }).join(' ');
      
      lines.push(
        <polygon
          key={`grid-${levelIndex}`}
          points={points}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="1"
        />
      );
    });
    
    pollutantKeys.forEach((key, index) => {
      const angle = (index * 2 * Math.PI) / numAxes - Math.PI / 2;
      const x = center + radius * Math.cos(angle);
      const y = center + radius * Math.sin(angle);
      
      lines.push(
        <line
          key={`axis-${index}`}
          x1={center}
          y1={center}
          x2={x}
          y2={y}
          stroke="rgba(255,255,255,0.15)"
          strokeWidth="1"
        />
      );
    });
    
    return lines;
  }, [center, radius, numAxes]);

  const labels = useMemo(() => {
    const labelRadius = radius * 1.2;
    
    return pollutantKeys.map((key, index) => {
      const angle = (index * 2 * Math.PI) / numAxes - Math.PI / 2;
      const x = center + labelRadius * Math.cos(angle);
      const y = center + labelRadius * Math.sin(angle);
      
      const isTop = index === 0;
      const isBottom = index === 3;
      const isLeft = index > 3;
      
      let textAnchor: 'start' | 'middle' | 'end' = 'middle';
      if (isLeft && !isTop && !isBottom) textAnchor = 'end';
      if (!isLeft && !isTop && !isBottom) textAnchor = 'start';
      
      let dy = '0.35em';
      if (isTop) dy = '-0.5em';
      if (isBottom) dy = '1.2em';
      
      return (
        <g key={`label-${index}`}>
          <text
            x={x}
            y={y}
            fill="rgba(255,255,255,0.9)"
            fontSize="14"
            fontWeight="600"
            textAnchor={textAnchor}
            dominantBaseline="middle"
            dy={dy}
          >
            {POLLUTANT_LABELS[key]}
          </text>
          <text
            x={x}
            y={y}
            fill="rgba(255,255,255,0.6)"
            fontSize="11"
            textAnchor={textAnchor}
            dominantBaseline="middle"
            dy={isTop ? '1.2em' : isBottom ? '-0.5em' : '1.5em'}
          >
            {data[key].toFixed(key === 'co' ? 1 : 0)}
          </text>
        </g>
      );
    });
  }, [data, center, radius, numAxes]);

  const pathD = points.map((p, i) => 
    `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`
  ).join(' ') + ' Z';

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <div 
        className="absolute inset-0 rounded-full opacity-20 blur-3xl"
        style={{ backgroundColor: levelInfo.color }}
      />
      
      <svg width={size} height={size} className="relative z-10">
        <defs>
          <radialGradient id="radarGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={levelInfo.color} stopOpacity="0.8" />
            <stop offset="100%" stopColor={levelInfo.color} stopOpacity="0.2" />
          </radialGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
            <feMerge>
              <feMergeNode in="coloredBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
        </defs>
        
        {gridLines}
        
        <path
          d={pathD}
          fill="url(#radarGradient)"
          stroke={levelInfo.color}
          strokeWidth="2"
          filter="url(#glow)"
          style={{
            animation: 'radarFill 1.5s ease-out forwards',
            transformOrigin: 'center center'
          }}
        />
        
        {points.map((point, index) => (
          <circle
            key={`point-${index}`}
            cx={point.x}
            cy={point.y}
            r="6"
            fill={levelInfo.color}
            stroke="white"
            strokeWidth="2"
            style={{
              animation: `pointPop 0.5s ease-out ${0.5 + index * 0.1}s both`
            }}
          />
        ))}
        
        {labels}
        
        <text
          x={center}
          y={center - 10}
          fill="white"
          fontSize="36"
          fontWeight="bold"
          textAnchor="middle"
          style={{ animation: 'fadeInUp 0.8s ease-out 0.3s both' }}
        >
          {aqi}
        </text>
        <text
          x={center}
          y={center + 15}
          fill={levelInfo.color}
          fontSize="14"
          fontWeight="600"
          textAnchor="middle"
          style={{ animation: 'fadeInUp 0.8s ease-out 0.5s both' }}
        >
          AQI
        </text>
      </svg>
      
      <style>{`
        @keyframes radarFill {
          from {
            opacity: 0;
            transform: scale(0.8);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes pointPop {
          from {
            r: 0;
            opacity: 0;
          }
          to {
            r: 6;
            opacity: 1;
          }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default StarRadarChart;
