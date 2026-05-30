import { useRef, useEffect, useCallback } from 'react'
import { useQuantumStore } from '@/store/quantumStore'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  active: boolean
  hitScreen: boolean
  screenY: number
}

function sinc(x: number): number {
  if (Math.abs(x) < 0.0001) return 1
  return Math.sin(x) / x
}

export default function DoubleSlit() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const timeRef = useRef(0)
  const hitsRef = useRef<number[]>([])
  const particlesRef = useRef<Particle[]>([])
  const lastEmitRef = useRef(0)
  const { isAutoPlaying, doubleslitReset } = useQuantumStore()

  const lastResetRef = useRef(doubleslitReset)

  const draw = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    ctx.clearRect(0, 0, w, h)

    const padding = 50
    const sourceX = padding + 30
    const slitX = padding + 180
    const screenX = w - padding - 120
    const topY = padding + 40
    const bottomY = h - padding - 40
    const centerY = (topY + bottomY) / 2
    const slitGap = 50
    const slitWidth = 8
    const slit1Y = centerY - slitGap / 2
    const slit2Y = centerY + slitGap / 2

    for (let i = 0; i < 20; i++) {
      const sx = ((i * 137.5 + t * 0.01) % w)
      const sy = ((i * 97.3 + t * 0.007) % h)
      ctx.fillStyle = `rgba(251,191,36,${0.05 + 0.03 * Math.sin(t * 0.002 + i)})`
      ctx.beginPath()
      ctx.arc(sx, sy, 0.5, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = '#fbbf24'
    ctx.font = 'bold 14px "Orbitron"'
    ctx.textAlign = 'center'
    ctx.fillText('双缝干涉实验', (sourceX + screenX) / 2, topY - 15)

    const sourceGlow = ctx.createRadialGradient(sourceX, centerY, 0, sourceX, centerY, 20)
    sourceGlow.addColorStop(0, 'rgba(251,191,36,0.6)')
    sourceGlow.addColorStop(0.5, 'rgba(251,191,36,0.15)')
    sourceGlow.addColorStop(1, 'rgba(251,191,36,0)')
    ctx.fillStyle = sourceGlow
    ctx.beginPath()
    ctx.arc(sourceX, centerY, 20, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#fbbf24'
    ctx.shadowColor = '#fbbf24'
    ctx.shadowBlur = 8
    ctx.beginPath()
    ctx.arc(sourceX, centerY, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0

    ctx.fillStyle = 'rgba(200,200,200,0.4)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'center'
    ctx.fillText('粒子源', sourceX, centerY + 25)

    ctx.fillStyle = 'rgba(100,100,140,0.9)'
    ctx.fillRect(slitX - 3, topY, 6, slit1Y - slitWidth / 2 - topY)
    ctx.fillRect(slitX - 3, slit1Y + slitWidth / 2, 6, slit2Y - slitWidth / 2 - slit1Y - slitWidth / 2)
    ctx.fillRect(slitX - 3, slit2Y + slitWidth / 2, 6, bottomY - slit2Y - slitWidth / 2)

    const slitGlow1 = ctx.createRadialGradient(slitX, slit1Y, 0, slitX, slit1Y, 15)
    slitGlow1.addColorStop(0, 'rgba(251,191,36,0.3)')
    slitGlow1.addColorStop(1, 'rgba(251,191,36,0)')
    ctx.fillStyle = slitGlow1
    ctx.beginPath()
    ctx.arc(slitX, slit1Y, 15, 0, Math.PI * 2)
    ctx.fill()

    const slitGlow2 = ctx.createRadialGradient(slitX, slit2Y, 0, slitX, slit2Y, 15)
    slitGlow2.addColorStop(0, 'rgba(251,191,36,0.3)')
    slitGlow2.addColorStop(1, 'rgba(251,191,36,0)')
    ctx.fillStyle = slitGlow2
    ctx.beginPath()
    ctx.arc(slitX, slit2Y, 15, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = 'rgba(200,200,200,0.3)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.fillText('缝1', slitX, topY - 5)
    ctx.fillText('缝2', slitX, bottomY + 15)

    if (isAutoPlaying && t - lastEmitRef.current > 80) {
      lastEmitRef.current = t
      const chosenSlit = Math.random() < 0.5 ? slit1Y : slit2Y
      const angle = (Math.random() - 0.5) * 0.6
      const speed = 1.5 + Math.random() * 0.5
      particlesRef.current.push({
        x: slitX + 3,
        y: chosenSlit,
        vx: speed * Math.cos(angle),
        vy: speed * Math.sin(angle),
        active: true,
        hitScreen: false,
        screenY: 0,
      })
    }

    particlesRef.current = particlesRef.current.filter((p) => {
      if (!p.active) return false
      p.x += p.vx
      p.y += p.vy

      if (p.x >= screenX - 5) {
        p.hitScreen = true
        p.screenY = p.y
        hitsRef.current.push(p.y)
        p.active = false
        return false
      }
      if (p.y < topY || p.y > bottomY) {
        p.active = false
        return false
      }
      return true
    })

    if (hitsRef.current.length > 3000) {
      hitsRef.current = hitsRef.current.slice(-3000)
    }

    for (const p of particlesRef.current) {
      if (!p.active) continue
      const alpha = 0.6 + 0.3 * Math.sin(t * 0.005)
      const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 6)
      gradient.addColorStop(0, `rgba(251,191,36,${alpha})`)
      gradient.addColorStop(0.5, `rgba(251,191,36,${alpha * 0.3})`)
      gradient.addColorStop(1, 'rgba(251,191,36,0)')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(p.x, p.y, 6, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = `rgba(251,191,36,${alpha})`
      ctx.beginPath()
      ctx.arc(p.x, p.y, 2, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = 'rgba(15,15,30,0.85)'
    ctx.fillRect(screenX - 2, topY, 25, bottomY - topY)
    ctx.strokeStyle = 'rgba(200,200,200,0.2)'
    ctx.lineWidth = 1
    ctx.strokeRect(screenX - 2, topY, 25, bottomY - topY)

    ctx.fillStyle = 'rgba(200,200,200,0.3)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'center'
    ctx.fillText('探测屏', screenX + 10, topY - 8)

    for (const hitY of hitsRef.current) {
      ctx.fillStyle = `rgba(251,191,36,${0.5 + Math.random() * 0.3})`
      ctx.fillRect(screenX, hitY - 1, 3, 2)
    }

    const histogramX = screenX + 35
    const histogramW = w - screenX - padding - 45

    if (histogramW > 30 && hitsRef.current.length > 0) {
      const numBins = 60
      const binSize = (bottomY - topY) / numBins
      const bins = new Array(numBins).fill(0)

      for (const hitY of hitsRef.current) {
        const binIndex = Math.floor((hitY - topY) / binSize)
        if (binIndex >= 0 && binIndex < numBins) {
          bins[binIndex]++
        }
      }

      const maxBin = Math.max(...bins, 1)

      ctx.strokeStyle = 'rgba(251,191,36,0.3)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(histogramX, topY)
      ctx.lineTo(histogramX, bottomY)
      ctx.stroke()

      ctx.fillStyle = 'rgba(251,191,36,0.6)'
      ctx.beginPath()
      for (let i = 0; i < numBins; i++) {
        if (bins[i] > 0) {
          const barW = (bins[i] / maxBin) * histogramW
          const by = topY + i * binSize
          ctx.rect(histogramX, by, barW, binSize)
        }
      }
      ctx.fill()

      const theoreticalX = histogramX + histogramW * 0.3
      ctx.strokeStyle = 'rgba(251,191,36,0.8)'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      for (let py = topY; py <= bottomY; py += 1) {
        const dy = (py - centerY) / (slitGap * 3)
        const interference = Math.cos(Math.PI * dy * 4) ** 2
        const singleSlit = sinc(dy * 2) ** 2
        const prob = interference * singleSlit
        const barW = prob * histogramW
        if (py === topY) ctx.moveTo(histogramX + barW, py)
        else ctx.lineTo(histogramX + barW, py)
      }
      ctx.stroke()
    }

    const infoY = bottomY + 10
    ctx.fillStyle = 'rgba(200,200,200,0.5)'
    ctx.font = '11px "Noto Sans SC"'
    ctx.textAlign = 'left'
    ctx.fillText(`已探测粒子: ${hitsRef.current.length}`, sourceX, infoY + 5)
    ctx.fillStyle = 'rgba(251,191,36,0.6)'
    ctx.fillText('黄色实线: 理论干涉强度分布', sourceX, infoY + 22)

    ctx.fillStyle = 'rgba(200,200,200,0.3)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'center'
    ctx.fillText('单个粒子也展现波动性 → 量子叠加', (sourceX + screenX) / 2, infoY + 40)
  }, [isAutoPlaying])

  useEffect(() => {
    if (doubleslitReset !== lastResetRef.current) {
      lastResetRef.current = doubleslitReset
      hitsRef.current = []
      particlesRef.current = []
      lastEmitRef.current = 0
    }
  }, [doubleslitReset])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')!
    const dpr = window.devicePixelRatio || 1

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    const animate = () => {
      timeRef.current += 16
      const rect = canvas.getBoundingClientRect()
      draw(ctx, rect.width, rect.height, timeRef.current)
      animRef.current = requestAnimationFrame(animate)
    }
    animate()

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animRef.current)
    }
  }, [draw])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full"
      style={{ display: 'block' }}
    />
  )
}
