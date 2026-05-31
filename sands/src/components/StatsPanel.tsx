import React from 'react';
import { Leaf, Mountain, Droplets, Users, CloudRain, TrendingUp, TrendingDown } from 'lucide-react';
import { SimulationStats, StatsHistory } from '../engine/types';
import { formatPercent } from '../utils/math';

interface StatsPanelProps {
  stats: SimulationStats | null;
  history: StatsHistory;
}

interface StatCardProps {
  label: string;
  value: string;
  icon: React.ReactNode;
  colorClass: string;
  bgClass: string;
  trend?: 'up' | 'down' | 'stable';
}

const StatCard: React.FC<StatCardProps> = ({ label, value, icon, colorClass, bgClass, trend }) => {
  return (
    <div className={`${bgClass} rounded-xl p-3 shadow-md border transition-all hover:shadow-lg`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-amber-700 font-medium">{label}</p>
          <p className={`text-2xl font-bold mt-1 ${colorClass}`}>{value}</p>
        </div>
        <div className={`p-2 rounded-lg ${colorClass.replace('text-', 'bg-').replace('600', '100')}`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className={`mt-2 flex items-center gap-1 text-xs ${
          trend === 'up' ? 'text-green-600' : trend === 'down' ? 'text-red-500' : 'text-gray-500'
        }`}>
          {trend === 'up' ? <TrendingUp size={12} /> : trend === 'down' ? <TrendingDown size={12} /> : null}
          <span>{trend === 'up' ? '好转' : trend === 'down' ? '恶化' : '稳定'}</span>
        </div>
      )}
    </div>
  );
};

export const StatsPanel: React.FC<StatsPanelProps> = ({ stats, history }) => {
  const getTrend = (key: keyof SimulationStats): 'up' | 'down' | 'stable' => {
    if (history.length < 2) return 'stable';
    
    const recent = history.slice(-5);
    if (recent.length < 2) return 'stable';
    
    const first = recent[0][key] as number;
    const last = recent[recent.length - 1][key] as number;
    const diff = last - first;
    
    if (key === 'erosionRate' || key === 'desertArea') {
      if (diff > 0.5) return 'down';
      if (diff < -0.5) return 'up';
    } else {
      if (diff > 0.5) return 'up';
      if (diff < -0.5) return 'down';
    }
    
    return 'stable';
  };

  if (!stats) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-amber-200">
        <div className="animate-pulse space-y-3">
          <div className="h-20 bg-amber-100 rounded-lg"></div>
          <div className="h-20 bg-amber-100 rounded-lg"></div>
          <div className="h-20 bg-amber-100 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-amber-800 to-amber-900 rounded-xl p-4 shadow-xl text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-amber-300 text-xs font-medium">当前世代</p>
            <p className="text-4xl font-bold font-mono">{stats.generation}</p>
          </div>
          <div className="text-right">
            <p className="text-amber-300 text-xs font-medium">模拟时间</p>
            <p className="text-xl font-bold">{stats.generation * 5} 年</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="植被覆盖率"
          value={formatPercent(stats.vegetationRate)}
          icon={<Leaf size={18} className="text-green-600" />}
          colorClass="text-green-600"
          bgClass="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200"
          trend={getTrend('vegetationRate')}
        />
        <StatCard
          label="土壤侵蚀度"
          value={formatPercent(stats.erosionRate)}
          icon={<Mountain size={18} className="text-orange-600" />}
          colorClass="text-orange-600"
          bgClass="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200"
          trend={getTrend('erosionRate')}
        />
        <StatCard
          label="沙漠面积"
          value={formatPercent(stats.desertArea)}
          icon={<CloudRain size={18} className="text-yellow-700" />}
          colorClass="text-yellow-700"
          bgClass="bg-gradient-to-br from-yellow-50 to-amber-50 border-yellow-200"
          trend={getTrend('desertArea')}
        />
        <StatCard
          label="绿化面积"
          value={formatPercent(stats.greenArea)}
          icon={<Droplets size={18} className="text-emerald-600" />}
          colorClass="text-emerald-600"
          bgClass="bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200"
          trend={getTrend('greenArea')}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <StatCard
          label="水体面积"
          value={formatPercent(stats.waterArea)}
          icon={<Droplets size={18} className="text-blue-600" />}
          colorClass="text-blue-600"
          bgClass="bg-gradient-to-br from-blue-50 to-sky-50 border-blue-200"
        />
        <StatCard
          label="人口承载"
          value={stats.population.toLocaleString()}
          icon={<Users size={18} className="text-purple-600" />}
          colorClass="text-purple-600"
          bgClass="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200"
        />
      </div>

      <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-4 shadow-md border border-emerald-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-emerald-700 text-xs font-medium">碳汇量估算</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {stats.carbonSequestration.toLocaleString()} <span className="text-sm font-normal">吨/年</span>
            </p>
          </div>
          <div className="p-3 rounded-full bg-emerald-100">
            <CloudRain size={24} className="text-emerald-600" />
          </div>
        </div>
        <p className="text-xs text-emerald-600 mt-2">
          相当于每年减少 {(stats.carbonSequestration / 1000).toFixed(1)} 千吨 CO₂ 排放
        </p>
      </div>
    </div>
  );
};
