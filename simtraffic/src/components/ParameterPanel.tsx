import { Settings, Car, Gauge, Zap, Users, Lightbulb, Brain } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

export function ParameterPanel() {
  const { config, setConfig } = useSimulationStore();

  return (
    <div className="bg-gray-800/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Settings size={20} className="text-blue-400" />
        参数设置
      </h3>

      <div className="space-y-4">
        <div>
          <label className="flex items-center gap-2 text-sm text-gray-300 mb-1">
            <Car size={14} className="text-orange-400" />
            车辆密度: {(config.vehicleDensity * 100).toFixed(0)}%
          </label>
          <input
            type="range"
            min="0.1"
            max="0.8"
            step="0.05"
            value={config.vehicleDensity}
            onChange={(e) => setConfig({ vehicleDensity: Number(e.target.value) })}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm text-gray-300 mb-1">
            <Gauge size={14} className="text-green-400" />
            最大速度: {config.maxSpeed} 格/步
          </label>
          <input
            type="range"
            min="1"
            max="10"
            value={config.maxSpeed}
            onChange={(e) => setConfig({ maxSpeed: Number(e.target.value) })}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm text-gray-300 mb-1">
            <Zap size={14} className="text-yellow-400" />
            随机减速概率: {(config.slowdownProbability * 100).toFixed(0)}%
          </label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={config.slowdownProbability}
            onChange={(e) => setConfig({ slowdownProbability: Number(e.target.value) })}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
          />
        </div>

        <div>
          <label className="flex items-center gap-2 text-sm text-gray-300 mb-1">
            <Users size={14} className="text-purple-400" />
            行人数量: {config.pedestrianCount}
          </label>
          <input
            type="range"
            min="0"
            max="50"
            value={config.pedestrianCount}
            onChange={(e) => setConfig({ pedestrianCount: Number(e.target.value) })}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
        </div>

        <div className="flex items-center justify-between py-2">
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <Lightbulb size={14} className="text-red-400" />
            启用红绿灯
          </label>
          <button
            onClick={() => setConfig({ enableTrafficLight: !config.enableTrafficLight })}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              config.enableTrafficLight ? 'bg-green-500' : 'bg-gray-600'
            }`}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                config.enableTrafficLight ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between py-2">
          <label className="flex items-center gap-2 text-sm text-gray-300">
            <Brain size={14} className="text-cyan-400" />
            智能调度
          </label>
          <button
            onClick={() => setConfig({ enableSmartControl: !config.enableSmartControl })}
            className={`relative w-12 h-6 rounded-full transition-colors ${
              config.enableSmartControl ? 'bg-cyan-500' : 'bg-gray-600'
            }`}
          >
            <span
              className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                config.enableSmartControl ? 'translate-x-7' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      </div>
    </div>
  );
}
