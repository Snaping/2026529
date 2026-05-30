import { Activity, Gauge, Car, AlertTriangle, TrendingUp, Clock } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

export function StatsPanel() {
  const { stats } = useSimulationStore();

  const getSpeedColor = (speed: number) => {
    if (speed >= 4) return 'text-green-400';
    if (speed >= 2) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getCongestionColor = (congestion: number, total: number) => {
    if (total === 0) return 'text-green-400';
    const ratio = congestion / total;
    if (ratio < 0.2) return 'text-green-400';
    if (ratio < 0.5) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getFlowColor = (flow: number) => {
    if (flow >= 0.8) return 'text-green-400';
    if (flow >= 0.5) return 'text-yellow-400';
    return 'text-red-400';
  };

  return (
    <div className="bg-gray-800/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Activity size={20} className="text-emerald-400" />
        实时统计
      </h3>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
            <Gauge size={12} />
            平均速度
          </div>
          <div className={`text-2xl font-bold ${getSpeedColor(stats.averageSpeed)}`}>
            {stats.averageSpeed.toFixed(1)}
          </div>
          <div className="text-xs text-gray-500">格/步</div>
        </div>

        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
            <Car size={12} />
            车辆总数
          </div>
          <div className="text-2xl font-bold text-blue-400">{stats.vehicleCount}</div>
          <div className="text-xs text-gray-500">辆</div>
        </div>

        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
            <AlertTriangle size={12} />
            拥堵长度
          </div>
          <div
            className={`text-2xl font-bold ${getCongestionColor(
              stats.congestionLength,
              stats.vehicleCount
            )}`}
          >
            {stats.congestionLength}
          </div>
          <div className="text-xs text-gray-500">辆</div>
        </div>

        <div className="bg-gray-700/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
            <TrendingUp size={12} />
            通行效率
          </div>
          <div className={`text-2xl font-bold ${getFlowColor(stats.flowRate)}`}>
            {(stats.flowRate * 100).toFixed(0)}%
          </div>
          <div className="text-xs text-gray-500">通过率</div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-gray-700">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <Clock size={14} />
            时间步
          </div>
          <div className="font-mono text-white">{stats.timeStep}</div>
        </div>
      </div>
    </div>
  );
}
