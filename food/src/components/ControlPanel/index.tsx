
import { motion } from 'framer-motion';
import { Play, Pause, RotateCcw, Gauge } from 'lucide-react';

interface ControlPanelProps {
  isPlaying: boolean;
  speed: number;
  onTogglePlay: () => void;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
}

export const ControlPanel = ({
  isPlaying,
  speed,
  onTogglePlay,
  onSpeedChange,
  onReset,
}: ControlPanelProps) => {
  return (
    <motion.div
      className="fixed bottom-8 left-1/2 transform -translate-x-1/2 z-50"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1 }}
    >
      <div className="bg-black/60 backdrop-blur-xl rounded-2xl p-4 border border-white/10 shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onTogglePlay}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isPlaying
                  ? 'bg-gradient-to-br from-orange-500 to-red-600 shadow-lg shadow-orange-500/30'
                  : 'bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/30'
              }`}
            >
              {isPlaying ? (
                <Pause className="w-6 h-6 text-white" fill="white" />
              ) : (
                <Play className="w-6 h-6 text-white ml-1" fill="white" />
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onReset}
              className="w-10 h-10 rounded-full bg-gray-700/50 hover:bg-gray-600/50 flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-5 h-5 text-white" />
            </motion.button>
          </div>

          <div className="h-8 w-px bg-white/20" />

          <div className="flex items-center gap-3">
            <Gauge className="w-5 h-5 text-white/70" />
            <div className="flex flex-col">
              <span className="text-white/70 text-xs">动画速度</span>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.5"
                value={speed}
                onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
                className="w-24 h-2 bg-gray-700 rounded-full appearance-none cursor-pointer
                  [&::-webkit-slider-thumb]:appearance-none
                  [&::-webkit-slider-thumb]:w-4
                  [&::-webkit-slider-thumb]:h-4
                  [&::-webkit-slider-thumb]:rounded-full
                  [&::-webkit-slider-thumb]:bg-gradient-to-br
                  [&::-webkit-slider-thumb]:from-yellow-400
                  [&::-webkit-slider-thumb]:to-orange-500
                  [&::-webkit-slider-thumb]:shadow-lg
                  [&::-webkit-slider-thumb]:cursor-pointer"
              />
            </div>
            <span className="text-yellow-400 font-bold font-mono w-12">{speed}x</span>
          </div>

          <div className="h-8 w-px bg-white/20" />

          <div className="text-white/60 text-sm">
            {isPlaying ? (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                动画播放中
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 bg-gray-500 rounded-full" />
                已暂停
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
