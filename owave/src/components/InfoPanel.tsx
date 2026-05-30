import { Activity, Waves, Timer, Gauge, Zap } from 'lucide-react';
import { useSimulationStore } from '../store/simulationStore';

export function InfoPanel() {
  const {
    simulationTime,
    maxWaveHeight,
    totalEnergy,
    earthquakeProgress,
    isEarthquakeActive,
    isPaused,
  } = useSimulationStore();

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const formatEnergy = (energy: number): string => {
    if (energy >= 1e15) return `${(energy / 1e15).toFixed(2)} PJ`;
    if (energy >= 1e12) return `${(energy / 1e12).toFixed(2)} TJ`;
    if (energy >= 1e9) return `${(energy / 1e9).toFixed(2)} GJ`;
    if (energy >= 1e6) return `${(energy / 1e6).toFixed(2)} MJ`;
    if (energy >= 1e3) return `${(energy / 1e3).toFixed(2)} kJ`;
    return `${energy.toFixed(2)} J`;
  };

  return (
    <div className="absolute left-4 top-4 w-72 bg-slate-900/80 backdrop-blur-md rounded-xl p-4 text-white shadow-2xl border border-slate-700/50">
      <h2 className="text-lg font-bold mb-4 text-cyan-400 flex items-center gap-2">
        <Activity size={20} />
        实时监测数据
      </h2>

      <div className="space-y-4">
        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-1">
            <Timer size={14} />
            模拟时间
          </div>
          <div className="text-2xl font-mono font-bold text-cyan-300">
            {formatTime(simulationTime)}
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
            <Waves size={14} />
            最大波高
          </div>
          <div className="flex items-end gap-2">
            <span className="text-3xl font-mono font-bold text-white">
              {maxWaveHeight.toFixed(2)}
            </span>
            <span className="text-slate-400 mb-1">米</span>
          </div>
          <div className="mt-2 h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
              style={{ width: `${Math.min((maxWaveHeight / 20) * 100, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
            <Gauge size={14} />
            波动能量
          </div>
          <div className="text-xl font-mono font-bold text-yellow-400">
            {formatEnergy(totalEnergy)}
          </div>
        </div>

        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="flex items-center gap-2 text-slate-400 text-sm mb-2">
            <Zap size={14} />
            地震活动
          </div>
          {isEarthquakeActive ? (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                <span className="text-red-400 font-medium">进行中</span>
              </div>
              <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-100"
                  style={{ width: `${earthquakeProgress * 100}%` }}
                />
              </div>
              <div className="text-xs text-slate-400 mt-1 text-right">
                {Math.round(earthquakeProgress * 100)}%
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-slate-500 rounded-full" />
              <span className="text-slate-400">待机中</span>
            </div>
          )}
        </div>

        <div className="bg-slate-800/50 rounded-lg p-3">
          <div className="text-slate-400 text-sm mb-2">模拟状态</div>
          <div className="flex items-center gap-2">
            <span
              className={`w-3 h-3 rounded-full ${
                isPaused ? 'bg-yellow-500' : 'bg-green-500 animate-pulse'
              }`}
            />
            <span className="font-medium">
              {isPaused ? '已暂停' : '运行中'}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-700">
        <div className="text-xs text-slate-500 space-y-1">
          <p>💡 操作提示：</p>
          <p>• 拖拽旋转视角，滚轮缩放</p>
          <p>• 点击"触发海底地震"产生海啸</p>
          <p>• 调节参数后点击地震按钮生效</p>
        </div>
      </div>
    </div>
  );
}
