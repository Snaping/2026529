import React from 'react';
import { usePhotosynthesisStore } from '../../store/usePhotosynthesisStore';
import { usePhotosynthesis } from '../../hooks/usePhotosynthesis';
import {
  Play,
  Pause,
  Sun,
  Moon,
  FastForward,
  RotateCcw,
  Tag,
  Zap,
  Lightbulb,
  CircleDot,
} from 'lucide-react';

export const ControlPanel: React.FC = () => {
  const { animation, togglePlay, setSpeed, toggleDayNight, setStage, resetAnimation, showLabels, toggleLabels } =
    usePhotosynthesisStore();
  const { resetData, toggleAutoDayNight, isAutoDayNight } = usePhotosynthesis();

  const handleReset = () => {
    resetAnimation();
    resetData();
  };

  return (
    <div className="bg-white/90 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/50">
      <h3 className="text-lg font-bold text-gray-800 mb-4">控制面板</h3>

      <div className="flex flex-wrap gap-3 mb-4">
        <button
          onClick={togglePlay}
          className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium text-white shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95 ${
            animation.isPlaying
              ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 shadow-amber-500/30'
              : 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 shadow-green-500/30'
          }`}
        >
          {animation.isPlaying ? (
            <>
              <Pause className="w-5 h-5" />
              暂停
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              播放
            </>
          )}
        </button>

        <button
          onClick={handleReset}
          className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-all duration-200 transform hover:scale-105 active:scale-95"
        >
          <RotateCcw className="w-5 h-5" />
          重置
        </button>

        <button
          onClick={toggleLabels}
          className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 transform hover:scale-105 active:scale-95 ${
            showLabels
              ? 'bg-blue-100 text-blue-700'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Tag className="w-5 h-5" />
          {showLabels ? '隐藏标签' : '显示标签'}
        </button>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">昼夜切换</span>
          <span className="text-xs text-gray-500">
            {animation.timeOfDay === 'day' ? '☀️ 白天' : '🌙 夜晚'}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setStage('both')}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
              animation.timeOfDay === 'day'
                ? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            onClickCapture={toggleDayNight}
          >
            <Sun className="w-4 h-4" />
            白天
          </button>
          <button
            onClick={toggleDayNight}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
              animation.timeOfDay === 'night'
                ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            <Moon className="w-4 h-4" />
            夜晚
          </button>
          <button
            onClick={toggleAutoDayNight}
            className={`flex items-center justify-center gap-1 px-3 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
              isAutoDayNight
                ? 'bg-gradient-to-r from-pink-400 to-rose-500 text-white shadow-md'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title="自动昼夜循环"
          >
            <CircleDot className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            <FastForward className="w-4 h-4 inline mr-1" />
            播放速度
          </span>
          <span className="text-sm font-bold text-blue-600">{animation.speed.toFixed(1)}x</span>
        </div>
        <input
          type="range"
          min="0.2"
          max="3"
          step="0.1"
          value={animation.speed}
          onChange={(e) => setSpeed(parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-xs text-gray-400 mt-1">
          <span>0.2x</span>
          <span>正常</span>
          <span>3x</span>
        </div>
      </div>

      <div className="mb-2">
        <span className="text-sm font-medium text-gray-700">反应阶段</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <button
          onClick={() => setStage('light')}
          className={`flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
            animation.currentStage === 'light'
              ? 'bg-gradient-to-br from-yellow-100 to-amber-100 text-yellow-700 border-2 border-yellow-400 shadow-md'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border-2 border-transparent'
          }`}
        >
          <Lightbulb className="w-5 h-5" />
          光反应
        </button>
        <button
          onClick={() => setStage('dark')}
          className={`flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
            animation.currentStage === 'dark'
              ? 'bg-gradient-to-br from-indigo-100 to-purple-100 text-indigo-700 border-2 border-indigo-400 shadow-md'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border-2 border-transparent'
          }`}
        >
          <Moon className="w-5 h-5" />
          暗反应
        </button>
        <button
          onClick={() => setStage('both')}
          className={`flex flex-col items-center justify-center gap-1 px-2 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
            animation.currentStage === 'both'
              ? 'bg-gradient-to-br from-green-100 to-emerald-100 text-green-700 border-2 border-green-400 shadow-md'
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border-2 border-transparent'
          }`}
        >
          <Zap className="w-5 h-5" />
          全部
        </button>
      </div>

      <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl">
        <div className="text-xs text-gray-600">
          <span className="font-bold text-blue-700">当前状态：</span>
          {animation.isPlaying ? '动画运行中' : '动画已暂停'}
          {animation.timeOfDay === 'day' ? ' · 白天模式' : ' · 夜晚模式'}
          {animation.currentStage === 'light'
            ? ' · 仅光反应'
            : animation.currentStage === 'dark'
            ? ' · 仅暗反应'
            : ' · 完整过程'}
        </div>
      </div>
    </div>
  );
};
