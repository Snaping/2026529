import { Play, Pause, RotateCcw, FastForward, Gauge } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { cn } from '@/lib/utils';

export default function TimeControl() {
  const { time, isPlaying, speed, setTime, togglePlay, setSpeed, reset } = useSimulationStore();

  const maxTime = 100;
  const displayTime = Math.min(time, maxTime);

  const formatTime = (t: number) => {
    const months = Math.floor((t / maxTime) * 24);
    const years = Math.floor(months / 12);
    const month = months % 12;
    if (years > 0) {
      return `第 ${years + 1} 年 ${month + 1} 月`;
    }
    return `第 ${month + 1} 月`;
  };

  const getPhaseDescription = () => {
    const progress = time / maxTime;
    if (progress < 0.1) return '发展初期';
    if (progress < 0.3) return '快速发展';
    if (progress < 0.6) return '成熟阶段';
    if (progress < 0.85) return '维持阶段';
    return '衰减阶段';
  };

  const getPhaseColor = () => {
    const progress = time / maxTime;
    if (progress < 0.1) return 'text-blue-400';
    if (progress < 0.3) return 'text-yellow-400';
    if (progress < 0.6) return 'text-orange-400';
    if (progress < 0.85) return 'text-red-400';
    return 'text-green-400';
  };

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-slate-700/50">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-semibold text-white mb-1">时间控制</h3>
          <p className="text-sm text-slate-400">拖动滑块或播放动画观察海温变化</p>
        </div>
        <div className="text-right">
          <div className={cn('text-lg font-bold', getPhaseColor())}>{formatTime(displayTime)}</div>
          <div className={cn('text-sm', getPhaseColor())}>{getPhaseDescription()}</div>
        </div>
      </div>

      <div className="relative mb-4">
        <input
          type="range"
          min="0"
          max={maxTime}
          step="0.1"
          value={displayTime}
          onChange={(e) => setTime(parseFloat(e.target.value))}
          className="w-full h-3 bg-slate-700 rounded-full appearance-none cursor-pointer
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-6
            [&::-webkit-slider-thumb]:h-6
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-gradient-to-br
            [&::-webkit-slider-thumb]:from-blue-400
            [&::-webkit-slider-thumb]:to-cyan-400
            [&::-webkit-slider-thumb]:shadow-lg
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:hover:scale-110
            [&::-moz-range-thumb]:w-6
            [&::-moz-range-thumb]:h-6
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-gradient-to-br
            [&::-moz-range-thumb]:from-blue-400
            [&::-moz-range-thumb]:to-cyan-400
            [&::-moz-range-thumb]:border-none
            [&::-moz-range-thumb]:shadow-lg"
          style={{
            background: `linear-gradient(to right, #3b82f6 0%, #06b6d4 ${(displayTime / maxTime) * 100}%, #334155 ${(displayTime / maxTime) * 100}%, #334155 100%)`,
          }}
        />
        <div className="flex justify-between text-xs text-slate-500 mt-2">
          <span>开始</span>
          <span>发展期</span>
          <span>成熟期</span>
          <span>结束</span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <button
          onClick={togglePlay}
          className={cn(
            'flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all duration-300',
            isPlaying
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white shadow-lg shadow-orange-500/30'
              : 'bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white shadow-lg shadow-blue-500/30',
          )}
        >
          {isPlaying ? (
            <>
              <Pause size={20} />
              暂停
            </>
          ) : (
            <>
              <Play size={20} />
              播放
            </>
          )}
        </button>

        <button
          onClick={reset}
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-700 hover:bg-slate-600 text-white transition-all duration-300"
        >
          <RotateCcw size={18} />
          重置
        </button>

        <div className="flex-1" />

        <div className="flex items-center gap-3">
          <Gauge size={18} className="text-slate-400" />
          <span className="text-sm text-slate-400">速度:</span>
          <div className="flex gap-2">
            {[0.5, 1, 2, 4].map((s) => (
              <button
                key={s}
                onClick={() => setSpeed(s)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200',
                  speed === s
                    ? 'bg-cyan-500 text-white shadow-md'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600',
                )}
              >
                {s}x
              </button>
            ))}
          </div>
          <FastForward size={18} className="text-slate-400" />
        </div>
      </div>
    </div>
  );
}
