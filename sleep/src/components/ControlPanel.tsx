import { Play, Pause, RotateCcw, Gauge } from 'lucide-react';
import { useSleepStore } from '../store/useSleepStore';

const ControlPanel = () => {
  const { isPlaying, speed, togglePlay, setSpeed, reset } = useSleepStore();

  const speedOptions = [0.5, 1, 2, 4];

  return (
    <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
      <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
        <Gauge className="w-5 h-5 text-cyan-400" />
        控制面板
      </h3>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
        <div className="flex items-center gap-4">
          <button
            onClick={togglePlay}
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
              isPlaying
                ? 'bg-gradient-to-br from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 shadow-amber-500/30'
                : 'bg-gradient-to-br from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 shadow-cyan-500/30'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-7 h-7 text-white" />
            ) : (
              <Play className="w-7 h-7 text-white ml-1" />
            )}
          </button>

          <button
            onClick={reset}
            className="w-12 h-12 rounded-full bg-slate-700 hover:bg-slate-600 flex items-center justify-center transition-all duration-300 border border-slate-600"
          >
            <RotateCcw className="w-5 h-5 text-white" />
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-400 text-sm whitespace-nowrap">播放速度:</span>
          <div className="flex gap-2">
            {speedOptions.map((option) => (
              <button
                key={option}
                onClick={() => setSpeed(option)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                  speed === option
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
                }`}
              >
                {option}x
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-2 text-slate-400 text-sm">
        <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-slate-600'}`} />
        <span>{isPlaying ? '正在播放睡眠周期动画' : '已暂停 - 点击播放按钮开始'}</span>
      </div>
    </div>
  );
};

export default ControlPanel;
