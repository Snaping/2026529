import React from 'react';
import { Play, Pause, RotateCcw, Eye, Target, Maximize2 } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';

export const ControlPanel: React.FC = () => {
  const {
    isPlaying,
    speed,
    showTrails,
    showLabels,
    showOrbits,
    togglePlaying,
    setSpeed,
    toggleTrails,
    toggleLabels,
    toggleOrbits,
    resetView,
    resetSimulation,
  } = useSimulationStore();

  return (
    <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10">
      <div className="bg-black/60 backdrop-blur-md rounded-2xl px-6 py-4 border border-white/10 shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlaying}
              className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white transition-all duration-200 shadow-lg hover:shadow-blue-500/30 hover:scale-105"
              title={isPlaying ? '暂停' : '播放'}
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>

            <button
              onClick={resetSimulation}
              className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 hover:scale-105"
              title="重置模拟"
            >
              <RotateCcw size={20} />
            </button>

            <button
              onClick={resetView}
              className="p-3 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-200 hover:scale-105"
              title="重置视角"
            >
              <Maximize2 size={20} />
            </button>
          </div>

          <div className="h-8 w-px bg-white/20" />

          <div className="flex items-center gap-3">
            <span className="text-white/80 text-sm font-medium whitespace-nowrap">速度</span>
            <input
              type="range"
              min="0.1"
              max="5"
              step="0.1"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-24 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
            />
            <span className="text-white font-mono text-sm w-12 text-center">
              {speed.toFixed(1)}x
            </span>
          </div>

          <div className="h-8 w-px bg-white/20" />

          <div className="flex items-center gap-2">
            <button
              onClick={toggleTrails}
              className={`p-2.5 rounded-lg transition-all duration-200 ${
                showTrails
                  ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/50'
                  : 'bg-white/10 text-white/50 hover:bg-white/20'
              }`}
              title={showTrails ? '隐藏轨迹' : '显示轨迹'}
            >
              <Target size={18} />
            </button>

            <button
              onClick={toggleLabels}
              className={`p-2.5 rounded-lg transition-all duration-200 ${
                showLabels
                  ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/50'
                  : 'bg-white/10 text-white/50 hover:bg-white/20'
              }`}
              title={showLabels ? '隐藏标签' : '显示标签'}
            >
              <Eye size={18} />
            </button>

            <button
              onClick={toggleOrbits}
              className={`p-2.5 rounded-lg transition-all duration-200 ${
                showOrbits
                  ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/50'
                  : 'bg-white/10 text-white/50 hover:bg-white/20'
              }`}
              title={showOrbits ? '隐藏轨道' : '显示轨道'}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
