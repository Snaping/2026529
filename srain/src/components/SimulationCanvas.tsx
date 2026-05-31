import { useRef, useEffect, useCallback } from 'react'
import { useSimStore, SIM_STEPS, GEO_SCENES, type Particle } from '@/store/simulation'

const SCENE_COLORS: Record<string, { ground: string; sky: string[]; building: string }> = {
  industrial: { ground: '#2d1f0e', sky: ['#1a1f2e', '#2a2035', '#3d2535'], building: '#4a3f35' },
  urban: { ground: '#252530', sky: ['#1a1f2e', '#252540', '#353050'], building: '#3a3a4a' },
  forest: { ground: '#1a2e1a', sky: ['#1a1f2e', '#1a2530', '#1a3030'], building: '#2a3a2a' },
  lake: { ground: '#1a2535', sky: ['#1a1f2e', '#1a2540', '#1a3060'], building: '#2a3545' },
}

const PARTICLE_COLORS: Record<string, string> = {
  so2: '#ff6b35',
  nox: '#ff9f43',
  h2o: '#7bb8ff',
  h2so4: '#e74c3c',
  hno3: '#4a9eff',
  smoke: '#888888',
  rain: '#8fb8d4',
  spark: '#c8e64a',
}

function createParticle(
  canvas: HTMLCanvasElement,
  step: number,
  type: Particle['type'],
  existing?: Partial<Particle>
): Particle {
  const w = canvas.width
  const h = canvas.height
  
  const defaults: Record<number, Partial<Particle>> = {
    0: { x: w * 0.3 + Math.random() * 60, y: h * 0.65, vx: (Math.random() - 0.3) * 1.5, vy: -1 - Math.random() * 2, size: 3 + Math.random() * 3 },
    1: { x: w * 0.2 + Math.random() * w * 0.6, y: h * 0.3 + Math.random() * h * 0.2, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 0.5, size: 2 + Math.random() * 2 },
    2: { x: w * 0.3 + Math.random() * w * 0.4, y: h * 0.2 + Math.random() * h * 0.15, vx: (Math.random() - 0.5) * 1, vy: (Math.random() - 0.5) * 0.3, size: 4 + Math.random() * 3 },
    3: { x: Math.random() * w, y: h * 0.15 + Math.random() * 20, vx: (Math.random() - 0.5) * 0.5, vy: 2 + Math.random() * 4, size: 2 + Math.random() * 2 },
    4: { x: Math.random() * w, y: h * 0.7 + Math.random() * h * 0.2, vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.2, size: 3 + Math.random() * 4 },
  }

  const d = defaults[step] || defaults[0]
  
  return {
    x: existing?.x ?? d.x ?? 0,
    y: existing?.y ?? d.y ?? 0,
    vx: existing?.vx ?? d.vx ?? 0,
    vy: existing?.vy ?? d.vy ?? 0,
    size: existing?.size ?? d.size ?? 3,
    color: PARTICLE_COLORS[type] || '#ffffff',
    alpha: existing?.alpha ?? 0.8,
    type,
    life: existing?.life ?? 0,
    maxLife: existing?.maxLife ?? (100 + Math.random() * 150),
  }
}

