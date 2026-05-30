import React, { useMemo } from 'react';
import type { TimeOfDay } from '../../types/photosynthesis';

interface SceneProps {
  timeOfDay: TimeOfDay;
  width: number;
  height: number;
  children?: React.ReactNode;
}

export const Scene: React.FC<SceneProps> = ({ timeOfDay, width, height, children }) => {
  const bounds = useMemo(() => {
    const centerX = width / 2;
    const centerY = height / 2;
    return {
      leafCenter: { x: centerX, y: centerY },
      chloroplastCenter: { x: centerX, y: centerY + 20 },
      thylakoidCenter: { x: centerX - 60, y: centerY + 10 },
      stromaCenter: { x: centerX + 60, y: centerY + 30 },
      width,
      height,
    };
  }, [width, height]);

  const gradientId = `sky-gradient-${timeOfDay}`;
  const leafGradientId = `leaf-gradient-${timeOfDay}`;

  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          {timeOfDay === 'day' ? (
            <>
              <stop offset="0%" stopColor="#87ceeb" />
              <stop offset="50%" stopColor="#b0e0e6" />
              <stop offset="100%" stopColor="#e0f7fa" />
            </>
          ) : (
            <>
              <stop offset="0%" stopColor="#0f172a" />
              <stop offset="50%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#334155" />
            </>
          )}
        </linearGradient>

        <linearGradient id={leafGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={timeOfDay === 'day' ? '#4ade80' : '#166534'} />
          <stop offset="50%" stopColor={timeOfDay === 'day' ? '#22c55e' : '#14532d'} />
          <stop offset="100%" stopColor={timeOfDay === 'day' ? '#16a34a' : '#052e16'} />
        </linearGradient>

        <linearGradient id="chloroplast-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#65a30d" />
          <stop offset="100%" stopColor="#3f6212" />
        </linearGradient>

        <linearGradient id="thylakoid-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#166534" />
        </linearGradient>

        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feComposite in="SourceGraphic" in2="blur" operator="over" />
        </filter>

        <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.2" />
        </filter>
      </defs>

      <rect x="0" y="0" width={width} height={height} fill={`url(#${gradientId})`} />

      {timeOfDay === 'night' && (
        <g className="stars">
          {Array.from({ length: 50 }).map((_, i) => (
            <circle
              key={i}
              cx={Math.random() * width}
              cy={Math.random() * height * 0.6}
              r={Math.random() * 1.5 + 0.5}
              fill="#ffffff"
              opacity={Math.random() * 0.5 + 0.3}
              className="animate-twinkle"
              style={{
                animationDelay: `${Math.random() * 3}s`,
                animationDuration: `${2 + Math.random() * 2}s`,
              }}
            />
          ))}
        </g>
      )}

      <g>
        {timeOfDay === 'day' ? (
          <>
            <circle cx={width * 0.85} cy={80} r={40} fill="#fef08a" filter="url(#glow)" />
            <circle cx={width * 0.85} cy={80} r={30} fill="#fde047" />
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * Math.PI) / 6;
              return (
                <line
                  key={i}
                  x1={width * 0.85 + Math.cos(angle) * 45}
                  y1={80 + Math.sin(angle) * 45}
                  x2={width * 0.85 + Math.cos(angle) * 60}
                  y2={80 + Math.sin(angle) * 60}
                  stroke="#fde047"
                  strokeWidth="3"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              );
            })}
          </>
        ) : (
          <>
            <circle cx={width * 0.85} cy={80} r={35} fill="#f1f5f9" filter="url(#glow)" />
            <circle cx={width * 0.85 + 10} cy={70} r={30} fill="#0f172a" />
          </>
        )}
      </g>

      <g filter="url(#soft-shadow)">
        <path
          d={`M ${bounds.leafCenter.x} ${bounds.leafCenter.y - 140}
              Q ${bounds.leafCenter.x + 120} ${bounds.leafCenter.y - 100}
                ${bounds.leafCenter.x + 160} ${bounds.leafCenter.y}
              Q ${bounds.leafCenter.x + 120} ${bounds.leafCenter.y + 100}
                ${bounds.leafCenter.x} ${bounds.leafCenter.y + 140}
              Q ${bounds.leafCenter.x - 120} ${bounds.leafCenter.y + 100}
                ${bounds.leafCenter.x - 160} ${bounds.leafCenter.y}
              Q ${bounds.leafCenter.x - 120} ${bounds.leafCenter.y - 100}
                ${bounds.leafCenter.x} ${bounds.leafCenter.y - 140}`}
          fill={`url(#${leafGradientId})`}
          stroke={timeOfDay === 'day' ? '#15803d' : '#14532d'}
          strokeWidth="3"
        />

        <path
          d={`M ${bounds.leafCenter.x} ${bounds.leafCenter.y - 120}
              L ${bounds.leafCenter.x} ${bounds.leafCenter.y + 120}`}
          stroke={timeOfDay === 'day' ? '#166534' : '#052e16'}
          strokeWidth="4"
          fill="none"
        />

        {[-1, 1].map((side, i) => (
          <g key={i}>
            {[0.7, 0.5, 0.3, 0.1].map((t, j) => {
              const yOffset = (bounds.leafCenter.y - 100) + t * 200;
              const length = 80 * (1 - t * 0.5);
              return (
                <path
                  key={j}
                  d={`M ${bounds.leafCenter.x} ${yOffset}
                      Q ${bounds.leafCenter.x + side * length * 0.5} ${yOffset - 10}
                        ${bounds.leafCenter.x + side * length} ${yOffset + 5}`}
                  stroke={timeOfDay === 'day' ? '#166534' : '#052e16'}
                  strokeWidth="2"
                  fill="none"
                />
              );
            })}
          </g>
        ))}
      </g>

      <g transform={`translate(${bounds.chloroplastCenter.x}, ${bounds.chloroplastCenter.y})`}>
        <ellipse
          cx="0"
          cy="0"
          rx="130"
          ry="90"
          fill="url(#chloroplast-gradient)"
          stroke="#365314"
          strokeWidth="3"
          filter="url(#soft-shadow)"
        />

        {[-40, -10, 20, 50].map((y, i) => (
          <g key={i} transform={`translate(${y < 30 ? -40 : 20}, ${y})`}>
            <ellipse
              cx="0"
              cy="0"
              rx="50"
              ry="12"
              fill="url(#thylakoid-gradient)"
              stroke="#14532d"
              strokeWidth="2"
            />
            <ellipse
              cx="0"
              cy="5"
              rx="45"
              ry="10"
              fill="#166534"
              opacity="0.5"
            />
          </g>
        ))}

        <circle
          cx={bounds.thylakoidCenter.x - bounds.chloroplastCenter.x}
          cy={bounds.thylakoidCenter.y - bounds.chloroplastCenter.y}
          r="35"
          fill="none"
          stroke="#fde047"
          strokeWidth="2"
          strokeDasharray="5,5"
          opacity={timeOfDay === 'day' ? 0.6 : 0.2}
          className="animate-pulse"
        />

        <circle
          cx={bounds.stromaCenter.x - bounds.chloroplastCenter.x}
          cy={bounds.stromaCenter.y - bounds.chloroplastCenter.y}
          r="40"
          fill="none"
          stroke="#a78bfa"
          strokeWidth="2"
          strokeDasharray="5,5"
          opacity="0.5"
          className="animate-pulse"
        />
      </g>

      <text
        x={bounds.thylakoidCenter.x}
        y={bounds.thylakoidCenter.y - 45}
        textAnchor="middle"
        className="text-sm font-bold fill-yellow-600"
        style={{ fontSize: '12px' }}
      >
        光反应 (类囊体)
      </text>
      <text
        x={bounds.stromaCenter.x}
        y={bounds.stromaCenter.y - 50}
        textAnchor="middle"
        className="text-sm font-bold fill-purple-600"
        style={{ fontSize: '12px' }}
      >
        暗反应 (基质)
      </text>

      <path
        d={`M ${bounds.leafCenter.x} ${bounds.leafCenter.y + 140}
            Q ${bounds.leafCenter.x - 10} ${bounds.leafCenter.y + 180}
              ${bounds.leafCenter.x} ${height - 20}`}
        stroke={timeOfDay === 'day' ? '#15803d' : '#14532d'}
        strokeWidth="8"
        fill="none"
      />

      {children}
    </svg>
  );
};
