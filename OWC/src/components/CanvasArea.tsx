import { useRef } from 'react'
import { useSimulation } from '@/hooks/useSimulation'

export default function CanvasArea() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useSimulation(canvasRef)

  return (
    <div className="relative w-full h-full min-h-[400px]">
      <canvas
        ref={canvasRef}
        className="w-full h-full block rounded-xl"
        style={{ background: '#0A1628' }}
      />
      <div className="absolute top-4 left-4 flex items-center gap-2 pointer-events-none">
        <div className="px-3 py-1.5 rounded-lg bg-black/40 backdrop-blur-sm border border-white/10">
          <span className="text-xs text-white/60 font-mono tracking-wider">OWC 波浪能转换器</span>
        </div>
      </div>
    </div>
  )
}
