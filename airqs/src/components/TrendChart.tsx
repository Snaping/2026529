import React, { useState, useMemo, memo } from 'react';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import { useAQIStore } from '../store/useAQIStore';
import { getAQILevel, AQILevelInfo } from '../types';

type TrendType = 'aqi' | 'pm25' | 'pm10';

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{ value: number }>;
  label?: string;
  trendType: TrendType;
}

const CustomTooltip = memo<CustomTooltipProps>(({ active, payload, label, trendType }) => {
  if (active && payload && payload.length) {
    const value = payload[0].value;
    const levelInfo: AQILevelInfo | null = trendType === 'aqi' ? getAQILevel(value) : null;
    
    return (
      <div 
        className="bg-slate-800 border border-white/10 rounded-xl p-3 shadow-xl pointer-events-none"
        style={{ 
          transform: 'translateZ(0)',
          willChange: 'transform'
        }}
      >
        <p className="text-white/60 text-xs mb-1">{label}</p>
        <p className="text-white text-lg font-bold">
          {value}
          {levelInfo && (
            <span className="ml-2 text-sm font-medium" style={{ color: levelInfo.color }}>
              {levelInfo.label}
            </span>
          )}
        </p>
      </div>
    );
  }
  return null;
});

CustomTooltip.displayName = 'CustomTooltip';

const getLineColor = (trendType: TrendType): string => {
  switch (trendType) {
    case 'aqi': return '#10b981';
    case 'pm25': return '#f59e0b';
    case 'pm10': return '#3b82f6';
    default: return '#10b981';
  }
};

const TrendChart: React.FC = () => {
  const { trendData } = useAQIStore();
  const [trendType, setTrendType] = useState<TrendType>('aqi');
  
  if (!trendData || trendData.length === 0) return null;
  
  const lineColor = getLineColor(trendType);
  const gradientId = `gradient-${trendType}`;
  
  const trendOptions = [
    { key: 'aqi' as TrendType, label: 'AQI' },
    { key: 'pm25' as TrendType, label: 'PM2.5' },
    { key: 'pm10' as TrendType, label: 'PM10' },
  ];
  
  const tooltipContent = useMemo(() => {
    return (props: any) => <CustomTooltip {...props} trendType={trendType} />;
  }, [trendType]);
  
  const activeDot = useMemo(() => ({
    r: 5,
    fill: lineColor,
    stroke: 'white',
    strokeWidth: 2
  }), [lineColor]);
  
  return (
    <div 
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10"
      style={{ animation: 'cardSlideIn 0.8s ease-out 0.4s both' }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h3 className="text-lg font-semibold text-white">24小时趋势</h3>
        <div className="flex gap-2">
          {trendOptions.map((option) => (
            <button
              key={option.key}
              onClick={() => setTrendType(option.key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300
                ${trendType === option.key 
                  ? 'bg-white/20 text-white' 
                  : 'bg-white/5 text-white/60 hover:bg-white/10'}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart 
            data={trendData} 
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={lineColor} stopOpacity={0.3} />
                <stop offset="95%" stopColor={lineColor} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
            <XAxis 
              dataKey="time" 
              stroke="rgba(255,255,255,0.4)" 
              tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
              interval={3}
            />
            <YAxis 
              stroke="rgba(255,255,255,0.4)" 
              tick={{ fill: 'rgba(255,255,255,0.6)', fontSize: 11 }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip 
              content={tooltipContent}
              isAnimationActive={false}
              cursor={{ stroke: 'rgba(255,255,255,0.2)', strokeWidth: 1 }}
            />
            <Area
              type="monotone"
              dataKey={trendType}
              stroke={lineColor}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={activeDot}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      
      <style>{`
        @keyframes cardSlideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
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

export default TrendChart;
