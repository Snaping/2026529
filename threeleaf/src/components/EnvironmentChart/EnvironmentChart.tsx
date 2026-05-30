import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { useStore } from '@/store/useStore';
import { ENVIRONMENT_DATA } from '@/data/environment';

export const EnvironmentChart: React.FC = () => {
  const { currentYear } = useStore();

  const chartData = useMemo(() => {
    return ENVIRONMENT_DATA.map(d => ({
      ...d,
      yearLabel: `${d.year}`,
      isCurrent: Math.abs(d.year - currentYear) < 10
    }));
  }, [currentYear]);

  const currentDataPoint = useMemo(() => {
    return ENVIRONMENT_DATA.reduce((prev, curr) => {
      return Math.abs(curr.year - currentYear) < Math.abs(prev.year - currentYear) ? curr : prev;
    });
  }, [currentYear]);

  return (
    <div className="w-full bg-slate-800/80 backdrop-blur-sm rounded-2xl border border-slate-700/50 p-4">
      <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2" style={{ fontFamily: 'Cinzel, serif' }}>
        <span className="w-3 h-3 rounded-full bg-cyan-400"></span>
        古生代环境变化曲线
      </h3>

      <div className="h-64 mb-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="oxygenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4}/>
                <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="yearLabel" 
              stroke="#64748b" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
            />
            <YAxis 
              stroke="#64748b" 
              fontSize={10}
              tickLine={false}
              axisLine={false}
              domain={[0, 35]}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1e293b', 
                border: '1px solid #334155',
                borderRadius: '8px',
                color: '#fff'
              }}
              formatter={(value: number) => [`${value.toFixed(1)}%`, '氧气含量']}
              labelFormatter={(label) => `${label} 百万年前`}
            />
            <Area 
              type="monotone" 
              dataKey="oxygenLevel" 
              stroke="#22d3ee" 
              strokeWidth={2}
              fill="url(#oxygenGradient)"
            />
            <Line 
              type="monotone" 
              dataKey="oxygenLevel" 
              stroke="#22d3ee" 
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#22d3ee', stroke: '#fff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="bg-slate-700/50 rounded-lg p-3 text-center">
          <p className="text-xs text-slate-400 mb-1">大气含氧量</p>
          <p className="text-xl font-bold text-cyan-400">
            {currentDataPoint.oxygenLevel.toFixed(1)}%
          </p>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-3 text-center">
          <p className="text-xs text-slate-400 mb-1">平均温度</p>
          <p className="text-xl font-bold text-orange-400">
            {currentDataPoint.temperature.toFixed(1)}°C
          </p>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-3 text-center">
          <p className="text-xs text-slate-400 mb-1">海平面</p>
          <p className="text-xl font-bold text-blue-400">
            {currentDataPoint.seaLevel.toFixed(0)}m
          </p>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-3 text-center">
          <p className="text-xs text-slate-400 mb-1">CO₂浓度</p>
          <p className="text-xl font-bold text-emerald-400">
            {currentDataPoint.co2Level.toFixed(0)}ppm
          </p>
        </div>
      </div>
    </div>
  );
};
