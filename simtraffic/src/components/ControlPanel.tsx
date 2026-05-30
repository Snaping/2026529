import { Play, Pause, RotateCcw, SkipForward } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

export function ControlPanel() {
  const { isPlaying, setPlaying, resetSimulation, stepSimulation, config, setConfig } =
    useSimulationStore();

  return (
    <div className="bg-gray-800/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        控制面板
      </h3>

      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={() => setPlaying(!isPlaying)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all transform hover:scale-105 ${
            isPlaying
              ? 'bg-orange-500 hover:bg-orange-600 text-white'
              : 'bg-green-500 hover:bg-green-600 text-white'
          }`}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          {isPlaying ? '暂停' : '播放'}
        </button>

        <button
          onClick={stepSimulation}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-all transform hover:scale-105"
        >
          <SkipForward size={18} />
          单步
        </button>

        <button
          onClick={resetSimulation}
          className="flex items-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-all transform hover:scale-105"
        >
          <RotateCcw size={18} />
          重置
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label className="block text-sm text-gray-300 mb-1">
            动画速度: {config.animationSpeed} fps
          </label>
          <input
            type="range"
            min="1"
            max="30"
            value={config.animationSpeed}
            onChange={(e) => setConfig({ animationSpeed: Number(e.target.value) })}
            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-orange-500"
          />
        </div>
      </div>
    </div>
  );
}
