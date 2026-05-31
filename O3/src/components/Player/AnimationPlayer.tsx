import { useEffect, useCallback } from 'react';
import { Play, Pause, SkipBack, SkipForward, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import { START_YEAR, END_YEAR } from '@/types/ozone';
import Timeline from './Timeline';

const SPEEDS = [0.5, 1, 2, 4];

export default function AnimationPlayer() {
  const currentYear = useAppStore(state => state.currentYear);
  const isPlaying = useAppStore(state => state.isPlaying);
  const playbackSpeed = useAppStore(state => state.playbackSpeed);
  const historicalData = useAppStore(state => state.historicalData);
  const predictionResults = useAppStore(state => state.predictionResults);
  const showPredictionOnMap = useAppStore(state => state.showPredictionOnMap);
  const setCurrentYear = useAppStore(state => state.setCurrentYear);
  const setIsPlaying = useAppStore(state => state.setIsPlaying);
  const setPlaybackSpeed = useAppStore(state => state.setPlaybackSpeed);

  const maxYear = showPredictionOnMap && predictionResults.length > 0
    ? predictionResults[predictionResults.length - 1].year
    : END_YEAR;

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentYear(currentYear >= maxYear ? START_YEAR : currentYear + 1);
    }, 1000 / playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, playbackSpeed, currentYear, maxYear, setCurrentYear]);

  const handlePlayPause = useCallback(() => {
    setIsPlaying(!isPlaying);
  }, [isPlaying, setIsPlaying]);

  const handleSkipBack = useCallback(() => {
    setCurrentYear(Math.max(START_YEAR, currentYear - 1));
  }, [currentYear, setCurrentYear]);

  const handleSkipForward = useCallback(() => {
    setCurrentYear(Math.min(maxYear, currentYear + 1));
  }, [currentYear, maxYear, setCurrentYear]);

  const handleReset = useCallback(() => {
    setCurrentYear(START_YEAR);
    setIsPlaying(false);
  }, [setCurrentYear, setIsPlaying]);

  const currentData = historicalData.find(d => d.year === currentYear);
  const predictionData = predictionResults.find(p => p.year === currentYear);
  const displayData = showPredictionOnMap && currentYear > END_YEAR ? predictionData?.predicted : currentData;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50 shadow-xl"
    >
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <motion.div
            key={currentYear}
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent"
          >
            {currentYear}
          </motion.div>
          {showPredictionOnMap && currentYear > END_YEAR && (
            <span className="px-3 py-1 bg-amber-500/20 text-amber-400 text-sm rounded-full border border-amber-500/30">
              预测
            </span>
          )}
        </div>

        {displayData && (
          <div className="flex gap-6">
            <StatCard
              label="臭氧洞面积"
              value={`${displayData.stats.holeArea} M km²`}
              color="text-orange-400"
            />
            <StatCard
              label="最低浓度"
              value={`${displayData.stats.minConcentration} DU`}
              color="text-red-400"
            />
            <StatCard
              label="平均浓度"
              value={`${displayData.stats.avgConcentration} DU`}
              color="text-cyan-400"
            />
          </div>
        )}
      </div>

      <Timeline maxYear={maxYear} />

      <div className="flex items-center justify-center gap-4 mt-6">
        <button
          onClick={handleReset}
          className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
          title="重置"
        >
          <RotateCcw size={20} />
        </button>

        <button
          onClick={handleSkipBack}
          className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
          title="后退一年"
        >
          <SkipBack size={20} />
        </button>

        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handlePlayPause}
          className="p-4 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-white shadow-lg shadow-cyan-500/25 transition-all"
        >
          {isPlaying ? <Pause size={28} /> : <Play size={28} />}
        </motion.button>

        <button
          onClick={handleSkipForward}
          className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all"
          title="前进一年"
        >
          <SkipForward size={20} />
        </button>

        <div className="flex items-center gap-2 ml-4 px-3 py-2 bg-slate-800 rounded-xl">
          <span className="text-xs text-slate-400 mr-2">速度:</span>
          {SPEEDS.map(speed => (
            <button
              key={speed}
              onClick={() => setPlaybackSpeed(speed)}
              className={`px-2 py-1 text-sm rounded-lg transition-all ${
                playbackSpeed === speed
                  ? 'bg-cyan-500 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700'
              }`}
            >
              {speed}x
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="text-right">
      <div className="text-xs text-slate-500 mb-1">{label}</div>
      <div className={`font-mono font-bold text-lg ${color}`}>{value}</div>
    </div>
  );
}
