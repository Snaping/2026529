import React from 'react';
import { Play, Pause, RotateCcw, Gauge, GitCompare } from 'lucide-react';
import { useStore } from '@/store/useStore';

export const PlayerControls: React.FC = () => {
  const { isPlaying, togglePlay, setSpeed, speed, setYear, showComparison, toggleComparison } = useStore();

  const handleReset = () => {
    setYear(541);
  };

  return (
    <div className="flex items-center gap-4 p-4 bg-slate-800/80 backdrop-blur-sm rounded-xl border border-slate-700/50">
      <button
        onClick={togglePlay}
        className="p-3 rounded-full bg-amber-500 hover:bg-amber-400 transition-all duration-300 hover:scale-110 active:scale-95"
      >
        {isPlaying ? (
          <Pause className="w-5 h-5 text-slate-900" />
        ) : (
          <Play className="w-5 h-5 text-slate-900" />
        )}
      </button>

      <button
        onClick={handleReset}
        className="p-3 rounded-full bg-slate-700 hover:bg-slate-600 transition-all duration-300 hover:scale-110 active:scale-95"
      >
        <RotateCcw className="w-5 h-5 text-slate-200" />
      </button>

      <div className="flex items-center gap-2 px-3 py-2 bg-slate-700/50 rounded-lg">
        <Gauge className="w-4 h-4 text-amber-400" />
        <input
          type="range"
          min="1"
          max="20"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-24 accent-amber-400"
        />
        <span className="text-sm text-amber-400 font-mono w-8">
          {speed}x
        </span>
      </div>

      <button
        onClick={toggleComparison}
        className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-300 ${
          showComparison 
            ? 'bg-amber-500 text-slate-900' 
            : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
        }`}
      >
        <GitCompare className="w-4 h-4" />
        <span className="text-sm font-medium">对比模式</span>
      </button>
    </div>
  );
};
