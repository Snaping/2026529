import { useRef, useEffect, useCallback } from 'react'
import useOWCStore from '@/store/owcStore'
import { renderOWC, updateParticles } from '@/lib/owcRenderer'

export default function SimulationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animFrameRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)

  const store = useOWCStore()

  const animate = useCallback(
    (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp
      const dt = Math.min((timestamp - lastTimeRef.current) / 1000, 0.05)
      lastTimeRef.current = timestamp

      const canvas = canvasRef.current
      if (!canvas) return

      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1

      if (canvas.width !== rect.width * dpr || canvas.height !== rect.height * dpr) {
        canvas.width = rect.width * dpr
        canvas.height = rect.height * dpr
        ctx.scale(dpr, dpr)
      }

      const width = rect.width
      const height = rect.height

      if (store.isPlaying) {
        store.updateTime(dt)
      }

      const currentTime = store.time
      const freq = store.waveFrequency * 2 * Math.PI
      const internalOffset = store.waveHeight * 18 * Math.sin(freq * currentTime)
      const airflowSpeed = -store.waveHeight * freq * Math.cos(freq * currentTime) * 0.15
      const phase: 'compression' | 'expansion' = airflowSpeed < 0 ? 'compression' : 'expansion'

      store.setAirflowSpeed(airflowSpeed)
      store.setPhase(phase)
      store.setWaterLevel(internalOffset)

      const rpm = Math.abs(airflowSpeed) * 800
      store.setTurbineRPM(rpm)

      const power = Math.abs(airflowSpeed) * 45 * (store.waveHeight / 1.5)
      store.setPowerOutput(power)

      const newAngle = store.turbineAngle + rpm * 0.0003 * dt * 60
      store.setTurbineAngle(newAngle)

      const chamberTop = height * 0.22
      const chamberBottom = chamberTop + store.chamberHeight
      const chamberLeft = width * 0.5 - store.chamberWidth / 2
      const chamberRight = width * 0.5 + store.chamberWidth / 2

      const waterTopY = height * 0.55 + internalOffset

      const updatedParticles = updateParticles(
        store.airParticles,
        waterTopY,
        chamberTop,
        chamberLeft,
        chamberRight,
        12,
        airflowSpeed,
        phase,
        dt
      )
      store.setAirParticles(updatedParticles)

      renderOWC({
        ctx,
        width,
        height,
        time: currentTime,
        waveHeight: store.waveHeight,
        waveFrequency: store.waveFrequency,
        chamberWidth: store.chamberWidth,
        chamberHeight: store.chamberHeight,
        turbineAngle: store.turbineAngle,
        airParticles: store.airParticles,
        currentPhase: phase,
        airflowSpeed,
        powerOutput: store.powerOutput,
      })

      animFrameRef.current = requestAnimationFrame(animate)
    },
    [store]
  )

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(animate)
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [animate])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block"
      style={{ imageRendering: 'auto' }}
    />
  )
}
