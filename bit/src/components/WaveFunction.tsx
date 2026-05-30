import { useRef, useEffect, useCallback } from 'react'
import { useQuantumStore } from '@/store/quantumStore'

function psiN(x: number, n: number, L: number): number {
  return Math.sqrt(2 / L) * Math.sin((n * Math.PI * x) / L)
}

function probDensityN(x: number, n: number, L: number): number {
  const v = psiN(x, n, L)
  return v * v
}

export default function WaveFunction() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const timeRef = useRef(0)
  const { wavefunctionN, showSuperposition, isAutoPlaying } = useQuantumStore()

  const draw = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    ctx.clearRect(0, 0, w, h)

    const padding = 60
    const plotX = padding + 40
    const plotW = w - padding * 2 - 240
    const plotH = (h - padding * 3) / 2 - 30
    const plotY1 = padding + 30
    const plotY2 = plotY1 + plotH + 80
    const L = 1.0
    const steps = 300
    const maxPsi = 1.5
    const maxProb = 2.5

    const timeFactor = isAutoPlaying ? t * 0.001 : 0

    for (let i = 0; i < 20; i++) {
      const sx = ((i * 137.5 + t * 0.01) % w)
      const sy = ((i * 97.3 + t * 0.007) % h)
      ctx.fillStyle = `rgba(168,85,247,${0.08 + 0.06 * Math.sin(t * 0.002 + i)})`
      ctx.beginPath()
      ctx.arc(sx, sy, 0.5, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = 'rgba(168,85,247,0.8)'
    ctx.font = 'bold 14px "Orbitron"'
    ctx.textAlign = 'center'
    ctx.fillText('波函数 ψ(x,t)', plotX + plotW / 2, plotY1 - 8)

    ctx.strokeStyle = 'rgba(168,85,247,0.2)'
    ctx.lineWidth = 1
    ctx.strokeRect(plotX, plotY1, plotW, plotH)
    ctx.beginPath()
    ctx.moveTo(plotX, plotY1 + plotH / 2)
    ctx.lineTo(plotX + plotW, plotY1 + plotH / 2)
    ctx.stroke()

    ctx.fillStyle = 'rgba(200,200,200,0.3)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'right'
    ctx.fillText('ψ', plotX - 8, plotY1 + plotH / 2 + 4)
    ctx.textAlign = 'center'
    ctx.fillText('0', plotX, plotY1 + plotH / 2 + 15)
    ctx.fillText('L', plotX + plotW, plotY1 + plotH / 2 + 15)

    const n2 = Math.min(wavefunctionN + 1, 6)

    const drawWaveLine = (n: number, color: string, alpha: number) => {
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.globalAlpha = alpha
      ctx.beginPath()

      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * L
        const psi = psiN(x, n, L)
        const phase = Math.cos(n * n * Math.PI * 0.1 * timeFactor)
        const psiT = psi * phase
        const px = plotX + (i / steps) * plotW
        const py = plotY1 + plotH / 2 - (psiT / maxPsi) * (plotH / 2 - 10)
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()

      ctx.fillStyle = color
      ctx.globalAlpha = alpha * 0.05
      ctx.beginPath()
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * L
        const psi = psiN(x, n, L)
        const phase = Math.cos(n * n * Math.PI * 0.1 * timeFactor)
        const psiT = psi * phase
        const px = plotX + (i / steps) * plotW
        const py = plotY1 + plotH / 2 - (psiT / maxPsi) * (plotH / 2 - 10)
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.lineTo(plotX + plotW, plotY1 + plotH / 2)
      ctx.lineTo(plotX, plotY1 + plotH / 2)
      ctx.closePath()
      ctx.fill()

      ctx.globalAlpha = 1
    }

    drawWaveLine(wavefunctionN, '#a855f7', 1)

    if (showSuperposition && n2 !== wavefunctionN) {
      drawWaveLine(n2, '#00d4ff', 0.6)

      ctx.strokeStyle = '#22c55e'
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.8
      ctx.beginPath()
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * L
        const psi1 = psiN(x, wavefunctionN, L) * Math.cos(wavefunctionN * wavefunctionN * Math.PI * 0.1 * timeFactor)
        const psi2 = psiN(x, n2, L) * Math.cos(n2 * n2 * Math.PI * 0.1 * timeFactor)
        const psiTotal = (psi1 + psi2) / Math.sqrt(2)
        const px = plotX + (i / steps) * plotW
        const py = plotY1 + plotH / 2 - (psiTotal / maxPsi) * (plotH / 2 - 10)
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    ctx.fillStyle = 'rgba(168,85,247,0.8)'
    ctx.font = 'bold 14px "Orbitron"'
    ctx.textAlign = 'center'
    ctx.fillText('概率密度 |ψ|²', plotX + plotW / 2, plotY2 - 8)

    ctx.strokeStyle = 'rgba(168,85,247,0.2)'
    ctx.lineWidth = 1
    ctx.strokeRect(plotX, plotY2, plotW, plotH)

    ctx.fillStyle = 'rgba(200,200,200,0.3)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'right'
    ctx.fillText('|ψ|²', plotX - 8, plotY2 + 10)
    ctx.textAlign = 'center'
    ctx.fillText('0', plotX, plotY2 + plotH + 15)
    ctx.fillText('L', plotX + plotW, plotY2 + plotH + 15)

    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * L
      const prob = probDensityN(x, wavefunctionN, L)
      const timeOscProb = prob * (1 + 0.3 * Math.sin(wavefunctionN * wavefunctionN * Math.PI * 0.2 * timeFactor))

      const px = plotX + (i / steps) * plotW
      const barH = (timeOscProb / maxProb) * plotH

      const gradient = ctx.createLinearGradient(px, plotY2 + plotH - barH, px, plotY2 + plotH)
      gradient.addColorStop(0, `rgba(168,85,247,${0.4 + 0.3 * Math.sin(t * 0.003 + i * 0.05)})`)
      gradient.addColorStop(1, 'rgba(168,85,247,0.05)')
      ctx.fillStyle = gradient
      ctx.fillRect(px, plotY2 + plotH - barH, plotW / steps + 1, barH)
    }

    ctx.strokeStyle = '#a855f7'
    ctx.lineWidth = 2
    ctx.beginPath()
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * L
      const prob = probDensityN(x, wavefunctionN, L)
      const px = plotX + (i / steps) * plotW
      const py = plotY2 + plotH - (prob / maxProb) * plotH
      if (i === 0) ctx.moveTo(px, py)
      else ctx.lineTo(px, py)
    }
    ctx.stroke()

    if (showSuperposition && n2 !== wavefunctionN) {
      ctx.strokeStyle = '#00d4ff'
      ctx.lineWidth = 1.5
      ctx.globalAlpha = 0.7
      ctx.beginPath()
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * L
        const psi1 = psiN(x, wavefunctionN, L) * Math.cos(wavefunctionN * wavefunctionN * Math.PI * 0.1 * timeFactor)
        const psi2 = psiN(x, n2, L) * Math.cos(n2 * n2 * Math.PI * 0.1 * timeFactor)
        const psiTotal = (psi1 + psi2) / Math.sqrt(2)
        const prob = psiTotal * psiTotal
        const px = plotX + (i / steps) * plotW
        const py = plotY2 + plotH - (prob / maxProb) * plotH
        if (i === 0) ctx.moveTo(px, py)
        else ctx.lineTo(px, py)
      }
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    const infoX = w - padding - 200
    const infoY = padding + 20

    ctx.fillStyle = 'rgba(15,15,46,0.8)'
    ctx.fillRect(infoX - 10, infoY - 10, 210, showSuperposition ? 260 : 220)
    ctx.strokeStyle = 'rgba(168,85,247,0.15)'
    ctx.lineWidth = 1
    ctx.strokeRect(infoX - 10, infoY - 10, 210, showSuperposition ? 260 : 220)

    ctx.fillStyle = '#a855f7'
    ctx.font = 'bold 13px "Orbitron"'
    ctx.textAlign = 'left'
    ctx.fillText('量子态信息', infoX, infoY + 8)

    ctx.fillStyle = 'rgba(200,200,200,0.7)'
    ctx.font = '12px "Noto Sans SC"'
    ctx.fillText(`量子数 n = ${wavefunctionN}`, infoX, infoY + 35)
    ctx.fillText(`能级 E${wavefunctionN} = ${(-13.6 / (wavefunctionN * wavefunctionN)).toFixed(2)} eV`, infoX, infoY + 55)
    ctx.fillText(`节点数: ${wavefunctionN - 1}`, infoX, infoY + 75)
    ctx.fillText(`波长 λ = ${2 * L / wavefunctionN} L`, infoX, infoY + 95)

    ctx.fillStyle = '#a855f7'
    ctx.font = '11px "Noto Sans SC"'
    ctx.fillText(`ψ(x,t) = √(2/L)·sin(nπx/L)·cos(ωt)`, infoX, infoY + 125)

    if (showSuperposition) {
      ctx.fillStyle = '#00d4ff'
      ctx.fillText(`叠加态: |ψ⟩ = (|${wavefunctionN}⟩+|${n2}⟩)/√2`, infoX, infoY + 155)
      ctx.fillStyle = 'rgba(200,200,200,0.5)'
      ctx.font = '11px "Noto Sans SC"'
      ctx.fillText('绿色线: 叠加态波函数', infoX, infoY + 180)
      ctx.fillText('蓝色线: n=' + n2 + ' 波函数', infoX, infoY + 200)
      ctx.fillText('概率密度随时间振荡', infoX, infoY + 220)
      ctx.fillText('→ 量子拍频现象', infoX, infoY + 240)
    } else {
      ctx.fillStyle = 'rgba(200,200,200,0.4)'
      ctx.font = '11px "Noto Sans SC"'
      ctx.fillText('开启叠加态观察量子拍频', infoX, infoY + 150)
    }

    ctx.strokeStyle = 'rgba(168,85,247,0.1)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(plotX, plotY1 + plotH)
    ctx.lineTo(plotX, plotY1)
    ctx.lineTo(plotX + plotW, plotY1)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(plotX, plotY2 + plotH)
    ctx.lineTo(plotX, plotY2)
    ctx.lineTo(plotX + plotW, plotY2)
    ctx.stroke()
  }, [wavefunctionN, showSuperposition, isAutoPlaying])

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