export default function SimulationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const frameRef = useRef(0)
  const stepTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const animRef = useRef<number>(0)

  const { currentStep, isPlaying, selectedScene, nextStep, totalSteps } = useSimStore()

  const spawnParticles = useCallback((canvas: HTMLCanvasElement, step: number) => {
    const particles = particlesRef.current
    const count = 8 + Math.floor(Math.random() * 5)
    
    for (let i = 0; i < count; i++) {
      let type: Particle['type'] = 'smoke'
      
      switch (step) {
        case 0:
          type = Math.random() > 0.4 ? 'so2' : 'nox'
          if (Math.random() > 0.7) type = 'smoke'
          break
        case 1:
          type = Math.random() > 0.5 ? 'so2' : 'nox'
          break
        case 2:
          type = Math.random() > 0.5 ? 'spark' : (Math.random() > 0.5 ? 'h2o' : 'so2')
          break
        case 3:
          type = Math.random() > 0.5 ? 'h2so4' : 'hno3'
          if (Math.random() > 0.6) type = 'rain'
          break
        case 4:
          type = Math.random() > 0.5 ? 'rain' : 'h2so4'
          break
      }

      particles.push(createParticle(canvas, step, type))
    }
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const resize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resize()
    window.addEventListener('resize', resize)

    const ctx = canvas.getContext('2d')!
    let lastTime = 0
    let spawnAccum = 0

    const drawBackground = (step: number, scene: string) => {
      const colors = SCENE_COLORS[scene] || SCENE_COLORS.industrial
      const w = canvas.width
      const h = canvas.height

      const skyGrad = ctx.createLinearGradient(0, 0, 0, h)
      const darkness = Math.min(step * 0.08, 0.4)
      skyGrad.addColorStop(0, colors.sky[0])
      skyGrad.addColorStop(0.4, colors.sky[1])
      skyGrad.addColorStop(0.7, colors.sky[2])
      skyGrad.addColorStop(1, colors.ground)
      ctx.fillStyle = skyGrad
      ctx.fillRect(0, 0, w, h)

      if (step >= 3) {
        ctx.fillStyle = `rgba(139, 0, 0, ${0.05 + step * 0.02})`
        ctx.fillRect(0, 0, w, h)
      }

      const groundY = h * 0.7
      const groundGrad = ctx.createLinearGradient(0, groundY, 0, h)
      groundGrad.addColorStop(0, colors.ground)
      groundGrad.addColorStop(1, '#0a0a0a')
      ctx.fillStyle = groundGrad
      ctx.fillRect(0, groundY, w, h - groundY)

      if (step >= 4) {
        const acidGrad = ctx.createLinearGradient(0, groundY, 0, h)
        acidGrad.addColorStop(0, 'rgba(200, 60, 20, 0.15)')
        acidGrad.addColorStop(1, 'rgba(200, 60, 20, 0.05)')
        ctx.fillStyle = acidGrad
        ctx.fillRect(0, groundY, w, h - groundY)
      }
    }

    const drawClouds = (step: number, time: number) => {
      const w = canvas.width
      const h = canvas.height
      const cloudY = h * 0.15
      const darkness = Math.min(0.2 + step * 0.12, 0.8)
      
      for (let i = 0; i < 5; i++) {
        const cx = (w * 0.15) + (i * w * 0.18) + Math.sin(time * 0.0003 + i) * 20
        const cy = cloudY + Math.sin(time * 0.0005 + i * 2) * 10
        const rx = 80 + i * 15
        const ry = 30 + i * 5

        ctx.beginPath()
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
        const alpha = 0.3 + darkness * 0.4
        if (step >= 2) {
          ctx.fillStyle = `rgba(80, 70, 60, ${alpha})`
        } else {
          ctx.fillStyle = `rgba(150, 160, 180, ${alpha})`
        }
        ctx.fill()

        ctx.beginPath()
        ctx.ellipse(cx + 40, cy - 10, rx * 0.7, ry * 0.8, 0, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(100, 95, 85, ${alpha * 0.7})`
        ctx.fill()
      }
    }

    const drawFactory = (step: number, time: number) => {
      const w = canvas.width
      const h = canvas.height
      const baseY = h * 0.7

      ctx.fillStyle = '#3a3530'
      ctx.fillRect(w * 0.2, baseY - h * 0.2, w * 0.08, h * 0.2)
      ctx.fillRect(w * 0.22, baseY - h * 0.35, w * 0.03, h * 0.15)
      ctx.fillRect(w * 0.35, baseY - h * 0.15, w * 0.06, h * 0.15)
      ctx.fillRect(w * 0.36, baseY - h * 0.28, w * 0.025, h * 0.13)

      if (step < 3) {
        const smokeAlpha = 0.15 + Math.sin(time * 0.002) * 0.05
        for (let i = 0; i < 3; i++) {
          const sx = w * 0.235 + i * 3
          const sy = baseY - h * 0.35 - i * 15 - Math.sin(time * 0.003 + i) * 10
          ctx.beginPath()
          ctx.arc(sx, sy, 8 + i * 5, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(120, 120, 120, ${smokeAlpha})`
          ctx.fill()
        }
        for (let i = 0; i < 3; i++) {
          const sx = w * 0.3725 + i * 3
          const sy = baseY - h * 0.28 - i * 12 - Math.sin(time * 0.0025 + i) * 8
          ctx.beginPath()
          ctx.arc(sx, sy, 6 + i * 4, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(120, 120, 120, ${smokeAlpha * 0.8})`
          ctx.fill()
        }
      }

      if (step >= 0 && step < 4) {
        const glowAlpha = 0.3 + Math.sin(time * 0.005) * 0.1
        ctx.fillStyle = `rgba(255, 107, 53, ${glowAlpha})`
        ctx.fillRect(w * 0.22, baseY - h * 0.2, w * 0.03, 4)
        ctx.fillRect(w * 0.36, baseY - h * 0.15, w * 0.02, 3)
      }
    }

    const drawScene = (scene: string, step: number, time: number) => {
      const w = canvas.width
      const h = canvas.height
      const baseY = h * 0.7

      switch (scene) {
        case 'forest': {
          const treePositions = [0.1, 0.2, 0.45, 0.55, 0.7, 0.8, 0.9]
          treePositions.forEach((pos, i) => {
            const tx = w * pos
            const treeH = 60 + (i % 3) * 20
            const sway = Math.sin(time * 0.001 + i) * 2
            ctx.fillStyle = '#3d2e1a'
            ctx.fillRect(tx - 3, baseY - treeH * 0.4, 6, treeH * 0.4)
            
            const healthFactor = step >= 4 ? 0.5 : 1
            const green = Math.floor(100 + (i % 3) * 30 * healthFactor)
            ctx.beginPath()
            ctx.moveTo(tx - 20 + sway, baseY - treeH * 0.4)
            ctx.lineTo(tx + sway, baseY - treeH)
            ctx.lineTo(tx + 20 + sway, baseY - treeH * 0.4)
            ctx.fillStyle = step >= 4 ? `rgb(80, ${green - 40}, 30)` : `rgb(30, ${green}, 40)`
            ctx.fill()
          })
          break
        }
        case 'lake': {
          const waterY = baseY + 20
          const waterGrad = ctx.createLinearGradient(0, waterY, 0, h)
          const acidLevel = step >= 3 ? 0.2 + step * 0.05 : 0
          waterGrad.addColorStop(0, `rgba(74, 158, 255, ${0.3 - acidLevel})`)
          waterGrad.addColorStop(0.5, `rgba(40, 100, 180, ${0.4 - acidLevel})`)
          waterGrad.addColorStop(1, `rgba(20, 50, 100, 0.5)`)
          ctx.fillStyle = waterGrad
          ctx.fillRect(w * 0.1, waterY, w * 0.8, h - waterY - 20)
          
          for (let i = 0; i < 3; i++) {
            const rx = w * 0.2 + i * w * 0.25
            const ry = waterY + 10 + Math.sin(time * 0.002 + i) * 3
            ctx.beginPath()
            ctx.ellipse(rx, ry, 30, 3, 0, 0, Math.PI * 2)
            ctx.strokeStyle = `rgba(255, 255, 255, 0.1)`
            ctx.stroke()
          }
          break
        }
        case 'urban': {
          const buildings = [
            { x: 0.15, w: 0.06, h: 0.15 },
            { x: 0.25, w: 0.04, h: 0.22 },
            { x: 0.5, w: 0.07, h: 0.18 },
            { x: 0.6, w: 0.05, h: 0.25 },
            { x: 0.75, w: 0.06, h: 0.2 },
            { x: 0.85, w: 0.04, h: 0.16 },
          ]
          buildings.forEach((b) => {
            ctx.fillStyle = '#2a2a3a'
            ctx.fillRect(w * b.x, baseY - h * b.h, w * b.w, h * b.h)
            
            for (let row = 0; row < 4; row++) {
              for (let col = 0; col < 3; col++) {
                const wx = w * b.x + 4 + col * (w * b.w / 3.5)
                const wy = baseY - h * b.h + 8 + row * (h * b.h / 5)
                const on = Math.sin(time * 0.001 + row + col + b.x * 10) > 0
                if (on) {
                  ctx.fillStyle = 'rgba(255, 220, 100, 0.6)'
                  ctx.fillRect(wx, wy, 3, 3)
                }
              }
            }
          })
          break
        }
        default:
          break
      }
    }

    const updateAndDrawParticles = (time: number) => {
      const particles = particlesRef.current
      const w = canvas.width
      const h = canvas.height
      const playing = useSimStore.getState().isPlaying

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.life++
        
        if (playing) {
          p.x += p.vx
          p.y += p.vy

          switch (p.type) {
            case 'so2':
            case 'nox':
            case 'smoke':
              p.vy -= 0.01
              p.vx += (Math.random() - 0.5) * 0.1
              break
            case 'rain':
            case 'h2so4':
            case 'hno3':
              p.vy += 0.05
              p.vx *= 0.99
              break
            case 'spark':
              p.vx += (Math.random() - 0.5) * 0.3
              p.vy += (Math.random() - 0.5) * 0.3
              break
            case 'h2o':
              p.vx += (Math.random() - 0.5) * 0.05
              p.vy += Math.sin(time * 0.003 + i) * 0.02
              break
          }

          p.alpha = Math.max(0, 0.8 * (1 - p.life / p.maxLife))
        } else {
          p.life -= 0.8
        }

        if (p.life >= p.maxLife || p.x < -50 || p.x > w + 50 || p.y < -50 || p.y > h + 50) {
          particles.splice(i, 1)
          continue
        }

        ctx.save()
        ctx.globalAlpha = p.alpha

        if (p.type === 'rain') {
          ctx.strokeStyle = p.color
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(p.x + p.vx * 2, p.y + p.vy * 2)
          ctx.stroke()
        } else if (p.type === 'spark') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2)
          grad.addColorStop(0, p.color)
          grad.addColorStop(1, 'transparent')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2)
          ctx.fill()
        } else {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
          grad.addColorStop(0, p.color)
          grad.addColorStop(0.6, p.color + '88')
          grad.addColorStop(1, 'transparent')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
          ctx.fill()
        }

        if (p.type === 'so2' || p.type === 'nox' || p.type === 'h2so4' || p.type === 'hno3') {
          ctx.fillStyle = '#ffffff'
          ctx.font = `${Math.max(8, p.size)}px 'Noto Sans SC'`
          ctx.textAlign = 'center'
          ctx.globalAlpha = p.alpha * 0.8
          const label = p.type === 'so2' ? 'SO₂' : p.type === 'nox' ? 'NOx' : p.type === 'h2so4' ? 'H₂SO₄' : 'HNO₃'
          ctx.fillText(label, p.x, p.y - p.size - 2)
        }

        ctx.restore()
      }
    }

    const animate = (time: number) => {
      const dt = time - lastTime
      lastTime = time
      frameRef.current++

      const step = useSimStore.getState().currentStep
      const scene = useSimStore.getState().selectedScene
      const playing = useSimStore.getState().isPlaying

      ctx.clearRect(0, 0, canvas.width, canvas.height)
      
      drawBackground(step, scene)
      drawFactory(step, time)
      drawScene(scene, step, time)
      drawClouds(step, time)
      
      if (playing) {
        spawnAccum += dt
        if (spawnAccum > 80) {
          spawnParticles(canvas, step)
          spawnAccum = 0
        }
      } else {
        spawnAccum = 0
      }
      
      if (particlesRef.current.length > 300) {
        particlesRef.current = particlesRef.current.slice(-250)
      }

      updateAndDrawParticles(time)
      
      animRef.current = requestAnimationFrame(animate)
    }

    animRef.current = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(animRef.current)
    }
  }, [spawnParticles])

  useEffect(() => {
    particlesRef.current = []
  }, [currentStep, isPlaying])

  useEffect(() => {
    if (isPlaying) {
      stepTimerRef.current = setTimeout(() => {
        const { currentStep, totalSteps } = useSimStore.getState()
        if (currentStep < totalSteps - 1) {
          nextStep()
        } else {
          useSimStore.getState().setPlaying(false)
        }
      }, 4000)
    }

    return () => {
      if (stepTimerRef.current) clearTimeout(stepTimerRef.current)
    }
  }, [currentStep, isPlaying, nextStep, totalSteps])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full"
      style={{ zIndex: 0 }}
    />
  )
}
