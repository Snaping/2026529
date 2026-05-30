import { useRef, useCallback, useEffect } from 'react'
import { useSimulationStore } from '@/store/useSimulationStore'
import { calculateChamberPressure, calculateTurbineRPM, calculateInstantPower, getCurrentPhase, calculateWaterColumnVelocity } from '@/utils/physics'
import { drawWaves } from '@/renderers/waveRenderer'
import { drawChamber } from '@/renderers/chamberRenderer'
import { updateAndDrawParticles, resetParticles } from '@/renderers/particleSystem'
import { drawTurbine } from '@/renderers/turbineRenderer'

export function useSimulation(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const animFrameRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)

  const state = useSimulationStore()

  const animate = useCallback((timestamp: number) => {
    if (!lastTimeRef.current) lastTimeRef.current = timestamp
    const rawDt = (timestamp - lastTimeRef.current) / 1000
    lastTimeRef.current = timestamp

    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const { isPlaying, waveAmplitude, waveFrequency, speedMultiplier, time, turbineAngle } = state

    let dt = 0
    let currentTime = time
    let currentTurbineAngle = turbineAngle

    if (isPlaying) {
      dt = rawDt * speedMultiplier
      currentTime = time + dt
      useSimulationStore.getState().incrementTime(dt)
    }

    const pressure = calculateChamberPressure(currentTime, waveAmplitude, waveFrequency)
    const rpm = calculateTurbineRPM(currentTime, waveAmplitude, waveFrequency)
    const power = calculateInstantPower(currentTime, waveAmplitude, waveFrequency)
    const phase = getCurrentPhase(currentTime, waveFrequency)
    const velocity = calculateWaterColumnVelocity(currentTime, waveAmplitude, waveFrequency)

    if (isPlaying) {
      currentTurbineAngle = turbineAngle + rpm * 0.0002 * dt * 60
      useSimulationStore.getState().setSimulationData({
        waterColumnDisplacement: velocity * 0.5,
        chamberPressure: pressure,
        turbineRPM: rpm,
        instantPower: power,
        currentPhase: phase,
        turbineAngle: currentTurbineAngle,
      })
    }

    const dpr = window.devicePixelRatio || 1
    const rect = canvas.getBoundingClientRect()
    if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
    }

    const width = rect.width
    const height = rect.height

    const bgGrad = ctx.createLinearGradient(0, 0, 0, height)
    bgGrad.addColorStop(0, '#060D18')
    bgGrad.addColorStop(0.3, '#0A1628')
    bgGrad.addColorStop(0.6, '#0D1F3C')
    bgGrad.addColorStop(1, '#0A1628')
    ctx.fillStyle = bgGrad
    ctx.fillRect(0, 0, width, height)

    drawStars(ctx, width, height * 0.35)

    drawWaves(ctx, width, height, currentTime, waveAmplitude, waveFrequency)

    const chamberInfo = drawChamber(ctx, width, height, currentTime, waveAmplitude, waveFrequency)

    updateAndDrawParticles(
      ctx,
      chamberInfo.chamberLeft + chamberInfo.wallThickness,
      chamberInfo.chamberRight - chamberInfo.wallThickness,
      chamberInfo.chamberTop + chamberInfo.wallThickness,
      chamberInfo.innerWaterY,
      chamberInfo.turbineY,
      pressure,
      isPlaying ? dt : 0
    )

    const turbineCenterX = chamberInfo.chamberLeft + chamberInfo.chamberWidth / 2
    const turbineCenterY = chamberInfo.turbineY + 12
    drawTurbine(ctx, turbineCenterX, turbineCenterY, chamberInfo.turbineWidth * 0.35, currentTurbineAngle, rpm)

    drawSeabed(ctx, width, height)

    animFrameRef.current = requestAnimationFrame(animate)
  }, [canvasRef, state])

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(animate)
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current)
    }
  }, [animate])
}

function drawStars(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const seed = 42
  for (let i = 0; i < 60; i++) {
    const x = ((seed * (i + 1) * 7) % 1000) / 1000 * width
    const y = ((seed * (i + 1) * 13) % 1000) / 1000 * height
    const s = ((seed * (i + 1) * 3) % 100) / 100
    const alpha = 0.2 + s * 0.5 + Math.sin(Date.now() * 0.001 + i) * 0.1
    ctx.beginPath()
    ctx.arc(x, y, 0.5 + s * 1.2, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(200, 220, 255, ${alpha})`
    ctx.fill()
  }
}

function drawSeabed(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const seabedY = height * 0.88
  const grad = ctx.createLinearGradient(0, seabedY, 0, height)
  grad.addColorStop(0, 'rgba(40, 30, 20, 0)')
  grad.addColorStop(0.3, 'rgba(60, 45, 30, 0.6)')
  grad.addColorStop(1, 'rgba(30, 20, 15, 0.8)')

  ctx.beginPath()
  ctx.moveTo(0, height)
  for (let x = 0; x <= width; x += 10) {
    const y = seabedY + Math.sin(x * 0.02) * 8 + Math.sin(x * 0.05) * 4
    ctx.lineTo(x, y)
  }
  ctx.lineTo(width, height)
  ctx.closePath()
  ctx.fillStyle = grad
  ctx.fill()
}
