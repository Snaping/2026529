import React from 'react';
import { Play, Pause, RotateCcw, Gauge, Star, Info } from 'lucide-react';
import { AnimationPhase } from '../types';

interface ControlPanelProps {
  isPlaying: boolean;
  speed: number;
  currentPhase: AnimationPhase;
  phaseProgress: number;
  onTogglePlay: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  onInfoClick: () => void;
}

const phaseNames: Record<AnimationPhase, string> = {
  collapse: '核心塌缩',
  bounce: '反弹激波',
  ejecta: '物质抛射',
  remnant: '星云扩散',
};

const phaseDescriptions: Record<AnimationPhase, string> = {
  collapse: '恒星核心耗尽燃料，引力主导下开始塌缩',
  bounce: '核心达到中子密度后反弹，产生激波',
  ejecta: '激波突破表面，大量物质向外抛射',
  remnant: '抛射物扩散形成超新星遗迹',
};

export const ControlPanel: React.FC<ControlPanelProps> = ({
  isPlaying,
  speed,
  currentPhase,
  phaseProgress,
  onTogglePlay,
  onReset,
  onSpeedChange,
  onInfoClick,
}) => {
  return (
    <div className="absolute right-4 top-4 w-80 glass-panel rounded-2xl p-5 text-white z-10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-orbitron text-xl font-bold text-cyan-400 glow-text">
          控制面板
        </h2>
        <button
          onClick={onInfoClick}
          className="p-2 rounded-lg hover:bg-white/10 transition-colors"
        >
          <Info size={20} className="text-gray-400" />
        </button>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">当前阶段</span>
          <span className="text-sm font-semibold text-yellow-400">
            {phaseNames[currentPhase]}
          </span>
        </div>
        <div className="h-2 bg-gray-700/50 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-yellow-400 to-orange-500 transition-all duration-100"
            style={{ width: `${phaseProgress * 100}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-gray-500">
          {phaseDescriptions[currentPhase]}
        </p>
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={onTogglePlay}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-semibold transition-all ${
            isPlaying
              ? 'bg-orange-500/20 text-orange-400 hover:bg-orange-500/30'
              : 'bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30'
          }`}
        >
          {isPlaying ? <Pause size={18} /> : <Play size={18} />}
          {isPlaying ? '暂停' : '播放'}
        </button>
        <button
          onClick={onReset}
          className="p-3 rounded-xl bg-gray-700/50 hover:bg-gray-600/50 transition-colors"
        >
          <RotateCcw size={18} className="text-gray-300" />
        </button>
      </div>

      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
          <Gauge size={16} className="text-gray-400" />
          <span className="text-sm text-gray-400">动画速度</span>
          <span className="ml-auto text-sm font-semibold text-cyan-400">
            {speed.toFixed(1)}x
          </span>
        </div>
        <input
          type="range"
          min="0.2"
          max="3"
          step="0.1"
          value={speed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>慢</span>
          <span>快</span>
        </div>
      </div>

      <div className="pt-4 border-t border-white/10">
        <div className="flex items-center gap-2 mb-3">
          <Star size={16} className="text-yellow-400" />
          <span className="text-sm text-gray-400">操作提示</span>
        </div>
        <ul className="text-xs text-gray-500 space-y-1">
          <li>• 鼠标拖拽旋转视角</li>
          <li>• 滚轮缩放</li>
          <li>• 右键平移</li>
        </ul>
      </div>
    </div>
  );
};
