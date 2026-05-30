import { useRef, useEffect, useCallback } from 'react'
import { useQuantumStore } from '@/store/quantumStore'

export default function QuantumTunneling() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const timeRef = useRef(0)
  const { tunnelingBarrierWidth, tunnelingBarrierHeight, isAutoPlaying } = useQuantumStore()

  const draw = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    ctx.clearRect(0, 0, w, h)

    const padding = 60
    const plotX = padding + 40
    const plotW = w - padding * 2 - 240
    const plotH = h - padding * 2 - 60
    const plotY = padding + 30
    const plotCenterY = plotY + plotH / 2

    const timeFactor = isAutoPlaying ? t * 0.0008 : 0

    for (let i = 0; i < 20; i++) {
      const sx = ((i * 137.5 + t * 0.01) % w)
      const sy = ((i * 97.3 + t * 0.007) % h)
      ctx.fillStyle = `rgba(34,197,94,${0.06 + 0.04 * Math.sin(t * 0.002 + i)})`
      ctx.beginPath()
      ctx.arc(sx, sy, 0.5, 0, Math.PI * 2)
      ctx.fill()
    }

    const barrierCenter = 0.5
    const bw = tunnelingBarrierWidth
    const barrierLeft = barrierCenter - bw / 2
    const barrierRight = barrierCenter + bw / 2
    const barrierV0 = tunnelingBarrierHeight

    const E = 1.0
    const V0 = barrierV0

    ctx.fillStyle = 'rgba(22,197,94,0.8)'
    ctx.font = 'bold 14px "Orbitron"'
    ctx.textAlign = 'center'
    ctx.fillText('量子隧穿效应', plotX + plotW / 2, plotY - 10)

    const xToPx = (x: number) => plotX + x * plotW
    const vToPy = (v: number) => plotCenterY - v * (plotH * 0.3)

    ctx.strokeStyle = 'rgba(200,200,200,0.3)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(plotX, vToPy(0))
    ctx.lineTo(plotX + plotW, vToPy(0))
    ctx.stroke()

    ctx.fillStyle = 'rgba(200,200,200,0.3)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'right'
    ctx.fillText('V(x)', plotX - 5, plotY + 10)
    ctx.textAlign = 'center'
    ctx.fillText('x', plotX + plotW + 15, vToPy(0) + 4)

    ctx.fillStyle = 'rgba(255,68,68,0.15)'
    ctx.fillRect(xToPx(barrierLeft), vToPy(V0), (barrierRight - barrierLeft) * plotW, vToPy(0) - vToPy(V0))

    ctx.strokeStyle = '#ff4444'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(plotX, vToPy(0))
    ctx.lineTo(xToPx(barrierLeft), vToPy(0))
    ctx.lineTo(xToPx(barrierLeft), vToPy(V0))
    ctx.lineTo(xToPx(barrierRight), vToPy(V0))
    ctx.lineTo(xToPx(barrierRight), vToPy(0))
    ctx.lineTo(plotX + plotW, vToPy(0))
    ctx.stroke()

    ctx.fillStyle = '#ff4444'
    ctx.font = '11px "Noto Sans SC"'
    ctx.textAlign = 'center'
    ctx.fillText(`V₀ = ${V0.toFixed(1)}`, xToPx(barrierCenter), vToPy(V0) - 10)

    ctx.strokeStyle = '#22c55e'
    ctx.lineWidth = 1.5
    ctx.setLineDash([6, 4])
    ctx.beginPath()
    ctx.moveTo(plotX, vToPy(E))
    ctx.lineTo(plotX + plotW, vToPy(E))
    ctx.stroke()
    ctx.setLineDash([])

    ctx.fillStyle = '#22c55e'
    ctx.font = '11px "Noto Sans SC"'
    ctx.textAlign = 'left'
    ctx.fillText(`E = ${E.toFixed(1)}`, plotX + plotW + 5, vToPy(E) + 4)

    const k1 = Math.sqrt(2 * E) * 15
    const kappa = Math.sqrt(2 * (V0 - E)) * 12
    const k3 = k1

    const T = V0 > E
      ? 1 / (1 + (V0 * V0 * Math.sinh(kappa * bw / 12)) / (4 * E * (V0 - E)))
      : 1

    const R = 1 - T

    const amplitude = plotH * 0.15
    const wavePhase = timeFactor * 60

    ctx.strokeStyle = '#00d4ff'
    ctx.lineWidth = 2
    ctx.shadowColor = '#00d4ff'
    ctx.shadowBlur = 6
    ctx.beginPath()
    for (let i = 0; i <= 300; i++) {
      const x = i / 300
      const px = xToPx(x)
      let py: number

      if (x < barrierLeft) {
        const cosTerm = Math.cos(k1 * x * 20 + wavePhase)
        const sinTerm = Math.sin(k1 * x * 20 + wavePhase)
        const envelope = 1 + R * cosTerm
        py = vToPy(E) - amplitude * envelope * 0.5
      } else if (x < barrierRight) {
        const dx = x - barrierLeft
        const decay = Math.exp(-kappa * dx / 3)
        py = vToPy(E) - amplitude * decay * 0.5 * Math.cos(wavePhase * 0.5)
      } else {
        const dx = x - barrierRight
        py = vToPy(E) - amplitude * T * 0.5 * Math.cos(k3 * dx * 20 + wavePhase)
      }

      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()
    ctx.shadowBlur = 0

    const numParticles = 15
    for (let i = 0; i < numParticles; i++) {
      const seed = i * 1000 + Math.floor(t * 0.01)
      const pseudoRandom = (Math.sin(seed * 12.9898 + seed * 78.233) * 43758.5453) % 1
      const normalizedRand = Math.abs(pseudoRandom)

      const particleProgress = ((normalizedRand * 3 + t * 0.0003 * (isAutoPlaying ? 1 : 0)) % 1)

      let px: number
      let py: number
      let alpha: number
      let shouldDraw = true

      if (particleProgress < 0.4) {
        const localP = particleProgress / 0.4
        px = xToPx(barrierLeft * localP)
        py = vToPy(E) + (Math.sin(t * 0.005 + i * 2) * 8)
        alpha = 1
      } else if (particleProgress < 0.6) {
        const localP = (particleProgress - 0.4) / 0.2
        if (normalizedRand > T && V0 > E) {
          px = xToPx(barrierLeft * (1 - localP))
          py = vToPy(E) + (Math.sin(t * 0.005 + i * 2) * 8)
          alpha = 1 - localP * 0.5
        } else {
          const bx = barrierLeft + localP * bw
          px = xToPx(bx)
          const decay = Math.exp(-kappa * localP * bw / 3)
          py = vToPy(E)
          alpha = decay * 0.8
          if (decay < 0.1) shouldDraw = false
        }
      } else {
        const localP = (particleProgress - 0.6) / 0.4
        if (normalizedRand > T && V0 > E) {
          shouldDraw = false
        } else {
          px = xToPx(barrierRight + localP * (1 - barrierRight))
          py = vToPy(E) + (Math.sin(t * 0.005 + i * 2) * 8)
          alpha = T * 0.8
        }
      }

      if (shouldDraw && px >= plotX && px <= plotX + plotW) {
        const gradient = ctx.createRadialGradient(px, py, 0, px, py, 8)
        gradient.addColorStop(0, `rgba(0,212,255,${alpha * 0.8})`)
        gradient.addColorStop(0.5, `rgba(0,212,255,${alpha * 0.2})`)
        gradient.addColorStop(1, 'rgba(0,212,255,0)')
        ctx.fillStyle = gradient
        ctx.beginPath()
        ctx.arc(px, py, 8, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = `rgba(0,212,255,${alpha})`
        ctx.beginPath()
        ctx.arc(px, py, 3, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const infoX = w - padding - 200
    const infoY = padding + 20

    ctx.fillStyle = 'rgba(15,15,46,0.85)'
    ctx.fillRect(infoX - 10, infoY - 10, 210, 280)
    ctx.strokeStyle = 'rgba(34,197,94,0.15)'
    ctx.lineWidth = 1
    ctx.strokeRect(infoX - 10, infoY - 10, 210, 280)

    ctx.fillStyle = '#22c55e'
    ctx.font = 'bold 13px "Orbitron"'
    ctx.textAlign = 'left'
    ctx.fillText('隧穿参数', infoX, infoY + 8)

    ctx.fillStyle = 'rgba(200,200,200,0.7)'
    ctx.font = '12px "Noto Sans SC"'
    ctx.fillText(`粒子能量 E = ${E.toFixed(2)}`, infoX, infoY + 35)
    ctx.fillText(`势垒高度 V₀ = ${V0.toFixed(2)}`, infoX, infoY + 55)
    ctx.fillText(`势垒宽度 = ${bw.toFixed(2)}`, infoX, infoY + 75)

    ctx.fillStyle = V0 > E ? '#ff4444' : '#22c55e'
    ctx.font = 'bold 12px "Noto Sans SC"'
    ctx.fillText(V0 > E ? 'E < V₀ (隧穿区域)' : 'E > V₀ (经典允许)', infoX, infoY + 105)

    ctx.fillStyle = '#00d4ff'
    ctx.font = '12px "Noto Sans SC"'
    ctx.fillText(`透射系数 T = ${T.toFixed(4)}`, infoX, infoY + 135)
    ctx.fillText(`反射系数 R = ${R.toFixed(4)}`, infoX, infoY + 155)

    const barW = 160
    const barH = 16
    const barY = infoY + 175
    ctx.fillStyle = 'rgba(255,68,68,0.3)'
    ctx.fillRect(infoX, barY, barW, barH)
    ctx.fillStyle = 'rgba(0,212,255,0.5)'
    ctx.fillRect(infoX, barY, barW * T, barH)
    ctx.strokeStyle = 'rgba(200,200,200,0.2)'
    ctx.strokeRect(infoX, barY, barW, barH)

    ctx.fillStyle = 'rgba(200,200,200,0.5)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.fillText('T', infoX + barW * T + (T > 0.5 ? -15 : 5), barY + 12)
    ctx.fillText('R', infoX + barW * T + (T > 0.5 ? 10 : 20), barY + 12)

    ctx.fillStyle = 'rgba(200,200,200,0.4)'
    ctx.font = '11px "Noto Sans SC"'
    ctx.fillText('经典力学: E<V₀ 不可穿越', infoX, infoY + 225)
    ctx.fillStyle = '#22c55e'
    ctx.fillText('量子力学: 概率透射!', infoX, infoY + 245)

    ctx.fillStyle = 'rgba(200,200,200,0.3)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'center'
    ctx.fillText('0', xToPx(0), vToPy(0) + 20)
    ctx.fillText('势垒区域', xToPx(barrierCenter), vToPy(-0.3))
  }, [tunnelingBarrierWidth, tunnelingBarrierHeight, isAutoPlaying])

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
