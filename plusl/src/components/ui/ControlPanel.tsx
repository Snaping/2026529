import { Play, Pause, RotateCcw, Maximize, ChevronDown, ChevronUp, Gauge } from 'lucide-react';
import { useState } from 'react';
import { cn } from '../../lib/utils';
import type { ControlPanelProps } from '../../types/components';
import Button from './Button';
import Slider from './Slider';

export default function ControlPanel({
  isPlaying,
  currentTime,
  duration,
  playbackSpeed,
  onPlayPause,
  onSpeedChange,
  onSeek,
  onReset,
  onFullscreen,
  children,
  className = ''
}: ControlPanelProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  const progress = (currentTime / duration) * 100;

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={cn('glass-card overflow-hidden', className)}>
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-space-700/30 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-3">
          <Gauge className="w-5 h-5 text-star-cyan" />
          <span className="font-display font-semibold text-star-white">控制面板</span>
        </div>
        <button className="text-star-white/60 hover:text-star-cyan transition-colors">
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      <div
        className={cn(
          'overflow-hidden transition-all duration-300',
          isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="p-4 pt-0 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm text-star-white/60">
              <span>时间进度</span>
              <span className="font-mono">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            
            <div className="relative">
              <div
                className="h-2 rounded-full bg-space-700 cursor-pointer"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = e.clientX - rect.left;
                  const percentage = x / rect.width;
                  onSeek(percentage * duration);
                }}
              >
                <div
                  className="absolute h-full rounded-full bg-gradient-to-r from-star-cyan/60 to-star-cyan transition-all"
                  style={{ width: `${progress}%` }}
                />
                <div
                  className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-star-cyan shadow-glow -ml-2 transition-all"
                  style={{ left: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <Button
              variant="secondary"
              size="sm"
              icon={<RotateCcw className="w-4 h-4" />}
              onClick={onReset}
            >
              重置
            </Button>
            
            <Button
              variant="primary"
              size="lg"
              icon={isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              onClick={onPlayPause}
              className="min-w-[120px]"
            >
              {isPlaying ? '暂停' : '播放'}
            </Button>
            
            {onFullscreen && (
              <Button
                variant="secondary"
                size="sm"
                icon={<Maximize className="w-4 h-4" />}
                onClick={onFullscreen}
              >
                全屏
              </Button>
            )}
          </div>

          <Slider
            value={playbackSpeed}
            min={0.25}
            max={4}
            step={0.25}
            label="播放速度"
            unit="x"
            onChange={onSpeedChange}
          />

          {children && (
            <div className="pt-4 border-t border-space-600/50 space-y-4">
              {children}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
