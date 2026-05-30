import { useEffect, useRef, useState } from 'react'
import { Play, Pause, Info, Wind, Gauge } from 'lucide-react'
import { computeStreamlines, computePressureField, naca2412 } from '@/data/birds'

type VizMode = 'streamlines' | 'pressure'

export default function AirflowViz() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [speed, setSpeed] = useState(1)
  const [mode, setMode] = useState<VizMode>('streamlines')
  const [angle, setAngle] = useState(8)
  const animationRef = useRef<number>(0)
  const timeRef = useRef(0)
  const particlesRef = useRef<{ x: number; y: number; lineIdx: number; t: number; speed: number }[]>([])
  const streamlinesRef = useRef<[number, number][][]>([])
  const sizeRef = useRef({ w: 0, h: 0 })

  const initParticles = (lines: [number, number][][]) => {
    const particles: typeof particlesRef.current = []
    lines.forEach((line, idx) => {
      if (line.length < 2) return
      for (let i = 0; i < 3; i++) {
        particles.push({
          x: line[0][0],
          y: line[0][1],
          lineIdx: idx,
          t: Math.random(),
          speed: 0.008 + Math.random() * 0.005,
        })
      }
    })
    particlesRef.current = particles
  }

  const getPointOnLine = (line: [number, number][], t: number): [number, number] | null => {
    if (line.length < 2) return null
    const totalLength = line.length - 1
    const idx = Math.floor(t * totalLength)
    const frac = (t * totalLength) - idx
    if (idx >= line.length - 1) return line[line.length - 1]
    const p1 = line[idx]
    const p2 = line[idx + 1]
    return [
      p1[0] + (p2[0] - p1[0]) * frac,
      p1[1] + (p2[1] - p1[1]) * frac,
    ]
  }

  const drawAirfoil = (ctx: CanvasRenderingContext2D, centerX: number, centerY: number, chord: number, angleDeg: number) => {
    const { upper, lower } = naca2412()
    const alpha = (angleDeg * Math.PI) / 180
    const scale = chord

    ctx.save()
    ctx.translate(centerX, centerY)
    ctx.rotate(alpha)
    ctx.translate(-chord * 0.4, 0)

    const grad = ctx.createLinearGradient(0, -chord * 0.1, 0, chord * 0.1)
    grad.addColorStop(0, '#1E40AF')
    grad.addColorStop(1, '#0F172A')

    ctx.beginPath()
    ctx.moveTo(upper[0][0] * scale, upper[0][1] * scale)
    upper.forEach(p => ctx.lineTo(p[0] * scale, p[1] * scale))
    for (let i = lower.length - 1; i >= 0; i--) {
      ctx.lineTo(lower[i][0] * scale, lower[i][1] * scale)
    }
    ctx.closePath()
    ctx.fillStyle = grad
    ctx.fill()
    ctx.strokeStyle = '#38BDF8'
    ctx.lineWidth = 2
    ctx.stroke()

    ctx.restore()
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      const w = container.clientWidth
      const h = container.clientHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      const ctx = canvas.getContext('2d')
      if (ctx) ctx.scale(dpr, dpr)
      sizeRef.current = { w, h }

      const centerX = w * 0.45
      const centerY = h / 2
      const chord = Math.min(w, h) * 0.35
      streamlinesRef.current = computeStreamlines(centerX, centerY, chord, angle, w, h, 24)
      initParticles(streamlinesRef.current)
    }

    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [angle])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const animate = () => {
      if (!isPlaying) {
        animationRef.current = requestAnimationFrame(animate)
        return
      }

      const { w, h } = sizeRef.current
      if (w === 0 || h === 0) {
        animationRef.current = requestAnimationFrame(animate)
        return
      }

      ctx.fillStyle = '#070E1A'
      ctx.fillRect(0, 0, w, h)

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.03)'
      ctx.lineWidth = 1
      for (let x = 0; x < w; x += 50) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, h)
        ctx.stroke()
      }
      for (let y = 0; y < h; y += 50) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(w, y)
        ctx.stroke()
      }

      const centerX = w * 0.45
      const centerY = h / 2
      const chord = Math.min(w, h) * 0.35

      if (mode === 'streamlines') {
        const lines = streamlinesRef.current

        lines.forEach(line => {
          if (line.length < 2) return
          ctx.beginPath()
          ctx.moveTo(line[0][0], line[0][1])
          line.forEach(p => ctx.lineTo(p[0], p[1]))
          ctx.strokeStyle = 'rgba(147, 197, 253, 0.15)'
          ctx.lineWidth = 1
          ctx.stroke()
        })

        particlesRef.current.forEach(p => {
          p.t += p.speed * speed
          if (p.t >= 1) p.t = 0
          const pos = getPointOnLine(lines[p.lineIdx] || [], p.t)
          if (pos) {
            const grad = ctx.createRadialGradient(pos[0], pos[1], 0, pos[0], pos[1], 8)
            grad.addColorStop(0, 'rgba(125, 211, 252, 0.9)')
            grad.addColorStop(1, 'rgba(56, 189, 248, 0)')
            ctx.fillStyle = grad
            ctx.beginPath()
            ctx.arc(pos[0], pos[1], 8, 0, Math.PI * 2)
            ctx.fill()
            ctx.fillStyle = '#FFFFFF'
            ctx.beginPath()
            ctx.arc(pos[0], pos[1], 2.5, 0, Math.PI * 2)
            ctx.fill()
          }
        })

        const arrowY1 = centerY - chord * 0.3
        const arrowY2 = centerY + chord * 0.3
        const arrowX = centerX + chord * 0.8

        ctx.strokeStyle = '#38BDF8'
        ctx.fillStyle = '#38BDF8'
        ctx.lineWidth = 2
        ctx.font = '12px Noto Sans SC'
        ctx.textAlign = 'center'

        ctx.beginPath()
        ctx.moveTo(arrowX - 30, arrowY1)
        ctx.lineTo(arrowX + 10, arrowY1)
        ctx.lineTo(arrowX, arrowY1 - 5)
        ctx.moveTo(arrowX + 10, arrowY1)
        ctx.lineTo(arrowX, arrowY1 + 5)
        ctx.stroke()
        ctx.fillStyle = '#38BDF8'
        ctx.fillText('高速 低压', arrowX, arrowY1 - 12)

        ctx.strokeStyle = '#F59E0B'
        ctx.fillStyle = '#F59E0B'
        ctx.beginPath()
        ctx.moveTo(arrowX - 15, arrowY2)
        ctx.lineTo(arrowX + 10, arrowY2)
        ctx.lineTo(arrowX, arrowY2 - 5)
        ctx.moveTo(arrowX + 10, arrowY2)
        ctx.lineTo(arrowX, arrowY2 + 5)
        ctx.stroke()
        ctx.fillText('低速 高压', arrowX, arrowY2 + 24)
      } else {
        const pressureData = computePressureField(centerX, centerY, chord, angle, w, h, 10)
        pressureData.forEach(d => {
          let r, g, b
          if (d.cp > 0) {
            const t = Math.min(d.cp / 1.5, 1)
            r = 245
            g = 158 + (1 - t) * 97
            b = 11 * (1 - t)
          } else {
            const t = Math.min(Math.abs(d.cp) / 3, 1)
            r = 14 * (1 - t)
            g = 116 + t * 73
            b = 144 + t * 111
          }
          ctx.fillStyle = `rgba(${r|0}, ${g|0}, ${b|0}, 0.5)`
          ctx.fillRect(d.x - 5, d.y - 5, 10, 10)
        })

        const legendX = w - 50
        const legendY = h / 2 - 80
        const legendH = 160

        for (let i = 0; i < legendH; i++) {
          const t = i / legendH
          let r, g, b
          if (t < 0.5) {
            const nt = 1 - t * 2
            r = 14
            g = 116 + (1 - nt) * 73
            b = 144 + (1 - nt) * 111
          } else {
            const nt = (t - 0.5) * 2
            r = 245
            g = 158 + (1 - nt) * 97
            b = 11
          }
          ctx.fillStyle = `rgb(${r|0}, ${g|0}, ${b|0})`
          ctx.fillRect(legendX, legendY + i, 20, 2)
        }

        ctx.fillStyle = '#94A3B8'
        ctx.font = '11px Noto Sans SC'
        ctx.textAlign = 'left'
        ctx.fillText('低压 -3', legendX + 25, legendY + 8)
        ctx.fillText('高压 +1', legendX + 25, legendY + legendH)
        ctx.fillText('Cp', legendX - 5, legendY - 8)
      }

      drawAirfoil(ctx, centerX, centerY, chord, angle)

      timeRef.current += speed * 0.016
      animationRef.current = requestAnimationFrame(animate)
    }

    animationRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animationRef.current)
  }, [isPlaying, speed, mode, angle])

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-sky-deep">
      <div className="h-[calc(100vh-4rem)] flex">
        <div className="w-20 flex flex-col items-center py-4 bg-sky-mid/30 border-r border-sky-light/10">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-12 h-12 rounded-xl glass-card flex items-center justify-center text-sky-light hover:bg-sky-light/10 transition-all mb-4"
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
          </button>

          <div className="text-xs text-slate-400 mb-2">速度</div>
          {[0.5, 1, 2].map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={`w-10 h-8 rounded-lg text-xs mb-1 transition-all ${
                speed === s
                  ? 'bg-sky-light text-sky-deep font-medium'
                  : 'text-slate-400 hover:text-sky-light hover:bg-sky-light/10'
              }`}
            >
              {s}x
            </button>
          ))}

          <div className="h-px w-8 bg-sky-light/20 my-4" />

          <div className="text-xs text-slate-400 mb-2">模式</div>
          <button
            onClick={() => setMode('streamlines')}
            className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center mb-2 transition-all ${
              mode === 'streamlines'
                ? 'bg-sky-light/20 text-sky-light border border-sky-light/30'
                : 'text-slate-400 hover:text-sky-light'
            }`}
          >
            <Wind size={18} />
            <span className="text-[10px] mt-1">流线</span>
          </button>
          <button
            onClick={() => setMode('pressure')}
            className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center mb-2 transition-all ${
              mode === 'pressure'
                ? 'bg-sunset/20 text-sunset border border-sunset/30'
                : 'text-slate-400 hover:text-sunset'
            }`}
          >
            <Gauge size={18} />
            <span className="text-[10px] mt-1">压力</span>
          </button>

          <div className="h-px w-8 bg-sky-light/20 my-4" />

          <div className="text-xs text-slate-400 mb-2">迎角</div>
          <div className="writing-vertical text-[10px] text-sky-light mb-2">
            {angle}°
          </div>
          <input
            type="range"
            min="0"
            max="25"
            value={angle}
            onChange={e => setAngle(Number(e.target.value))}
            className="w-24 -rotate-90 origin-center accent-sky-light"
            style={{ transform: 'rotate(-90deg)', width: '80px', margin: '30px 0' }}
          />

          <div className="mt-auto">
            <button className="w-10 h-10 rounded-lg flex items-center justify-center text-slate-500 hover:text-slate-400">
              <Info size={18} />
            </button>
          </div>
        </div>

        <div ref={containerRef} className="flex-1 relative">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

          <div className="absolute bottom-4 left-4 right-4 glass-card p-4">
            <div className="flex items-start gap-4">
              <div className="flex-1">
                <h3 className="font-display text-lg text-gradient-sunset mb-2">伯努利原理</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  根据伯努利原理，流体速度增大时压力减小。翼型上表面气流速度较快，形成低压区；下表面气流速度较慢，形成高压区。这种压力差产生了向上的升力。
                </p>
              </div>
              <div className="w-40 h-24 relative border border-sky-light/20 rounded-lg bg-sky-deep/50">
                <div className="absolute left-1/2 top-1/2 w-28 h-2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-slate-600 via-sky-light to-slate-600 rounded-full" />
                <div className="absolute left-1/2 top-1/4 -translate-x-1/2 text-xs text-sky-light text-center">
                  高速低压 ↑
                </div>
                <div className="absolute left-1/2 top-3/4 -translate-x-1/2 text-xs text-sunset text-center">
                  低速高压 ↓
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
