import { Play, Pause, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react'
import { useHilbertStore, COLOR_THEMES, type ColorTheme } from '@/hooks/useHilbertStore'

export default function ControlPanel() {
  const { order, speed, isPlaying, progress, colorTheme, setOrder, setSpeed, setPlaying, reset, setColorTheme } = useHilbertStore()

  return (
    <div className="absolute top-6 left-6 z-10 glass-panel rounded-2xl p-5 w-72 animate-fade-in">
      <h1 className="font-mono-display text-lg font-bold tracking-tight mb-1" style={{ color: '#00ffcc' }}>
        Hilbert Curve
      </h1>
      <p className="text-xs text-white/40 mb-5">空间填充曲线 · 递归分形</p>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-white/50">阶数 Order</span>
          <span className="font-mono-display text-sm font-bold" style={{ color: '#00ffcc' }}>{order}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOrder(Math.max(1, order - 1))}
            disabled={order <= 1}
            className="glow-btn flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 text-white/60 hover:text-white transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={14} />
          </button>
          <div className="flex-1">
            <input
              type="range"
              min={1}
              max={8}
              value={order}
              onChange={(e) => setOrder(Number(e.target.value))}
              className="w-full"
            />
          </div>
          <button
            onClick={() => setOrder(Math.min(8, order + 1))}
            disabled={order >= 8}
            className="glow-btn flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 text-white/60 hover:text-white transition-colors disabled:opacity-20 disabled:cursor-not-allowed"
          >
            <ChevronRight size={14} />
          </button>
        </div>
        <div className="flex justify-between mt-1">
          <span className="text-[10px] text-white/25">1</span>
          <span className="text-[10px] text-white/25">网格 {Math.pow(2, order)}×{Math.pow(2, order)}</span>
          <span className="text-[10px] text-white/25">8</span>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-white/50">速度 Speed</span>
          <span className="font-mono-display text-sm font-bold text-white/70">{speed}×</span>
        </div>
        <input
          type="range"
          min={1}
          max={20}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="w-full"
        />
      </div>

      <div className="mb-5">
        <span className="text-xs text-white/50 block mb-2">配色 Theme</span>
        <div className="flex gap-2">
          {(Object.entries(COLOR_THEMES) as [ColorTheme, typeof COLOR_THEMES[ColorTheme]][]).map(([key, val]) => (
            <button
              key={key}
              onClick={() => setColorTheme(key)}
              className={`flex-1 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
                colorTheme === key
                  ? 'ring-1 ring-white/20 bg-white/10 text-white'
                  : 'bg-white/5 text-white/40 hover:text-white/70 hover:bg-white/8'
              }`}
            >
              {val.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setPlaying(!isPlaying)}
          className="glow-btn flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all"
          style={{
            background: isPlaying ? 'rgba(255, 0, 255, 0.15)' : 'rgba(0, 255, 204, 0.15)',
            color: isPlaying ? '#ff66ff' : '#00ffcc',
            border: isPlaying ? '1px solid rgba(255, 0, 255, 0.2)' : '1px solid rgba(0, 255, 204, 0.2)',
          }}
        >
          {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          {isPlaying ? '暂停' : progress >= 1 ? '重播' : '播放'}
        </button>
        <button
          onClick={reset}
          className="glow-btn flex items-center justify-center w-11 h-11 rounded-xl bg-white/5 text-white/50 hover:text-white transition-colors"
        >
          <RotateCcw size={16} />
        </button>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[10px] text-white/30">进度</span>
          <span className="font-mono-display text-[10px] text-white/50">{Math.round(progress * 100)}%</span>
        </div>
        <div className="w-full h-1 rounded-full bg-white/5 overflow-hidden">
          <div
            className="h-full rounded-full progress-bar transition-all duration-100"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
      </div>
    </div>
  )
}
