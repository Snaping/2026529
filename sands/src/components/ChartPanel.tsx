import React, { useState } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { StatsHistory } from '../engine/types';
import { Activity, Leaf, Mountain, CloudRain, TreePine } from 'lucide-react';

interface ChartPanelProps {
  history: StatsHistory;
}

type ChartType = 'vegetation' | 'erosion' | 'area' | 'all';

const chartOptions: { id: ChartType; label: string; icon: React.ReactNode }[] = [
  { id: 'vegetation', label: '植被', icon: <Leaf size={14} /> },
  { id: 'erosion', label: '侵蚀', icon: <Mountain size={14} /> },
  { id: 'area', label: '面积', icon: <CloudRain size={14} /> },
  { id: 'all', label: '综合', icon: <Activity size={14} /> },
];

export const ChartPanel: React.FC<ChartPanelProps> = ({ history }) => {
  const [chartType, setChartType] = useState<ChartType>('all');

  const chartData = history.map((s) => ({
    name: `G${s.generation}`,
    generation: s.generation,
    植被覆盖率: s.vegetationRate,
    土壤侵蚀度: s.erosionRate,
    沙漠面积: s.desertArea,
    绿化面积: s.greenArea,
    水体面积: s.waterArea,
  }));

  const renderChart = () => {
    switch (chartType) {
      case 'vegetation':
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7d8c3" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8B6914' }} />
            <YAxis tick={{ fontSize: 10, fill: '#8B6914' }} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 251, 235, 0.95)',
                border: '1px solid #D7CCC8',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Line
              type="monotone"
              dataKey="植被覆盖率"
              stroke="#388E3C"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#388E3C' }}
            />
          </LineChart>
        );

      case 'erosion':
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7d8c3" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8B6914' }} />
            <YAxis tick={{ fontSize: 10, fill: '#8B6914' }} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 251, 235, 0.95)',
                border: '1px solid #D7CCC8',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Line
              type="monotone"
              dataKey="土壤侵蚀度"
              stroke="#E65100"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#E65100' }}
            />
          </LineChart>
        );

      case 'area':
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7d8c3" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8B6914' }} />
            <YAxis tick={{ fontSize: 10, fill: '#8B6914' }} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 251, 235, 0.95)',
                border: '1px solid #D7CCC8',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Line
              type="monotone"
              dataKey="沙漠面积"
              stroke="#F57C00"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: '#F57C00' }}
            />
            <Line
              type="monotone"
              dataKey="绿化面积"
              stroke="#4CAF50"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: '#4CAF50' }}
            />
            <Line
              type="monotone"
              dataKey="水体面积"
              stroke="#0288D1"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: '#0288D1' }}
            />
          </LineChart>
        );

      case 'all':
      default:
        return (
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7d8c3" />
            <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#8B6914' }} />
            <YAxis tick={{ fontSize: 10, fill: '#8B6914' }} domain={[0, 100]} />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 251, 235, 0.95)',
                border: '1px solid #D7CCC8',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Line
              type="monotone"
              dataKey="植被覆盖率"
              stroke="#388E3C"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: '#388E3C' }}
            />
            <Line
              type="monotone"
              dataKey="土壤侵蚀度"
              stroke="#E65100"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: '#E65100' }}
            />
            <Line
              type="monotone"
              dataKey="沙漠面积"
              stroke="#F57C00"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 5"
              activeDot={{ r: 5, fill: '#F57C00' }}
            />
            <Line
              type="monotone"
              dataKey="绿化面积"
              stroke="#4CAF50"
              strokeWidth={2}
              dot={false}
              strokeDasharray="5 5"
              activeDot={{ r: 5, fill: '#4CAF50' }}
            />
          </LineChart>
        );
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-amber-200">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-amber-900 font-bold text-sm flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
          趋势分析
        </h3>
        <div className="flex gap-1">
          {chartOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => setChartType(option.id)}
              className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-all ${
                chartType === option.id
                  ? 'bg-emerald-100 text-emerald-700 shadow-sm'
                  : 'text-amber-700 hover:bg-amber-50'
              }`}
            >
              {option.icon}
              {option.label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="h-48">
        {history.length > 1 ? (
          <ResponsiveContainer width="100%" height="100%">
            {renderChart()}
          </ResponsiveContainer>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-amber-500 text-sm">
            <div className="text-center">
              <TreePine size={32} className="mx-auto mb-2 opacity-30" />
              <p>开始模拟后将显示趋势图表</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
