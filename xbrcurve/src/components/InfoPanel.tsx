import { useHilbertStore } from '@/hooks/useHilbertStore'

export default function InfoPanel() {
  const { order, progress } = useHilbertStore()
  const gridSize = Math.pow(2, order)
  const totalPoints = gridSize * gridSize
  const totalSegments = totalPoints - 1
  const drawnSegments = Math.round(progress * totalSegments)
  const lineLen = totalSegments * (1 / gridSize)

  return (
    <div className="absolute bottom-6 right-6 z-10 glass-panel rounded-2xl p-4 w-64 animate-fade-in">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="text-[10px] text-white/30 mb-0.5">阶数</div>
          <div className="font-mono-display text-lg font-bold" style={{ color: '#00ffcc' }}>{order}</div>
        </div>
        <div>
          <div className="text-[10px] text-white/30 mb-0.5">网格</div>
          <div className="font-mono-display text-lg font-bold text-white/70">{gridSize}²</div>
        </div>
        <div>
          <div className="text-[10px] text-white/30 mb-0.5">总点数</div>
          <div className="font-mono-display text-sm font-bold text-white/60">{totalPoints.toLocaleString()}</div>
        </div>
        <div>
          <div className="text-[10px] text-white/30 mb-0.5">已绘制</div>
          <div className="font-mono-display text-sm font-bold text-white/60">{drawnSegments.toLocaleString()}</div>
        </div>
      </div>
      <div className="mt-3 pt-3 border-t border-white/5">
        <div className="text-[10px] text-white/25">
          曲线长度 ≈ <span className="font-mono-display text-white/40">{lineLen.toFixed(1)}</span> 单位
        </div>
        <div className="text-[10px] text-white/25 mt-1">
          H({order}) → 4<sup>{order}</sup> = <span className="font-mono-display text-white/40">{totalPoints}</span> 个点
        </div>
      </div>
    </div>
  )
}
