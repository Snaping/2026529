import { useRef, useEffect, useCallback } from 'react'
import type { Reaction, Substance, Disturbance, GuessDirection } from '@/data/reactions'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  substanceIndex: number
  group: 'reactant' | 'product'
  size: number
  color: string
  glowColor: string
  alpha: number
  targetAlpha: number
}

interface ParticleEngineProps {
  reaction: Reaction | null
  disturbance: Disturbance | null
  resultDirection: GuessDirection | null
  showResult: boolean
}

const PARTICLE_DENSITY = 8

export default function ParticleCanvas({ reaction, disturbance, resultDirection, showResult }: ParticleEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const particlesRef = useRef<Particle[]>([])
  const animFrameRef = useRef<number>(0)
  const containerWidthRef = useRef(0)
  const containerHeightRef = useRef(0)
  const speedMultiplierRef = useRef(1)
  const targetSpeedRef = useRef(1)
  const timeRef = useRef(0)
  const reactionRef = useRef(reaction)
  const needsInitRef = useRef(false)

  reactionRef.current = reaction

  const createParticlesForSubstance = useCallback(
    (substance: Substance, index: number, group: 'reactant' | 'product', count: number, cw: number, ch: number): Particle[] => {
      const arr: Particle[] = []
      if (cw <= 0 || ch <= 0) return arr
      for (let i = 0; i < count; i++) {
        arr.push({
          x: Math.random() * cw,
          y: Math.random() * ch,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          substanceIndex: index,
          group,
          size: substance.particleSize,
          color: substance.color,
          glowColor: substance.glowColor,
          alpha: 0.9,
          targetAlpha: 0.9,
        })
      }
      return arr
    },
    []
  )

  const initParticles = useCallback(() => {
    const r = reactionRef.current
    if (!r) return
    const cw = containerWidthRef.current
    const ch = containerHeightRef.current
    if (cw <= 0 || ch <= 0) {
      needsInitRef.current = true
      return
    }
    needsInitRef.current = false
    const particles: Particle[] = []

    r.reactants.forEach((sub, i) => {
      const count = sub.moles * PARTICLE_DENSITY
      particles.push(...createParticlesForSubstance(sub, i, 'reactant', count, cw, ch))
    })

    r.products.forEach((sub, i) => {
      const count = sub.moles * PARTICLE_DENSITY
      particles.push(...createParticlesForSubstance(sub, i, 'product', count, cw, ch))
    })

    particlesRef.current = particles
  }, [createParticlesForSubstance])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const parent = canvas.parentElement
    if (!parent) return

    const resizeCanvas = () => {
      const rect = parent.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) return
      const dpr = window.devicePixelRatio || 1
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      containerWidthRef.current = rect.width
      containerHeightRef.current = rect.height
      if (needsInitRef.current) {
        initParticles()
      }
    }

    const observer = new ResizeObserver(resizeCanvas)
    observer.observe(parent)

    requestAnimationFrame(() => {
      resizeCanvas()
      initParticles()
    })

    return () => observer.disconnect()
  }, [initParticles])

  useEffect(() => {
    if (!reaction) return
    requestAnimationFrame(() => {
      initParticles()
    })
  }, [reaction, initParticles])

  useEffect(() => {
    if (!disturbance || !reaction) return

    if (disturbance.type === 'temperature') {
      targetSpeedRef.current = disturbance.description.includes('升高') ? 2.5 : 0.4
    } else {
      targetSpeedRef.current = 1
    }

    if (disturbance.type === 'concentration') {
      const isIncrease = disturbance.description.includes('增加')
      const desc = disturbance.description
      const allSubstances = [...reaction.reactants.map((s, i) => ({ s, i, g: 'reactant' as const })), ...reaction.products.map((s, i) => ({ s, i, g: 'product' as const }))]
      const found = allSubstances.find(({ s }) => desc.includes(s.formula) || desc.includes(s.name))
      if (found) {
        const { s, i, g } = found
        const count = isIncrease ? s.moles * PARTICLE_DENSITY : 0
        if (isIncrease && count > 0) {
          const cw = containerWidthRef.current
          const ch = containerHeightRef.current
          const newParticles = createParticlesForSubstance(s, i, g, count, cw, ch)
          newParticles.forEach((p) => {
            p.alpha = 0
            p.targetAlpha = 0.9
          })
          particlesRef.current.push(...newParticles)
        } else if (!isIncrease) {
          const groupParticles = particlesRef.current.filter((p) => p.group === g && p.substanceIndex === i)
          const removeCount = Math.min(s.moles * PARTICLE_DENSITY, groupParticles.length)
          for (let j = 0; j < removeCount; j++) {
            groupParticles[j].targetAlpha = 0
          }
        }
      }
    }
  }, [disturbance, reaction, createParticlesForSubstance])

  useEffect(() => {
    if (!showResult || !resultDirection || !reaction) return

    const particles = particlesRef.current
    const cw = containerWidthRef.current
    const ch = containerHeightRef.current

    if (resultDirection === 'right') {
      particles.forEach((p) => {
        if (p.group === 'reactant') {
          p.targetAlpha = 0
          p.vx += 3
        } else {
          p.targetAlpha = 0.9
        }
      })
      reaction.products.forEach((sub, i) => {
        const newP = createParticlesForSubstance(sub, i, 'product', sub.moles * PARTICLE_DENSITY, cw, ch)
        newP.forEach((p) => {
          p.alpha = 0
          p.targetAlpha = 0.9
          p.x = cw * 0.7 + Math.random() * cw * 0.2
        })
        particles.push(...newP)
      })
    } else if (resultDirection === 'left') {
      particles.forEach((p) => {
        if (p.group === 'product') {
          p.targetAlpha = 0
          p.vx -= 3
        } else {
          p.targetAlpha = 0.9
        }
      })
      reaction.reactants.forEach((sub, i) => {
        const newP = createParticlesForSubstance(sub, i, 'reactant', sub.moles * PARTICLE_DENSITY, cw, ch)
        newP.forEach((p) => {
          p.alpha = 0
          p.targetAlpha = 0.9
          p.x = cw * 0.1 + Math.random() * cw * 0.2
        })
        particles.push(...newP)
      })
    }
  }, [showResult, resultDirection, reaction, createParticlesForSubstance])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const animate = () => {
      const cw = containerWidthRef.current
      const ch = containerHeightRef.current
      if (cw <= 0 || ch <= 0) {
        animFrameRef.current = requestAnimationFrame(animate)
        return
      }

      const dpr = window.devicePixelRatio || 1
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)

      timeRef.current += 0.016
      speedMultiplierRef.current += (targetSpeedRef.current - speedMultiplierRef.current) * 0.05

      const bgGrad = ctx.createLinearGradient(0, 0, cw, ch)
      bgGrad.addColorStop(0, '#0a0e27')
      bgGrad.addColorStop(1, '#0f1538')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, cw, ch)

      const gridSpacing = 30
      ctx.strokeStyle = 'rgba(79, 195, 247, 0.06)'
      ctx.lineWidth = 0.5
      for (let x = 0; x < cw; x += gridSpacing) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x, ch)
        ctx.stroke()
      }
      for (let y = 0; y < ch; y += gridSpacing) {
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(cw, y)
        ctx.stroke()
      }

      const padding = 20
      const rx = padding
      const ry = padding
      const rw = cw - padding * 2
      const rh = ch - padding * 2

      ctx.strokeStyle = 'rgba(79, 195, 247, 0.3)'
      ctx.lineWidth = 2
      ctx.setLineDash([8, 4])
      ctx.strokeRect(rx, ry, rw, rh)
      ctx.setLineDash([])

      ctx.save()
      ctx.shadowColor = 'rgba(79, 195, 247, 0.15)'
      ctx.shadowBlur = 20
      ctx.strokeStyle = 'rgba(79, 195, 247, 0.1)'
      ctx.lineWidth = 1
      ctx.strokeRect(rx, ry, rw, rh)
      ctx.restore()

      const midX = cw / 2
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 6])
      ctx.beginPath()
      ctx.moveTo(midX, padding)
      ctx.lineTo(midX, ch - padding)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)'
      ctx.font = '11px "Noto Sans SC", sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('反应物', midX / 2, padding + 16)
      ctx.fillText('生成物', midX + midX / 2, padding + 16)

      const particles = particlesRef.current
      const speed = speedMultiplierRef.current

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]

        p.alpha += (p.targetAlpha - p.alpha) * 0.05

        if (p.alpha < 0.01 && p.targetAlpha === 0) {
          particles.splice(i, 1)
          continue
        }

        p.vx += (Math.random() - 0.5) * 0.3 * speed
        p.vy += (Math.random() - 0.5) * 0.3 * speed
        p.vx *= 0.98
        p.vy *= 0.98

        const maxSpeed = 2 * speed
        const currentSpeed = Math.sqrt(p.vx * p.vx + p.vy * p.vy)
        if (currentSpeed > maxSpeed) {
          p.vx = (p.vx / currentSpeed) * maxSpeed
          p.vy = (p.vy / currentSpeed) * maxSpeed
        }

        p.x += p.vx
        p.y += p.vy

        const margin = p.size + padding
        if (p.x < margin) { p.x = margin; p.vx = Math.abs(p.vx) }
        if (p.x > cw - margin) { p.x = cw - margin; p.vx = -Math.abs(p.vx) }
        if (p.y < margin) { p.y = margin; p.vy = Math.abs(p.vy) }
        if (p.y > ch - margin) { p.y = ch - margin; p.vy = -Math.abs(p.vy) }

        ctx.save()
        ctx.globalAlpha = p.alpha

        ctx.shadowColor = p.glowColor
        ctx.shadowBlur = p.size * 2

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size)
        grad.addColorStop(0, p.color)
        grad.addColorStop(0.6, p.color)
        grad.addColorStop(1, 'transparent')
        ctx.fillStyle = grad

        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
        ctx.fill()

        ctx.globalAlpha = p.alpha * 0.5
        ctx.shadowBlur = 0
        ctx.strokeStyle = p.color
        ctx.lineWidth = 0.5
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2)
        ctx.stroke()

        ctx.restore()
      }

      animFrameRef.current = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animFrameRef.current)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded-2xl"
      style={{ display: 'block' }}
    />
  )
}
