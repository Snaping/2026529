import { useState, useMemo } from 'react';
import { TrendingUp, BarChart3, Activity } from 'lucide-react';
import type { MotionDataPoint } from '../../kinematics/types';
import type { ChartDataset } from '../../analysis/motionData';
import { createAngleDatasets, createVelocityDatasets, createAccelerationDatasets, downsampleDataForChart } from '../../analysis/motionData';
import { radToDeg, formatNumber } from '../../utils/math';

interface DataChartProps {
  motionData: MotionDataPoint[];
  currentTheta2: number;
}

type ChartType = 'angle' | 'velocity' | 'acceleration';

const chartTypes: Array<{
  type: ChartType;
  label: string;
  icon: React.ReactNode;
}> = [
  { type: 'angle', label: '角度', icon: <TrendingUp className="w-4 h-4" /> },
  { type: 'velocity', label: '角速度', icon: <BarChart3 className="w-4 h-4" /> },
  { type: 'acceleration', label: '角加速度', icon: <Activity className="w-4 h-4" /> },
];

export default function DataChart({ motionData, currentTheta2 }: DataChartProps) {
  const [chartType, setChartType] = useState<ChartType>('angle');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const displayData = useMemo(() => downsampleDataForChart(motionData, 200), [motionData]);

  const datasets = useMemo(() => {
    if (displayData.length === 0) return [];
    
    switch (chartType) {
      case 'angle':
        return createAngleDatasets(displayData);
      case 'velocity':
        return createVelocityDatasets(displayData);
      case 'acceleration':
        return createAccelerationDatasets(displayData);
      default:
        return [];
    }
  }, [displayData, chartType]);

  const chartData = useMemo(() => {
    if (datasets.length === 0) return null;

    const allValues = datasets.flatMap(d => d.data);
    const minY = Math.min(...allValues);
    const maxY = Math.max(...allValues);
    const rangeY = maxY - minY || 1;
    const paddingY = rangeY * 0.1;

    const chartWidth = 320;
    const chartHeight = 180;
    const paddingLeft = 45;
    const paddingRight = 10;
    const paddingTop = 10;
    const paddingBottom = 25;
    const plotWidth = chartWidth - paddingLeft - paddingRight;
    const plotHeight = chartHeight - paddingTop - paddingBottom;

    const xScale = (i: number) => paddingLeft + (i / (displayData.length - 1)) * plotWidth;
    const yScale = (value: number) =>
      paddingTop + (1 - (value - (minY - paddingY)) / (rangeY + 2 * paddingY)) * plotHeight;

    const currentIndex = Math.round((currentTheta2 / (2 * Math.PI)) * (displayData.length - 1)) % displayData.length;

    return {
      chartWidth,
      chartHeight,
      paddingLeft,
      paddingRight,
      paddingTop,
      paddingBottom,
      plotWidth,
      plotHeight,
      xScale,
      yScale,
      minY: minY - paddingY,
      maxY: maxY + paddingY,
      currentIndex,
    };
  }, [datasets, displayData, currentTheta2]);

  if (motionData.length === 0 || !chartData) {
    return (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          运动曲线
        </h3>
        <div className="h-64 rounded-lg border border-slate-600/30 bg-slate-700/10 animate-pulse" />
      </div>
    );
  }

  const {
    chartWidth,
    chartHeight,
    paddingLeft,
    paddingTop,
    paddingBottom,
    xScale,
    yScale,
    minY,
    maxY,
    currentIndex,
  } = chartData;

  const formatYLabel = (value: number) => {
    if (chartType === 'angle') {
      return `${formatNumber(value, 0)}°`;
    }
    return formatNumber(value, 1);
  };

  const yTicks = 5;
  const yTickValues = Array.from({ length: yTicks + 1 }, (_, i) =>
    minY + (i / yTicks) * (maxY - minY)
  );

  const xTicks = 4;
  const xTickValues = Array.from({ length: xTicks + 1 }, (_, i) =>
    (i / xTicks) * 360
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
          运动曲线
        </h3>
        <div className="flex gap-1">
          {chartTypes.map(({ type, label, icon }) => (
            <button
              key={type}
              onClick={() => setChartType(type)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                chartType === type
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : 'text-slate-400 hover:text-slate-300 hover:bg-slate-700/50'
              }`}
            >
              {icon}
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card p-3">
        <svg
          width="100%"
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="w-full"
        >
          <defs>
            {datasets.map((dataset, i) => (
              <linearGradient
                key={i}
                id={`gradient-${i}`}
                x1="0%"
                y1="0%"
                x2="0%"
                y2="100%"
              >
                <stop offset="0%" stopColor={dataset.color} stopOpacity="0.3" />
                <stop offset="100%" stopColor={dataset.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {yTickValues.map((value, i) => (
            <g key={i}>
              <line
                x1={paddingLeft}
                y1={yScale(value)}
                x2={chartWidth - 10}
                y2={yScale(value)}
                stroke="rgba(100, 116, 139, 0.2)"
                strokeDasharray="4 4"
              />
              <text
                x={paddingLeft - 5}
                y={yScale(value) + 4}
                textAnchor="end"
                fill="#64748B"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {formatYLabel(value)}
              </text>
            </g>
          ))}

          {xTickValues.map((value, i) => (
            <text
              key={i}
              x={xScale(Math.round((i / xTicks) * (displayData.length - 1)))}
              y={chartHeight - paddingBottom + 15}
              textAnchor="middle"
              fill="#64748B"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {value}°
            </text>
          ))}

          {datasets.map((dataset, datasetIndex) => {
            const pathData = dataset.data
              .map((value, i) => `${i === 0 ? 'M' : 'L'} ${xScale(i)} ${yScale(value)}`)
              .join(' ');

            const areaPath = `${pathData} L ${xScale(dataset.data.length - 1)} ${chartHeight - paddingBottom} L ${xScale(0)} ${chartHeight - paddingBottom} Z`;

            return (
              <g key={datasetIndex}>
                <path
                  d={areaPath}
                  fill={`url(#gradient-${datasetIndex})`}
                />
                <path
                  d={pathData}
                  fill="none"
                  stroke={dataset.color}
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}

          {hoveredIndex !== null && (
            <>
              <line
                x1={xScale(hoveredIndex)}
                y1={paddingTop}
                x2={xScale(hoveredIndex)}
                y2={chartHeight - paddingBottom}
                stroke="rgba(226, 232, 240, 0.5)"
                strokeDasharray="4 4"
              />
              {datasets.map((dataset, i) => (
                <circle
                  key={i}
                  cx={xScale(hoveredIndex)}
                  cy={yScale(dataset.data[hoveredIndex])}
                  r="4"
                  fill={dataset.color}
                  stroke="#0F172A"
                  strokeWidth="2"
                />
              ))}
            </>
          )}

          <line
            x1={xScale(currentIndex)}
            y1={paddingTop}
            x2={xScale(currentIndex)}
            y2={chartHeight - paddingBottom}
            stroke="#F97316"
            strokeWidth="1.5"
            opacity="0.8"
          />

          <rect
            x={paddingLeft}
            y={paddingTop}
            width={chartWidth - paddingLeft - 10}
            height={chartHeight - paddingTop - paddingBottom}
            fill="transparent"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const ratio = (x - paddingLeft) / (chartWidth - paddingLeft - 10);
              const index = Math.round(ratio * (displayData.length - 1));
              setHoveredIndex(Math.max(0, Math.min(displayData.length - 1, index)));
            }}
            onMouseLeave={() => setHoveredIndex(null)}
            style={{ cursor: 'crosshair' }}
          />
        </svg>

        <div className="flex flex-wrap gap-4 mt-3 justify-center">
          {datasets.map((dataset, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className="w-3 h-3 rounded"
                style={{ backgroundColor: dataset.color }}
              />
              <span className="text-xs text-slate-400">{dataset.label}</span>
            </div>
          ))}
        </div>

        {hoveredIndex !== null && displayData[hoveredIndex] && (
          <div className="mt-3 p-2 rounded bg-slate-700/50 text-xs grid grid-cols-2 gap-2">
            <div className="text-slate-500">曲柄角度:</div>
            <div className="font-mono text-slate-300 text-right">
              {formatNumber(radToDeg(displayData[hoveredIndex].theta2), 1)}°
            </div>
            {datasets.map((dataset, i) => (
              <>
                <div key={`label-${i}`} className="text-slate-500">{dataset.label}:</div>
                <div key={`value-${i}`} className="font-mono text-right" style={{ color: dataset.color }}>
                  {formatNumber(dataset.data[hoveredIndex], 2)} {dataset.unit}
                </div>
              </>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
