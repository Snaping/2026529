import { Play, Pause, RotateCcw, SkipBack, SkipForward } from 'lucide-react';

interface PlaybackControlsProps {
  isPlaying: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onStepBackward?: () => void;
  onStepForward?: () => void;
  disabled?: boolean;
}

export default function PlaybackControls({
  isPlaying,
  onPlay,
  onPause,
  onReset,
  onStepBackward,
  onStepForward,
  disabled = false,
}: PlaybackControlsProps) {
  return (
    <div className="flex items-center justify-center gap-3 py-4">
      <button
        onClick={onStepBackward}
        disabled={disabled || isPlaying}
        className="p-3 rounded-xl bg-slate-700/50 hover:bg-slate-600/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95"
        title="后退一帧"
      >
        <SkipBack className="w-5 h-5 text-slate-300" />
      </button>

      <button
        onClick={isPlaying ? onPause : onPlay}
        disabled={disabled}
        className={`p-4 rounded-2xl transition-all duration-300 hover:scale-110 active:scale-95 shadow-lg ${
          disabled
            ? 'bg-slate-600/50 cursor-not-allowed opacity-50'
            : isPlaying
            ? 'bg-orange-500 hover:bg-orange-600 shadow-orange-500/30'
            : 'bg-cyan-500 hover:bg-cyan-600 shadow-cyan-500/30'
        }`}
        title={isPlaying ? '暂停' : '播放'}
      >
        {isPlaying ? (
          <Pause className="w-6 h-6 text-white" />
        ) : (
          <Play className="w-6 h-6 text-white ml-1" />
        )}
      </button>

      <button
        onClick={onStepForward}
        disabled={disabled || isPlaying}
        className="p-3 rounded-xl bg-slate-700/50 hover:bg-slate-600/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-105 active:scale-95"
        title="前进一帧"
      >
        <SkipForward className="w-5 h-5 text-slate-300" />
      </button>

      <div className="w-px h-8 bg-slate-600 mx-2" />

      <button
        onClick={onReset}
        className="p-3 rounded-xl bg-slate-700/50 hover:bg-slate-600/50 transition-all duration-200 hover:scale-105 active:scale-95"
        title="重置"
      >
        <RotateCcw className="w-5 h-5 text-slate-300" />
      </button>
    </div>
  );
}
