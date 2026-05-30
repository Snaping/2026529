import { useSimulationStore } from '@/store/useSimulationStore'
import { Play, Pause, RotateCcw } from 'lucide-react'

export default function ControlPanel() {
  const {
    isPlaying,
    waveAmplitude,
    waveFrequency,
    speedMultiplier,
    togglePlaying,
    setWaveAmplitude,
    setWaveFrequency,
    setSpeedMultiplier,
    reset,
  } = useSimulationStore()

  return (
    <div className="bg-[#0D1F3C]/80 backdrop-blur-sm rounded-xl border border-white/10 p-4 space-y-4">
      <h3 className="text-sm font-semibold text-white/80 tracking-wide uppercase">参数控制</h3>

      <div className="space-y-3">
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs text-white/60">波幅</label>
            <span className="text-xs text-[#00E5A0] font-mono">{waveAmplitude.toFixed(1)}m</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="3.0"
            step="0.1"
            value={waveAmplitude}
            onChange={(e) => setWaveAmplitude(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#00E5A0]"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs text-white/60">频率</label>
            <span className="text-xs text-[#00E5A0] font-mono">{waveFrequency.toFixed(1)}Hz</span>
          </div>
          <input
            type="range"
            min="0.3"
            max="2.0"
            step="0.1"
            value={waveFrequency}
            onChange={(e) => setWaveFrequency(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#1E90FF]"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs text-white/60">速度</label>
            <span className="text-xs text-[#00E5A0] font-mono">{speedMultiplier.toFixed(1)}x</span>
          </div>
          <input
            type="range"
            min="0.5"
            max="3.0"
            step="0.1"
            value={speedMultiplier}
            onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
            className="w-full h-1.5 bg-white/10 rounded-full appearance-none cursor-pointer accent-[#FFD700]"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <button
          onClick={togglePlaying}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-[#00E5A0]/15 hover:bg-[#00E5A0]/25 border border-[#00E5A0]/30 text-[#00E5A0] text-sm transition-all duration-200"
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          {isPlaying ? '暂停' : '播放'}
        </button>
        <button
          onClick={reset}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white/60 text-sm transition-all duration-200"
        >
          <RotateCcw size={14} />
        </button>
      </div>
    </div>
  )
}
