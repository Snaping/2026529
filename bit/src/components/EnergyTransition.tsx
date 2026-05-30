import { useRef, useEffect, useCallback } from 'react'
import { useQuantumStore } from '@/store/quantumStore'

const ENERGY_LEVELS = [
  { n: 1, energy: -13.6, label: 'n=1' },
  { n: 2, energy: -3.4, label: 'n=2' },
  { n: 3, energy: -1.51, label: 'n=3' },
  { n: 4, energy: -0.85, label: 'n=4' },
  { n: 5, energy: -0.54, label: 'n=5' },
  { n: 6, energy: -0.38, label: 'n=6' },
]

function energyToColor(deltaE: number): string {
  const wavelength = 1240 / deltaE
  if (wavelength < 380) return '#8b00ff'
  if (wavelength < 440) return '#4400ff'
  if (wavelength < 490) return '#0044ff'
  if (wavelength < 510) return '#00ff44'
  if (wavelength < 580) return '#ffff00'
  if (wavelength < 645) return '#ff8800'
  if (wavelength < 780) return '#ff0000'
  return '#880000'
}

export default function EnergyTransition() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animRef = useRef<number>(0)
  const timeRef = useRef(0)
  const photonParticles = useRef<Array<{ x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number }>>([])
  const sparkles = useRef<Array<{ x: number; y: number; life: number; maxLife: number; color: string }>>([])
  const { transitionFrom, transitionTo, transitionType, isAutoPlaying } = useQuantumStore()

  const draw = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => {
    ctx.clearRect(0, 0, w, h)

    const padding = 60
    const levelAreaX = padding
    const levelAreaW = 200
    const animAreaX = levelAreaX + levelAreaW + 60
    const animAreaW = w - animAreaX - padding - 200
    const animAreaCenterX = animAreaX + animAreaW / 2
    const topY = padding + 40
    const bottomY = h - padding - 80

    const minE = ENERGY_LEVELS[0].energy
    const maxE = ENERGY_LEVELS[5].energy
    const eRange = maxE - minE

    const eToY = (e: number) => bottomY - ((e - minE) / eRange) * (bottomY - topY)

    ctx.fillStyle = 'rgba(0,0,0,0.02)'
    ctx.fillRect(0, 0, w, h)

    for (let i = 0; i < 30; i++) {
      const sx = ((i * 137.5 + t * 0.01) % w)
      const sy = ((i * 97.3 + t * 0.007) % h)
      const sAlpha = 0.1 + 0.1 * Math.sin(t * 0.002 + i)
      ctx.fillStyle = `rgba(0,212,255,${sAlpha})`
      ctx.beginPath()
      ctx.arc(sx, sy, 0.5, 0, Math.PI * 2)
      ctx.fill()
    }

    for (const level of ENERGY_LEVELS) {
      const y = eToY(level.energy)
      const isInvolved = level.n === transitionFrom || level.n === transitionTo

      ctx.strokeStyle = isInvolved ? 'rgba(0,212,255,0.9)' : 'rgba(0,212,255,0.25)'
      ctx.lineWidth = isInvolved ? 2.5 : 1
      ctx.beginPath()
      ctx.moveTo(levelAreaX, y)
      ctx.lineTo(levelAreaX + levelAreaW, y)
      ctx.stroke()

      if (isInvolved) {
        ctx.shadowColor = '#00d4ff'
        ctx.shadowBlur = 12
        ctx.strokeStyle = 'rgba(0,212,255,0.5)'
        ctx.beginPath()
        ctx.moveTo(levelAreaX, y)
        ctx.lineTo(levelAreaX + levelAreaW, y)
        ctx.stroke()
        ctx.shadowBlur = 0
      }

      ctx.fillStyle = isInvolved ? '#00d4ff' : 'rgba(200,200,200,0.6)'
      ctx.font = isInvolved ? 'bold 13px "Orbitron"' : '12px "Orbitron"'
      ctx.textAlign = 'right'
      ctx.fillText(level.label, levelAreaX - 10, y + 4)

      ctx.fillStyle = isInvolved ? 'rgba(0,212,255,0.7)' : 'rgba(200,200,200,0.4)'
      ctx.font = '11px "Noto Sans SC"'
      ctx.textAlign = 'left'
      ctx.fillText(`${level.energy} eV`, levelAreaX + levelAreaW + 8, y + 4)
    }

    ctx.fillStyle = 'rgba(200,200,200,0.4)'
    ctx.font = '12px "Noto Sans SC"'
    ctx.textAlign = 'center'
    ctx.fillText('能级 (eV)', levelAreaX + levelAreaW / 2, topY - 15)

    const fromLevel = ENERGY_LEVELS.find((l) => l.n === transitionFrom)!
    const toLevel = ENERGY_LEVELS.find((l) => l.n === transitionTo)!
    const fromY = eToY(fromLevel.energy)
    const toY = eToY(toLevel.energy)

    const cycleDuration = 4000
    const cycle = (t % cycleDuration) / cycleDuration

    let electronY: number
    let photonPhase: number
    let showPhoton = false

    if (!isAutoPlaying) {
      electronY = fromY
      photonPhase = 0
    } else if (transitionType === 'emission') {
      if (cycle < 0.3) {
        const p = cycle / 0.3
        electronY = fromY
        photonPhase = 0
      } else if (cycle < 0.5) {
        const p = (cycle - 0.3) / 0.2
        const eased = p * p * (3 - 2 * p)
        electronY = fromY + (toY - fromY) * eased
        photonPhase = 0
      } else if (cycle < 0.9) {
        electronY = toY
        photonPhase = (cycle - 0.5) / 0.4
        showPhoton = true
      } else {
        electronY = toY
        photonPhase = 1
      }
    } else {
      if (cycle < 0.3) {
        electronY = fromY
        photonPhase = 0
        showPhoton = true
      } else if (cycle < 0.5) {
        electronY = fromY
        photonPhase = (cycle - 0.3) / 0.2
        showPhoton = true
      } else if (cycle < 0.7) {
        const p = (cycle - 0.5) / 0.2
        const eased = p * p * (3 - 2 * p)
        electronY = fromY + (toY - fromY) * eased
        photonPhase = 1
      } else {
        electronY = toY
        photonPhase = 1
      }
    }

    const electronX = animAreaCenterX

    ctx.save()
    const gradient = ctx.createRadialGradient(electronX, electronY, 0, electronX, electronY, 20)
    gradient.addColorStop(0, 'rgba(0,212,255,0.8)')
    gradient.addColorStop(0.3, 'rgba(0,212,255,0.3)')
    gradient.addColorStop(1, 'rgba(0,212,255,0)')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(electronX, electronY, 20, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#00d4ff'
    ctx.shadowColor = '#00d4ff'
    ctx.shadowBlur = 15
    ctx.beginPath()
    ctx.arc(electronX, electronY, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.shadowBlur = 0

    const orbitRadius = 12 + 3 * Math.sin(t * 0.005)
    for (let i = 0; i < 3; i++) {
      const angle = (t * 0.003) + (i * Math.PI * 2 / 3)
      const ox = electronX + orbitRadius * Math.cos(angle)
      const oy = electronY + orbitRadius * Math.sin(angle)
      ctx.fillStyle = `rgba(0,212,255,${0.3 + 0.2 * Math.sin(t * 0.004 + i)})`
      ctx.beginPath()
      ctx.arc(ox, oy, 2, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()

    ctx.strokeStyle = 'rgba(0,212,255,0.15)'
    ctx.lineWidth = 1
    ctx.setLineDash([4, 4])
    ctx.beginPath()
    ctx.moveTo(electronX - 60, fromY)
    ctx.lineTo(electronX + 60, fromY)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(electronX - 60, toY)
    ctx.lineTo(electronX + 60, toY)
    ctx.stroke()
    ctx.setLineDash([])

    if (showPhoton) {
      const deltaE = Math.abs(fromLevel.energy - toLevel.energy)
      const color = energyToColor(deltaE)
      const direction = transitionType === 'emission' ? 1 : -1

      const photonStartX = electronX + (transitionType === 'emission' ? 20 : -80 * photonPhase - 20)
      const photonEndX = electronX + (transitionType === 'emission' ? 80 * photonPhase + 20 : -20)
      const photonY = (fromY + toY) / 2

      ctx.save()
      ctx.strokeStyle = color
      ctx.lineWidth = 2.5
      ctx.shadowColor = color
      ctx.shadowBlur = 10
      ctx.beginPath()

      const waveAmplitude = 10
      const waveFreq = 0.08
      for (let x = photonStartX; x <= photonEndX; x += 1) {
        const progress = (x - photonStartX) / (photonEndX - photonStartX || 1)
        const fade = Math.sin(progress * Math.PI)
        const yOff = waveAmplitude * Math.sin((x - t * 0.1 * direction) * waveFreq) * fade
        if (x === photonStartX) {
          ctx.moveTo(x, photonY + yOff)
        } else {
          ctx.lineTo(x, photonY + yOff)
        }
      }
      ctx.stroke()
      ctx.shadowBlur = 0

      const photonLabelX = transitionType === 'emission' ? photonEndX + 10 : photonStartX - 10
      ctx.fillStyle = color
      ctx.font = '11px "Noto Sans SC"'
      ctx.textAlign = transitionType === 'emission' ? 'left' : 'right'
      ctx.fillText(`γ ${deltaE.toFixed(2)} eV`, photonLabelX, photonY - 15)
      ctx.font = '10px "Noto Sans SC"'
      ctx.fillStyle = `${color}aa`
      const wl = 1240 / deltaE
      ctx.fillText(`λ≈${wl.toFixed(0)}nm`, photonLabelX, photonY)
      ctx.restore()

      if (isAutoPlaying && Math.random() < 0.3) {
        photonParticles.current.push({
          x: photonEndX,
          y: photonY + (Math.random() - 0.5) * 10,
          vx: direction * (1 + Math.random() * 2),
          vy: (Math.random() - 0.5) * 1.5,
          life: 1,
          maxLife: 40 + Math.random() * 30,
          color,
          size: 1 + Math.random() * 2,
        })
      }
    }

    if (isAutoPlaying && Math.random() < 0.15) {
      sparkles.current.push({
        x: electronX + (Math.random() - 0.5) * 30,
        y: electronY + (Math.random() - 0.5) * 20,
        life: 1,
        maxLife: 20 + Math.random() * 20,
        color: '#00d4ff',
      })
    }

    photonParticles.current = photonParticles.current.filter((p) => {
      p.x += p.vx
      p.y += p.vy
      p.life -= 1 / p.maxLife
      return p.life > 0
    })

    for (const p of photonParticles.current) {
      ctx.fillStyle = p.color + Math.floor(p.life * 180).toString(16).padStart(2, '0')
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
      ctx.fill()
    }

    sparkles.current = sparkles.current.filter((s) => {
      s.life -= 1 / s.maxLife
      return s.life > 0
    })

    for (const s of sparkles.current) {
      ctx.fillStyle = `rgba(0,212,255,${s.life * 0.5})`
      ctx.beginPath()
      ctx.arc(s.x, s.y, 1.5 * s.life, 0, Math.PI * 2)
      ctx.fill()
    }

    const specY = h - padding - 50
    const specX = animAreaX
    const specW = animAreaW
    const specH = 30

    ctx.fillStyle = 'rgba(10,10,30,0.8)'
    ctx.fillRect(specX, specY, specW, specH)
    ctx.strokeStyle = 'rgba(0,212,255,0.2)'
    ctx.lineWidth = 1
    ctx.strokeRect(specX, specY, specW, specH)

    ctx.fillStyle = 'rgba(200,200,200,0.4)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.textAlign = 'center'
    ctx.fillText('光谱', specX + specW / 2, specY - 5)

    for (let i = 1; i <= 5; i++) {
      for (let j = i + 1; j <= 6; j++) {
        const de = Math.abs(ENERGY_LEVELS[i - 1].energy - ENERGY_LEVELS[j - 1].energy)
        const wl = 1240 / de
        if (wl < 100 || wl > 2000) continue
        const x = specX + ((wl - 100) / 1900) * specW
        const isCurrentLine = (i === transitionFrom && j === transitionTo) || (j === transitionFrom && i === transitionTo)
        const alpha = isCurrentLine ? 0.8 + 0.2 * Math.sin(t * 0.005) : 0.2
        const lw = isCurrentLine ? 3 : 1
        ctx.strokeStyle = energyToColor(de) + Math.floor(alpha * 255).toString(16).padStart(2, '0')
        ctx.lineWidth = lw
        ctx.beginPath()
        ctx.moveTo(x, specY)
        ctx.lineTo(x, specY + specH)
        ctx.stroke()
      }
    }

    const infoX = w - padding - 190
    const infoY = topY
    ctx.fillStyle = 'rgba(15,15,46,0.8)'
    ctx.fillRect(infoX - 10, infoY - 10, 200, 180)
    ctx.strokeStyle = 'rgba(0,212,255,0.15)'
    ctx.lineWidth = 1
    ctx.strokeRect(infoX - 10, infoY - 10, 200, 180)

    ctx.fillStyle = '#00d4ff'
    ctx.font = 'bold 13px "Orbitron"'
    ctx.textAlign = 'left'
    ctx.fillText('跃迁信息', infoX, infoY + 8)

    const deltaE = Math.abs(fromLevel.energy - toLevel.energy)
    const wl = 1240 / deltaE
    ctx.fillStyle = 'rgba(200,200,200,0.7)'
    ctx.font = '12px "Noto Sans SC"'
    ctx.fillText(`${transitionType === 'emission' ? '辐射' : '吸收'}跃迁`, infoX, infoY + 35)
    ctx.fillText(`n=${transitionFrom} → n=${transitionTo}`, infoX, infoY + 55)
    ctx.fillText(`ΔE = ${deltaE.toFixed(2)} eV`, infoX, infoY + 75)
    ctx.fillText(`λ ≈ ${wl.toFixed(1)} nm`, infoX, infoY + 95)
    ctx.fillText(`ν ≈ ${(deltaE * 2.418e14).toExponential(2)} Hz`, infoX, infoY + 115)

    const typeColor = energyToColor(deltaE)
    ctx.fillStyle = typeColor
    ctx.fillRect(infoX, infoY + 130, 20, 20)
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'
    ctx.strokeRect(infoX, infoY + 130, 20, 20)

    ctx.fillStyle = 'rgba(200,200,200,0.6)'
    ctx.font = '10px "Noto Sans SC"'
    ctx.fillText(wl < 380 ? '紫外' : wl < 780 ? '可见光' : '红外', infoX + 28, infoY + 144)
  }, [transitionFrom, transitionTo, transitionType, isAutoPlaying])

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
