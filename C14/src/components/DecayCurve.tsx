import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw, Info } from 'lucide-react';
import { generateDecayData, HALF_LIFE_C14, formatNumber } from '@/utils/carbonMath';

interface DecayCurveProps {
  selectedYears: number;
  onYearChange: (years: number) => void;
  remainingRatio: number;
}

const MAX_YEARS = 60000;

export default function DecayCurve({ selectedYears, onYearChange, remainingRatio }: DecayCurveProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<{ years: number; ratio: number } | null>(null);
  const [animationProgress, setAnimationProgress] = useState(0);
  const svgRef = useRef<SVGSVGElement>(null);
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  const data = useMemo(() => generateDecayData(MAX_YEARS, 200), []);

  const width = 800;
  const height = 400;
  const padding = { top: 40, right: 40, bottom: 60, left: 70 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  const xScale = (years: number) => padding.left + (years / MAX_YEARS) * chartWidth;
  const yScale = (ratio: number) => padding.top + (1 - ratio / 100) * chartHeight;

  const pathData = useMemo(() => {
    return data
      .map((d, i) => `${i === 0 ? 'M' : 'L'} ${xScale(d.years)} ${yScale(d.ratio)}`)
      .join(' ');
  }, [data]);

  const areaData = useMemo(() => {
    return `${pathData} L ${xScale(MAX_YEARS)} ${yScale(0)} L ${padding.left} ${yScale(0)} Z`;
  }, [pathData]);

  const currentX = xScale(selectedYears);
  const currentY = yScale(remainingRatio);

  useEffect(() => {
    if (isPlaying) {
      const animate = (time: number) => {
        if (!lastTimeRef.current) lastTimeRef.current = time;
        const delta = time - lastTimeRef.current;
        lastTimeRef.current = time;

        setAnimationProgress((prev) => {
          const next = prev + delta * 0.01;
          if (next >= 100) {
            setIsPlaying(false);
            return 100;
          }
          return next;
        });

        animationRef.current = requestAnimationFrame(animate);
      };

      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      lastTimeRef.current = 0;
    };
  }, [isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      const years = (animationProgress / 100) * MAX_YEARS;
      onYearChange(Math.round(years));
    }
  }, [animationProgress, isPlaying, onYearChange]);

  const handleReset = () => {
    setIsPlaying(false);
    setAnimationProgress(0);
    onYearChange(0);
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const scaleX = width / rect.width;
    const svgX = x * scaleX;
    
    if (svgX >= padding.left && svgX <= padding.left + chartWidth) {
      const years = ((svgX - padding.left) / chartWidth) * MAX_YEARS;
      onYearChange(Math.round(years));
    }
  };

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const scaleX = width / rect.width;
    const scaleY = height / rect.height;
    const svgX = x * scaleX;
    
    if (svgX >= padding.left && svgX <= padding.left + chartWidth) {
      const years = ((svgX - padding.left) / chartWidth) * MAX_YEARS;
      const ratio = Math.pow(0.5, years / HALF_LIFE_C14) * 100;
      setHoveredPoint({ years, ratio });
    } else {
      setHoveredPoint(null);
    }
  };

  const xTicks = [0, 10000, 20000, 30000, 40000, 50000, 60000];
  const yTicks = [0, 20, 40, 60, 80, 100];

  return (
    <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-display font-bold text-gradient mb-1">
            碳14衰变曲线
          </h2>
          <p className="text-gray-400 text-sm">
            碳14的半衰期为 {HALF_LIFE_C14.toLocaleString()} 年
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="glow-button px-4 py-2 rounded-lg text-gray-900 font-semibold flex items-center gap-2"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} />}
            {isPlaying ? '暂停' : '播放'}
          </button>
          <button
            onClick={handleReset}
            className="px-4 py-2 rounded-lg border border-amber-500/50 text-amber-400 hover:bg-amber-500/10 transition-all flex items-center gap-2"
          >
            <RotateCcw size={18} />
            重置
          </button>
        </div>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto cursor-crosshair"
          onClick={handleSvgClick}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredPoint(null)}
        >
          <defs>
            <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fbbf24" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#cd7f32" />
            </linearGradient>
            <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.02" />
            </linearGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {yTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={padding.left}
                y1={yScale(tick)}
                x2={padding.left + chartWidth}
                y2={yScale(tick)}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="4,4"
              />
              <text
                x={padding.left - 15}
                y={yScale(tick) + 4}
                fill="#94a3b8"
                fontSize="12"
                textAnchor="end"
              >
                {tick}%
              </text>
            </g>
          ))}

          {xTicks.map((tick) => (
            <g key={tick}>
              <line
                x1={xScale(tick)}
                y1={padding.top}
                x2={xScale(tick)}
                y2={padding.top + chartHeight}
                stroke="rgba(255,255,255,0.05)"
              />
              <text
                x={xScale(tick)}
                y={padding.top + chartHeight + 25}
                fill="#94a3b8"
                fontSize="12"
                textAnchor="middle"
              >
                {tick.toLocaleString()}
              </text>
            </g>
          ))}

          <path
            d={areaData}
            fill="url(#areaGradient)"
            className="transition-all duration-300"
          />

          <path
            d={pathData}
            fill="none"
            stroke="url(#curveGradient)"
            strokeWidth="3"
            filter="url(#glow)"
            className="curve-path"
          />

          {[1, 2, 3, 4, 5].map((n) => {
            const hlYears = n * HALF_LIFE_C14;
            const hlRatio = Math.pow(0.5, n) * 100;
            if (hlYears > MAX_YEARS) return null;
            return (
              <g key={n}>
                <circle
                  cx={xScale(hlYears)}
                  cy={yScale(hlRatio)}
                  r="6"
                  fill="#84cc16"
                  className="data-point"
                />
                <text
                  x={xScale(hlYears)}
                  y={yScale(hlRatio) - 15}
                  fill="#84cc16"
                  fontSize="11"
                  textAnchor="middle"
                  fontWeight="bold"
                >
                  {n}T½
                </text>
              </g>
            );
          })}

          <line
            x1={currentX}
            y1={padding.top}
            x2={currentX}
            y2={padding.top + chartHeight}
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="6,4"
            opacity="0.7"
          />
          <line
            x1={padding.left}
            y1={currentY}
            x2={padding.left + chartWidth}
            y2={currentY}
            stroke="#fbbf24"
            strokeWidth="2"
            strokeDasharray="6,4"
            opacity="0.7"
          />

          <circle
            cx={currentX}
            cy={currentY}
            r="10"
            fill="#fbbf24"
            filter="url(#glow)"
            className="data-point"
          />
          <circle
            cx={currentX}
            cy={currentY}
            r="5"
            fill="#fff"
          />

          <text
            x={width / 2}
            y={height - 10}
            fill="#94a3b8"
            fontSize="14"
            textAnchor="middle"
          >
            时间（年）
          </text>
          <text
            x={20}
            y={height / 2}
            fill="#94a3b8"
            fontSize="14"
            textAnchor="middle"
            transform={`rotate(-90, 20, ${height / 2})`}
          >
            剩余碳14比例（%）
          </text>
        </svg>

        {hoveredPoint && (
          <div
            className="absolute pointer-events-none glass-card px-4 py-2 text-sm z-10"
            style={{
              left: `${(xScale(hoveredPoint.years) / width) * 100}%`,
              top: `${(yScale(hoveredPoint.ratio) / height) * 100 - 5}%`,
              transform: 'translate(-50%, -100%)',
            }}
          >
            <div className="text-amber-400 font-semibold">
              {Math.round(hoveredPoint.years).toLocaleString()} 年
            </div>
            <div className="text-gray-300">
              剩余: {formatNumber(hoveredPoint.ratio)}%
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center gap-2 text-sm text-gray-400">
        <Info size={16} className="text-amber-400" />
        <span>点击图表任意位置可快速定位到对应年代</span>
      </div>
    </div>
  );
}
