import { Play, Pause, RotateCcw, Plus, Minus, Circle, Eye } from 'lucide-react';
import { ControlState } from '../types';
import { COLORS } from '../data/constants';

interface ControlPanelProps {
  controlState: ControlState;
  onPlayToggle: () => void;
  onSpeedChange: (speed: number) => void;
  onViewScaleChange: (scale: number) => void;
  onReset: () => void;
  onToggleOrbits: () => void;
  onToggleTrajectory: () => void;
}

export const ControlPanel = ({
  controlState,
  onPlayToggle,
  onSpeedChange,
  onViewScaleChange,
  onReset,
  onToggleOrbits,
  onToggleTrajectory,
}: ControlPanelProps) => {
  return (
    <div
      className="absolute bottom-6 left-1/2 transform -translate-x-1/2 px-6 py-4 rounded-2xl backdrop-blur-lg"
      style={{
        background: COLORS.card,
        border: `1px solid ${COLORS.cardBorder}`,
        boxShadow: `0 0 30px ${COLORS.cardGlow}`,
      }}
    >
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3">
          <button
            onClick={onPlayToggle}
            className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
            style={{
              background: controlState.isPlaying
                ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                : 'linear-gradient(135deg, #34d399, #059669)',
              boxShadow: controlState.isPlaying
                ? '0 0 20px rgba(245, 158, 11, 0.4)'
                : '0 0 20px rgba(52, 211, 153, 0.4)',
            }}
          >
            {controlState.isPlaying ? (
              <Pause className="w-5 h-5 text-white" />
            ) : (
              <Play className="w-5 h-5 text-white ml-1" />
            )}
          </button>

          <button
            onClick={onReset}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <RotateCcw className="w-4 h-4 text-gray-300" />
          </button>
        </div>

        <div className="h-8 w-px bg-gray-600" />

        <div className="flex flex-col gap-1">
          <span className="text-xs text-gray-400 font-medium">播放速度</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onSpeedChange(Math.max(0.1, controlState.speed - 0.5))}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
            >
              <Minus className="w-4 h-4 text-gray-300" />
            </button>
            <span
              className="w-16 text-center font-mono text-lg"
              style={{ color: COLORS.accentGold }}
            >
              {controlState.speed.toFixed(1)}x
            </span>
            <button
              onClick={() => onSpeedChange(Math.min(5, controlState.speed + 0.5))}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
            >
              <Plus className="w-4 h-4 text-gray-300" />
            </button>
          </div>
        </div>

        <div className="h-8 w-px bg-gray-600" />

        <div className="flex flex-col gap-1">
          <span className="text-xs text-gray-400 font-medium">视角缩放</span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onViewScaleChange(Math.max(0.5, controlState.viewScale - 0.1))}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
            >
              <Minus className="w-4 h-4 text-gray-300" />
            </button>
            <span
              className="w-16 text-center font-mono text-lg"
              style={{ color: COLORS.accentBlue }}
            >
              {(controlState.viewScale * 100).toFixed(0)}%
            </span>
            <button
              onClick={() => onViewScaleChange(Math.min(2, controlState.viewScale + 0.1))}
              className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/10"
            >
              <Plus className="w-4 h-4 text-gray-300" />
            </button>
          </div>
        </div>

        <div className="h-8 w-px bg-gray-600" />

        <div className="flex items-center gap-4">
          <button
            onClick={onToggleOrbits}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
              controlState.showOrbits ? 'bg-white/15' : 'bg-white/5'
            }`}
            style={{
              border: `1px solid ${controlState.showOrbits ? COLORS.accentBlue : 'rgba(255,255,255,0.1)'}`,
            }}
          >
            <Circle
              className="w-4 h-4"
              style={{ color: controlState.showOrbits ? COLORS.accentBlue : '#9ca3af' }}
            />
            <span className="text-xs text-gray-300">轨道</span>
          </button>

          <button
            onClick={onToggleTrajectory}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${
              controlState.showTrajectory ? 'bg-white/15' : 'bg-white/5'
            }`}
            style={{
              border: `1px solid ${controlState.showTrajectory ? COLORS.trajectory : 'rgba(255,255,255,0.1)'}`,
            }}
          >
            <Eye
              className="w-4 h-4"
              style={{ color: controlState.showTrajectory ? COLORS.trajectory : '#9ca3af' }}
            />
            <span className="text-xs text-gray-300">轨迹</span>
          </button>
        </div>
      </div>
    </div>
  );
};
