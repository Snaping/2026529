interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
}

const particles: Particle[] = []
const MAX_PARTICLES = 120

export function updateAndDrawParticles(
  ctx: CanvasRenderingContext2D,
  chamberLeft: number,
  chamberRight: number,
  chamberTop: number,
  innerWaterY: number,
  turbineY: number,
  pressure: number,
  dt: number
) {
  const chamberWidth = chamberRight - chamberLeft
  const chamberCenterX = chamberLeft + chamberWidth / 2
  const airSpaceTop = chamberTop + 10
  const airSpaceBottom = innerWaterY - 5
  const airSpaceHeight = airSpaceBottom - airSpaceTop

  if (Math.abs(pressure) > 0.3 && particles.length < MAX_PARTICLES) {
    const count = Math.min(3, Math.floor(Math.abs(pressure) * 2))
    for (let i = 0; i < count; i++) {
      if (particles.length >= MAX_PARTICLES) break
      const isExhalation = pressure > 0
      particles.push({
        x: chamberCenterX + (Math.random() - 0.5) * chamberWidth * 0.6,
        y: isExhalation
          ? airSpaceBottom - Math.random() * airSpaceHeight * 0.3
          : turbineY + 30 + Math.random() * 20,
        vx: (Math.random() - 0.5) * 15,
        vy: isExhalation ? -(20 + Math.random() * 30) : (20 + Math.random() * 30),
        life: 0,
        maxLife: 1.5 + Math.random() * 1.5,
        size: 2 + Math.random() * 3,
      })
    }
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]
    p.life += dt
    if (p.life > p.maxLife) {
      particles.splice(i, 1)
      continue
    }

    p.vy += pressure * 80 * dt
    p.vx *= 0.98
    p.x += p.vx * dt
    p.y += p.vy * dt

    if (p.x < chamberLeft + 5) { p.x = chamberLeft + 5; p.vx *= -0.5 }
    if (p.x > chamberRight - 5) { p.x = chamberRight - 5; p.vx *= -0.5 }

    const lifeRatio = 1 - p.life / p.maxLife
    const alpha = lifeRatio * 0.7

    ctx.beginPath()
    ctx.arc(p.x, p.y, p.size * lifeRatio, 0, Math.PI * 2)
    ctx.fillStyle = `rgba(200, 230, 255, ${alpha})`
    ctx.fill()

    if (lifeRatio > 0.3) {
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * lifeRatio * 1.8, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(100, 200, 255, ${alpha * 0.2})`
      ctx.fill()
    }
  }

  if (Math.abs(pressure) > 0.5) {
    const arrowDir = pressure > 0 ? -1 : 1
    const arrowX = chamberCenterX
    const arrowStartY = airSpaceTop + airSpaceHeight * 0.3
    const arrowEndY = arrowStartY + arrowDir * 40

    ctx.beginPath()
    ctx.moveTo(arrowX, arrowStartY)
    ctx.lineTo(arrowX, arrowEndY)
    ctx.strokeStyle = `rgba(0, 229, 160, ${Math.min(Math.abs(pressure) * 0.3, 0.8)})`
    ctx.lineWidth = 3
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(arrowX - 8, arrowEndY - arrowDir * 10)
    ctx.lineTo(arrowX, arrowEndY)
    ctx.lineTo(arrowX + 8, arrowEndY - arrowDir * 10)
    ctx.strokeStyle = `rgba(0, 229, 160, ${Math.min(Math.abs(pressure) * 0.3, 0.8)})`
    ctx.lineWidth = 3
    ctx.stroke()
  }
}

export function resetParticles() {
  particles.length = 0
}
