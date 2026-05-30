import { useState, useEffect, useRef, useCallback } from 'react'
import { computeAirfoilData, computeStreamlines, generateNACAProfile, naca2412 } from '@/data/birds'

export default function AirfoilDemo() {
  const [angle, setAngle] = useState(5)
  const mainCanvasRef = useRef<HTMLCanvasElement>(null)
  const chartCanvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const animRef = useRef(0)
  const particleOffsetRef = useRef(0)

  const profile = useRef(naca2412())

  const streamlines = useCallback((w: number, h: number) => {
    const cx = w * 0.35
    const cy = h * 0.5
    const chord = Math.min(w, h) * 0.55
    return computeStreamlines(cx, cy, chord, angle, w, h, 22)
  }, [angle])

  const airfoilData = computeAirfoilData(angle)

  const drawMain = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#070E1A'
    ctx.fillRect(0, 0, w, h)

    const cx = w * 0.35
    const cy = h * 0.5
    const chord = Math.min(w, h) * 0.55
    const rad = (angle * Math.PI) / 180

    const lines = streamlines(w, h)
    for (const line of lines) {
      if (line.length < 2) continue
      ctx.beginPath()
      ctx.moveTo(line[0][0], line[0][1])
      for (let i = 1; i < line.length; i++) {
        ctx.lineTo(line[i][0], line[i][1])
      }
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.18)'
      ctx.lineWidth = 1
      ctx.stroke()

      const totalLen = line.length
      const dotSpacing = 25
      const offset = particleOffsetRef.current % dotSpacing
      for (let d = offset; d < totalLen; d += dotSpacing) {
        const idx = Math.floor(d)
        if (idx >= totalLen) continue
        const px = line[idx][0]
        const py = line[idx][1]
        const dx = idx < totalLen - 1 ? line[idx + 1][0] - line[idx][0] : 0
        const dy = idx < totalLen - 1 ? line[idx + 1][1] - line[idx][1] : 0
        const speed = Math.sqrt(dx * dx + dy * dy)
        const alpha = Math.min(0.9, 0.3 + speed * 0.3)
        ctx.beginPath()
        ctx.arc(px, py, 1.8, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(125, 225, 252, ${alpha})`
        ctx.fill()
      }
    }

    ctx.save()
    ctx.translate(cx, cy)
    ctx.rotate(-rad)

    const { upper, lower } = profile.current
    ctx.beginPath()
    for (let i = 0; i < upper.length; i++) {
      const px = (upper[i][0] - 0.5) * chord
      const py = -upper[i][1] * chord
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
    }
    for (let i = lower.length - 1; i >= 0; i--) {
      const px = (lower[i][0] - 0.5) * chord
      const py = -lower[i][1] * chord
      ctx.lineTo(px, py)
    }
    ctx.closePath()

    const grad = ctx.createLinearGradient(-chord * 0.5, -chord * 0.1, chord * 0.5, chord * 0.1)
    grad.addColorStop(0, '#0C2D4A')
    grad.addColorStop(0.5, '#1A4B6E')
    grad.addColorStop(1, '#38BDF8')
    ctx.fillStyle = grad
    ctx.fill()
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)'
    ctx.lineWidth = 1.5
    ctx.stroke()

    ctx.restore()
  }, [streamlines, angle])

  const drawChart = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.clearRect(0, 0, w, h)
    ctx.fillStyle = '#0A1628'
    ctx.fillRect(0, 0, w, h)

    const pad = { l: 40, r: 15, t: 15, b: 30 }
    const cw = w - pad.l - pad.r
    const ch = h - pad.t - pad.b

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)'
    ctx.lineWidth = 0.5
    for (let i = 0; i <= 5; i++) {
      const x = pad.l + (cw * i) / 5
      ctx.beginPath()
      ctx.moveTo(x, pad.t)
      ctx.lineTo(x, pad.t + ch)
      ctx.stroke()
    }
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (ch * i) / 4
      ctx.beginPath()
      ctx.moveTo(pad.l, y)
      ctx.lineTo(pad.l + cw, y)
      ctx.stroke()
    }

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(pad.l, pad.t)
    ctx.lineTo(pad.l, pad.t + ch)
    ctx.lineTo(pad.l + cw, pad.t + ch)
    ctx.stroke()

    ctx.fillStyle = '#94A3B8'
    ctx.font = '10px Noto Sans SC'
    ctx.textAlign = 'center'
    for (let a = 0; a <= 25; a += 5) {
      const x = pad.l + (a / 25) * cw
      ctx.fillText(`${a}°`, x, pad.t + ch + 14)
    }
    ctx.textAlign = 'right'
    const maxCl = 3.0
    for (let i = 0; i <= 4; i++) {
      const val = (maxCl * (4 - i)) / 4
      const y = pad.t + (ch * i) / 4
      ctx.fillText(val.toFixed(1), pad.l - 5, y + 3)
    }

    ctx.beginPath()
    ctx.strokeStyle = '#38BDF8'
    ctx.lineWidth = 2
    let first = true
    for (let a = 0; a <= 25; a += 0.5) {
      const d = computeAirfoilData(a)
      const x = pad.l + (a / 25) * cw
      const y = pad.t + ch - (Math.min(d.cl, maxCl) / maxCl) * ch
      first ? ctx.moveTo(x, y) : ctx.lineTo(x, y)
      first = false
    }
    ctx.stroke()

    const dotX = pad.l + (angle / 25) * cw
    const dotY = pad.t + ch - (Math.min(airfoilData.cl, maxCl) / maxCl) * ch
    ctx.beginPath()
    ctx.arc(dotX, dotY, 5, 0, Math.PI * 2)
    ctx.fillStyle = '#F59E0B'
    ctx.fill()
    ctx.strokeStyle = '#FBBF24'
    ctx.lineWidth = 1.5
    ctx.stroke()
  }, [angle, airfoilData.cl])

  useEffect(() => {
    const cvs = mainCanvasRef.current
    const container = containerRef.current
    if (!cvs || !container) return

    const ro = new ResizeObserver(() => {
      const rect = container.getBoundingClientRect()
      cvs.width = rect.width * devicePixelRatio
      cvs.height = rect.height * devicePixelRatio
      cvs.style.width = rect.width + 'px'
      cvs.style.height = rect.height + 'px'
    })
    ro.observe(container)

    const animate = () => {
      const ctx = cvs.getContext('2d')
      if (!ctx) return
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
      particleOffsetRef.current += 0.6
      drawMain(ctx, cvs.width / devicePixelRatio, cvs.height / devicePixelRatio)
      animRef.current = requestAnimationFrame(animate)
    }
    animRef.current = requestAnimationFrame(animate)

    return () => {
      ro.disconnect()
      cancelAnimationFrame(animRef.current)
    }
  }, [drawMain])

  useEffect(() => {
    const cvs = chartCanvasRef.current
    if (!cvs) return
    const dpr = devicePixelRatio
    cvs.width = 280 * dpr
    cvs.height = 180 * dpr
    cvs.style.width = '280px'
    cvs.style.height = '180px'
    const ctx = cvs.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    drawChart(ctx, 280, 180)
  }, [drawChart])

  const upperPressure = Math.min(1, 0.3 + angle * 0.028)
  const lowerPressure = Math.min(1, 0.2 + angle * 0.012)

  return (
    <div style={{ display: 'flex', height: '100vh', width: '100vw', background: '#0A1628' }}>
      <div ref={containerRef} style={{ width: '65%', height: '100%', position: 'relative' }}>
        <canvas ref={mainCanvasRef} style={{ display: 'block' }} />
      </div>

      <div style={{ width: '35%', height: '100%', overflowY: 'auto', padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div className="glass-card glow-sky" style={{ padding: '24px' }}>
          <h2 className="text-gradient-sky" style={{ fontSize: 28, fontWeight: 700, marginBottom: 20, fontFamily: "'Playfair Display', 'Noto Sans SC', serif" }}>
            翼型升力演示
          </h2>

          <div style={{ marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, color: '#94A3B8', fontSize: 14 }}>
              <span>迎角</span>
              <span style={{ color: '#38BDF8', fontWeight: 600 }}>{angle}°</span>
            </div>
            <input
              type="range"
              min={0}
              max={25}
              value={angle}
              onChange={e => setAngle(Number(e.target.value))}
              style={{
                width: '100%',
                height: 6,
                appearance: 'none',
                background: 'linear-gradient(90deg, rgba(56,189,248,0.3), rgba(56,189,248,0.6))',
                borderRadius: 3,
                outline: 'none',
                cursor: 'pointer',
              }}
            />
            <style>{`
              input[type=range]::-webkit-slider-thumb {
                appearance: none;
                width: 18px;
                height: 18px;
                border-radius: 50%;
                background: #F59E0B;
                border: 2px solid #FBBF24;
                cursor: pointer;
                box-shadow: 0 0 8px rgba(245,158,11,0.5);
              }
            `}</style>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
            <div>
              <div style={{ color: '#94A3B8', fontSize: 12, marginBottom: 4 }}>升力系数 Cl</div>
              <div style={{ color: '#7DD3FC', fontSize: 24, fontWeight: 700 }}>{airfoilData.cl.toFixed(3)}</div>
            </div>
            <div>
              <div style={{ color: '#94A3B8', fontSize: 12, marginBottom: 4 }}>阻力系数 Cd</div>
              <div style={{ color: '#F59E0B', fontSize: 24, fontWeight: 700 }}>{airfoilData.cd.toFixed(4)}</div>
            </div>
            <div>
              <div style={{ color: '#94A3B8', fontSize: 12, marginBottom: 4 }}>升阻比 Cl/Cd</div>
              <div style={{ color: '#E2E8F0', fontSize: 24, fontWeight: 700 }}>{airfoilData.clOverCd.toFixed(1)}</div>
            </div>
          </div>

          <div style={{ marginBottom: 4, color: '#94A3B8', fontSize: 13 }}>Cl-迎角曲线</div>
          <canvas ref={chartCanvasRef} style={{ borderRadius: 8, border: '1px solid rgba(56,189,248,0.1)' }} />
        </div>

        <div className="glass-card" style={{ padding: '20px' }}>
          <div style={{ color: '#94A3B8', fontSize: 13, marginBottom: 12 }}>压力分布</div>
          <div style={{ marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: '#7DD3FC' }}>上表面（低压区）</span>
              <span style={{ color: '#7DD3FC' }}>{(upperPressure * 100).toFixed(0)}%</span>
            </div>
            <div style={{ width: '100%', height: 10, background: 'rgba(56,189,248,0.1)', borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ width: `${upperPressure * 100}%`, height: '100%', background: 'linear-gradient(90deg, #0EA5E9, #38BDF8)', borderRadius: 5, transition: 'width 0.3s' }} />
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: '#F59E0B' }}>下表面（高压区）</span>
              <span style={{ color: '#F59E0B' }}>{(lowerPressure * 100).toFixed(0)}%</span>
            </div>
            <div style={{ width: '100%', height: 10, background: 'rgba(245,158,11,0.1)', borderRadius: 5, overflow: 'hidden' }}>
              <div style={{ width: `${lowerPressure * 100}%`, height: '100%', background: 'linear-gradient(90deg, #D97706, #F59E0B)', borderRadius: 5, transition: 'width 0.3s' }} />
            </div>
          </div>
        </div>

        <div className="glass-card" style={{ padding: '16px 20px' }}>
          <p style={{ color: '#94A3B8', fontSize: 13, lineHeight: 1.8 }}>
            翼型上表面气流速度较快，压力较低；下表面气流速度较慢，压力较高。压力差产生向上的升力。
          </p>
        </div>
      </div>
    </div>
  )
}
