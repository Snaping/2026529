import { Play, Pause, RotateCcw, Waves, Timer, MoveVertical, MoveHorizontal } from 'lucide-react'
import useOWCStore from '@/store/owcStore'

interface SliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  unit: string
  icon: React.ReactNode
  onChange: (v: number) => void
}

function Slider({ label, value, min, max, step, unit, icon, onChange }: SliderProps) {
  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1.5">
          <span className="text-cyan-400/70">{icon}</span>
          <span className="text-xs text-slate-300">{label}</span>
        </div>
        <span className="text-xs font-mono text-cyan-300">
          {value.toFixed(step < 1 ? 1 : 0)} {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer
          bg-slate-700/60
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-3.5
          [&::-webkit-slider-thumb]:h-3.5
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-cyan-400
          [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(34,211,238,0.5)]
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:border-2
          [&::-webkit-slider-thumb]:border-cyan-300"
      />
    </div>
  )
}

export default function ControlPanel() {
  const {
    waveHeight,
    waveFrequency,
    chamberWidth,
    chamberHeight,
    isPlaying,
    setWaveHeight,
    setWaveFrequency,
    setChamberWidth,
    setChamberHeight,
    togglePlay,
    reset,
  } = useOWCStore()

  return (
    <div className="rounded-xl border border-slate-700/50 bg-slate-900/70 backdrop-blur-sm p-4">
      <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
        <Waves size={14} className="text-cyan-400" />
        参数控制
      </h3>

      <Slider
        label="波高"
        value={waveHeight}
        min={0.5}
        max={3.0}
        step={0.1}
        unit="m"
        icon={<MoveVertical size={12} />}
        onChange={setWaveHeight}
      />

      <Slider
        label="波频"
        value={waveFrequency}
        min={0.1}
        max={1.0}
        step={0.05}
        unit="Hz"
        icon={<Timer size={12} />}
        onChange={setWaveFrequency}
      />

      <Slider
        label="气室宽度"
        value={chamberWidth}
        min={80}
        max={180}
        step={5}
        unit="px"
        icon={<MoveHorizontal size={12} />}
        onChange={setChamberWidth}
      />

      <Slider
        label="气室高度"
        value={chamberHeight}
        min={140}
        max={260}
        step={5}
        unit="px"
        icon={<MoveVertical size={12} />}
        onChange={setChamberHeight}
      />

      <div className="flex gap-2 mt-4">
        <button
          onClick={togglePlay}
          className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg
            bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-xs font-medium
            hover:bg-cyan-500/30 transition-colors"
        >
          {isPlaying ? <Pause size={12} /> : <Play size={12} />}
          {isPlaying ? '暂停' : '播放'}
        </button>
        <button
          onClick={reset}
          className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg
            bg-slate-700/40 border border-slate-600/30 text-slate-400 text-xs font-medium
            hover:bg-slate-700/60 hover:text-slate-300 transition-colors"
        >
          <RotateCcw size={12} />
          重置
        </button>
      </div>
    </div>
  )
}
