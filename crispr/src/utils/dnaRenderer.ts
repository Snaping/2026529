export interface Base {
  letter: string
  color: string
  complement: string
  complementColor: string
}

export const BASE_PAIRS: { [key: string]: { color: string; comp: string; compColor: string } } = {
  A: { color: '#4da6ff', comp: 'T', compColor: '#ff6b35' },
  T: { color: '#ff6b35', comp: 'A', compColor: '#4da6ff' },
  G: { color: '#00ffc8', comp: 'C', compColor: '#ffdd00' },
  C: { color: '#ffdd00', comp: 'G', compColor: '#00ffc8' },
}

export const DNA_SEQUENCE = 'ATGCGATCCGATCGTAGCGATCGAATGGCTAGCATCG'
export const PAM_POSITION = DNA_SEQUENCE.indexOf('GG')
export const TARGET_START = Math.max(0, PAM_POSITION - 20)
export const TARGET_END = PAM_POSITION + 3

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  color: string
  life: number
  maxLife: number
}

export class CRISPRRenderer {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private width: number = 0
  private height: number = 0
  private particles: Particle[] = []
  private bgParticles: Particle[] = []
  private dpr: number = 1
  private time: number = 0
  private flashOpacity: number = 0
  private cutOffset: number = 0

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D not supported')
    this.ctx = ctx
    this.dpr = window.devicePixelRatio || 1
    this.resize()
    this.initBgParticles()
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect()
    this.width = rect.width
    this.height = rect.height
    this.canvas.width = rect.width * this.dpr
    this.canvas.height = rect.height * this.dpr
    this.ctx.scale(this.dpr, this.dpr)
    this.initBgParticles()
  }

  private initBgParticles() {
    this.bgParticles = []
    const count = Math.floor((this.width * this.height) / 8000)
    for (let i = 0; i < count; i++) {
      this.bgParticles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        size: Math.random() * 2 + 0.5,
        opacity: Math.random() * 0.4 + 0.1,
        color: ['#00ffc8', '#4da6ff', '#ff6b35', '#ffdd00'][Math.floor(Math.random() * 4)],
        life: Infinity,
        maxLife: Infinity,
      })
    }
  }

  destroy() {
    this.particles = []
    this.bgParticles = []
  }

  render(
    stage: string,
    stageProgress: number,
    deltaTime: number,
    speed: number
  ) {
    this.time += deltaTime * speed
    const ctx = this.ctx
    ctx.clearRect(0, 0, this.width, this.height)
    this.drawBackground(ctx)
    this.updateBgParticles(ctx, deltaTime)

    const centerY = this.height * 0.48
    const helixRadius = Math.min(40, this.height * 0.06)
    const baseSpacing = Math.min(28, this.width / 50)
    const startX = this.width * 0.08

    switch (stage) {
      case 'IDLE':
        break
      case 'SCANNING':
        this.drawScanning(ctx, centerY, helixRadius, baseSpacing, startX, stageProgress)
        break
      case 'PAM_RECOGNIZED':
        this.drawPAMRecognized(ctx, centerY, helixRadius, baseSpacing, startX, stageProgress)
        break
      case 'UNWINDING':
        this.drawUnwinding(ctx, centerY, helixRadius, baseSpacing, startX, stageProgress)
        break
      case 'RNA_PAIRING':
        this.drawRNAPairing(ctx, centerY, helixRadius, baseSpacing, startX, stageProgress)
        break
      case 'CLEAVING':
        this.drawCleaving(ctx, centerY, helixRadius, baseSpacing, startX, stageProgress)
        break
      case 'COMPLETED':
        this.drawCompleted(ctx, centerY, helixRadius, baseSpacing, startX, stageProgress)
        break
    }

    this.updateParticles(ctx, deltaTime)
    if (this.flashOpacity > 0) {
      ctx.fillStyle = `rgba(255, 255, 255, ${this.flashOpacity})`
      ctx.fillRect(0, 0, this.width, this.height)
      this.flashOpacity -= deltaTime * 0.003
    }
  }

  private drawBackground(ctx: CanvasRenderingContext2D) {
    const grd = ctx.createRadialGradient(
      this.width / 2, this.height / 2, 0,
      this.width / 2, this.height / 2, this.width * 0.7
    )
    grd.addColorStop(0, '#0f1540')
    grd.addColorStop(0.5, '#0a0e27')
    grd.addColorStop(1, '#060918')
    ctx.fillStyle = grd
    ctx.fillRect(0, 0, this.width, this.height)
  }

  private updateBgParticles(ctx: CanvasRenderingContext2D, dt: number) {
    for (const p of this.bgParticles) {
      p.x += p.vx * dt * 0.06
      p.y += p.vy * dt * 0.06
      if (p.x < 0) p.x = this.width
      if (p.x > this.width) p.x = 0
      if (p.y < 0) p.y = this.height
      if (p.y > this.height) p.y = 0
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fillStyle = p.color
      ctx.globalAlpha = p.opacity * (0.5 + 0.5 * Math.sin(this.time * 0.002 + p.x * 0.01))
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  private getHelixPoint(
    index: number,
    centerY: number,
    radius: number,
    spacing: number,
    startX: number,
    offset: number = 0
  ): { x: number; y1: number; y2: number; angle: number } {
    const angle = index * 0.35 + this.time * 0.0005 + offset
    const x = startX + index * spacing
    const y1 = centerY + Math.sin(angle) * radius
    const y2 = centerY + Math.sin(angle + Math.PI) * radius
    return { x, y1, y2, angle }
  }

  private drawBasePair(
    ctx: CanvasRenderingContext2D,
    x: number, y1: number, y2: number,
    base: string, angle: number,
    highlight: boolean = false,
    unwound: boolean = false,
    unwoundAmount: number = 0,
    rnaBase: string | null = null
  ) {
    const bp = BASE_PAIRS[base]
    if (!bp) return

    const depthFactor = (Math.cos(angle) + 1) / 2
    const lineWidth = 1.5 + depthFactor * 1.5

    if (unwound && unwoundAmount > 0) {
      const spread = unwoundAmount * 50
      const uy1 = y1 - spread
      const uy2 = y2 + spread

      ctx.strokeStyle = bp.color
      ctx.lineWidth = lineWidth
      ctx.globalAlpha = 0.8
      ctx.beginPath()
      ctx.moveTo(x, uy1)
      ctx.lineTo(x, centerY(y1, y2))
      ctx.stroke()

      ctx.strokeStyle = bp.compColor
      ctx.beginPath()
      ctx.moveTo(x, centerY(y1, y2))
      ctx.lineTo(x, uy2)
      ctx.stroke()
      ctx.globalAlpha = 1

      this.drawBaseCircle(ctx, x, uy1, bp.color, base, highlight)
      this.drawBaseCircle(ctx, x, uy2, bp.compColor, bp.comp, highlight)

      if (rnaBase) {
        const rnaY = uy1 + 16
        const rnaBp = BASE_PAIRS[rnaBase]
        if (rnaBp) {
          this.drawBaseCircle(ctx, x, rnaY, '#4da6ff', rnaBase, false, true)
          ctx.strokeStyle = 'rgba(77, 166, 255, 0.4)'
          ctx.lineWidth = 1
          ctx.setLineDash([3, 3])
          ctx.beginPath()
          ctx.moveTo(x, uy1 + 8)
          ctx.lineTo(x, rnaY - 8)
          ctx.stroke()
          ctx.setLineDash([])
        }
      }
      return
    }

    if (highlight) {
      ctx.shadowColor = '#ffdd00'
      ctx.shadowBlur = 15
    }

    const gradient = ctx.createLinearGradient(x, y1, x, y2)
    gradient.addColorStop(0, bp.color)
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.15)')
    gradient.addColorStop(1, bp.compColor)

    ctx.strokeStyle = gradient
    ctx.lineWidth = lineWidth
    ctx.globalAlpha = 0.6 + depthFactor * 0.4
    ctx.beginPath()
    ctx.moveTo(x, y1)
    ctx.lineTo(x, y2)
    ctx.stroke()
    ctx.globalAlpha = 1

    this.drawBaseCircle(ctx, x, y1, bp.color, base, highlight)
    this.drawBaseCircle(ctx, x, y2, bp.compColor, bp.comp, highlight)

    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
  }

  private drawBaseCircle(
    ctx: CanvasRenderingContext2D,
    x: number, y: number,
    color: string, letter: string,
    highlight: boolean = false,
    isRna: boolean = false
  ) {
    const radius = highlight ? 9 : 7
    if (highlight) {
      ctx.shadowColor = color
      ctx.shadowBlur = 20
    }
    ctx.beginPath()
    ctx.arc(x, y, radius, 0, Math.PI * 2)
    if (isRna) {
      ctx.fillStyle = 'rgba(77, 166, 255, 0.3)'
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.fill()
      ctx.stroke()
    } else {
      ctx.fillStyle = color
      ctx.fill()
    }
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0

    ctx.fillStyle = isRna ? color : (highlight ? '#000' : '#0a0e27')
    ctx.font = `bold ${highlight ? 10 : 8}px Orbitron, monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(letter, x, y + 0.5)
  }

  private drawBackbone(
    ctx: CanvasRenderingContext2D,
    points: { x: number; y: number }[],
    color: string,
    glowColor: string
  ) {
    if (points.length < 2) return
    ctx.shadowColor = glowColor
    ctx.shadowBlur = 8
    ctx.strokeStyle = color
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(points[0].x, points[0].y)
    for (let i = 1; i < points.length; i++) {
      const prev = points[i - 1]
      const curr = points[i]
      const cpx = (prev.x + curr.x) / 2
      ctx.quadraticCurveTo(prev.x, prev.y, cpx, (prev.y + curr.y) / 2)
    }
    const last = points[points.length - 1]
    ctx.lineTo(last.x, last.y)
    ctx.stroke()
    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
  }

  private drawCas9(
    ctx: CanvasRenderingContext2D,
    x: number, y: number,
    scale: number = 1,
    bindProgress: number = 0
  ) {
    const w = 80 * scale
    const h = 60 * scale

    ctx.save()
    ctx.translate(x, y)

    const pulseScale = 1 + Math.sin(this.time * 0.003) * 0.03
    ctx.scale(pulseScale, pulseScale)

    ctx.shadowColor = '#ff6b35'
    ctx.shadowBlur = 30

    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.7)
    gradient.addColorStop(0, 'rgba(255, 107, 53, 0.9)')
    gradient.addColorStop(0.5, 'rgba(255, 107, 53, 0.6)')
    gradient.addColorStop(0.8, 'rgba(255, 80, 30, 0.3)')
    gradient.addColorStop(1, 'rgba(255, 60, 20, 0.1)')

    ctx.beginPath()
    const squash = 1 + bindProgress * 0.3
    ctx.ellipse(0, 0, w * 0.6 * squash, h * 0.5 / squash, 0, 0, Math.PI * 2)
    ctx.fillStyle = gradient
    ctx.fill()

    ctx.shadowBlur = 0
    ctx.shadowColor = 'transparent'

    const innerGrad = ctx.createRadialGradient(-5, -5, 0, 0, 0, w * 0.4)
    innerGrad.addColorStop(0, 'rgba(255, 180, 120, 0.4)')
    innerGrad.addColorStop(1, 'rgba(255, 107, 53, 0.0)')
    ctx.beginPath()
    ctx.ellipse(-5, -5, w * 0.35, h * 0.3, -0.2, 0, Math.PI * 2)
    ctx.fillStyle = innerGrad
    ctx.fill()

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.font = `bold ${14 * scale}px Orbitron, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Cas9', 0, -4)

    if (bindProgress > 0.3) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
      ctx.font = `${8 * scale}px Orbitron, sans-serif`
      ctx.fillText('PI', w * 0.35, h * 0.15)
      ctx.fillText('HNH', -w * 0.1, h * 0.3)
      ctx.fillText('RuvC', -w * 0.35, h * 0.15)
      ctx.fillText('REC', w * 0.15, -h * 0.3)
    }

    ctx.restore()
  }

  private drawIdleDNA(
    ctx: CanvasRenderingContext2D,
    centerY: number,
    radius: number,
    spacing: number,
    startX: number
  ) {
    const topPoints: { x: number; y: number }[] = []
    const bottomPoints: { x: number; y: number }[] = []

    for (let i = 0; i < DNA_SEQUENCE.length; i++) {
      const pt = this.getHelixPoint(i, centerY, radius, spacing, startX)
      topPoints.push({ x: pt.x, y: pt.y1 })
      bottomPoints.push({ x: pt.x, y: pt.y2 })
      this.drawBasePair(ctx, pt.x, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle)
    }

    this.drawBackbone(ctx, topPoints, '#00ffc8', 'rgba(0, 255, 200, 0.3)')
    this.drawBackbone(ctx, bottomPoints, '#4da6ff', 'rgba(77, 166, 255, 0.3)')

    this.drawCas9(ctx, -100, centerY, 0.6)
  }

  private drawScanning(
    ctx: CanvasRenderingContext2D,
    centerY: number,
    radius: number,
    spacing: number,
    startX: number,
    progress: number
  ) {
    const scanIndex = progress * (DNA_SEQUENCE.length - 1)
    const cas9X = startX + scanIndex * spacing
    const topPoints: { x: number; y: number }[] = []
    const bottomPoints: { x: number; y: number }[] = []

    for (let i = 0; i < DNA_SEQUENCE.length; i++) {
      const pt = this.getHelixPoint(i, centerY, radius, spacing, startX)
      const isNearCas9 = Math.abs(i - scanIndex) < 3
      topPoints.push({ x: pt.x, y: pt.y1 })
      bottomPoints.push({ x: pt.x, y: pt.y2 })
      this.drawBasePair(ctx, pt.x, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, isNearCas9)
    }

    this.drawBackbone(ctx, topPoints, '#00ffc8', 'rgba(0, 255, 200, 0.3)')
    this.drawBackbone(ctx, bottomPoints, '#4da6ff', 'rgba(77, 166, 255, 0.3)')

    const cas9Pt = this.getHelixPoint(Math.floor(scanIndex), centerY, radius, spacing, startX)
    this.drawCas9(ctx, cas9X, centerY - radius - 40, 0.8)

    if (Math.random() < 0.3) {
      this.addScanParticle(cas9X, centerY - radius - 20)
    }
  }

  private drawPAMRecognized(
    ctx: CanvasRenderingContext2D,
    centerY: number,
    radius: number,
    spacing: number,
    startX: number,
    progress: number
  ) {
    const pamX = startX + PAM_POSITION * spacing
    const topPoints: { x: number; y: number }[] = []
    const bottomPoints: { x: number; y: number }[] = []

    for (let i = 0; i < DNA_SEQUENCE.length; i++) {
      const pt = this.getHelixPoint(i, centerY, radius, spacing, startX)
      const isPAM = i >= PAM_POSITION && i <= PAM_POSITION + 2
      topPoints.push({ x: pt.x, y: pt.y1 })
      bottomPoints.push({ x: pt.x, y: pt.y2 })
      this.drawBasePair(ctx, pt.x, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, isPAM)
    }

    this.drawBackbone(ctx, topPoints, '#00ffc8', 'rgba(0, 255, 200, 0.3)')
    this.drawBackbone(ctx, bottomPoints, '#4da6ff', 'rgba(77, 166, 255, 0.3)')

    const glowIntensity = 0.3 + Math.sin(this.time * 0.005) * 0.2
    ctx.shadowColor = '#ffdd00'
    ctx.shadowBlur = 30
    ctx.fillStyle = `rgba(255, 221, 0, ${glowIntensity})`
    ctx.fillRect(pamX - spacing, centerY - radius - 10, spacing * 4, radius * 2 + 20)
    ctx.shadowBlur = 0
    ctx.shadowColor = 'transparent'

    ctx.fillStyle = '#ffdd00'
    ctx.font = 'bold 11px Orbitron, monospace'
    ctx.textAlign = 'center'
    ctx.fillText('PAM', pamX + spacing * 0.5, centerY + radius + 30)
    ctx.font = '9px Orbitron, monospace'
    ctx.fillText('5\'-NGG-3\'', pamX + spacing * 0.5, centerY + radius + 45)

    const bindOffset = progress * 25
    this.drawCas9(ctx, pamX + spacing, centerY - radius - 40 + bindOffset, 0.8 + progress * 0.3, progress)
  }

  private drawUnwinding(
    ctx: CanvasRenderingContext2D,
    centerY: number,
    radius: number,
    spacing: number,
    startX: number,
    progress: number
  ) {
    const pamX = startX + PAM_POSITION * spacing
    const unwindRange = 8
    const unwindStart = Math.max(0, PAM_POSITION - unwindRange)
    const unwindEnd = PAM_POSITION
    const unwindCount = Math.floor(progress * unwindRange)

    const topPoints: { x: number; y: number }[] = []
    const bottomPoints: { x: number; y: number }[] = []

    for (let i = 0; i < DNA_SEQUENCE.length; i++) {
      const pt = this.getHelixPoint(i, centerY, radius, spacing, startX)
      const isPAM = i >= PAM_POSITION && i <= PAM_POSITION + 2
      const unwindIndex = unwindEnd - i
      const isUnwound = i >= unwindStart && i <= unwindEnd && unwindIndex <= unwindCount
      const unwindAmount = isUnwound ? Math.min(1, (progress * unwindRange - unwindIndex + 1) / 2) : 0

      topPoints.push({ x: pt.x, y: pt.y1 })
      bottomPoints.push({ x: pt.x, y: pt.y2 })

      if (isUnwound && unwindAmount > 0) {
        this.drawBasePairUnwound(ctx, pt.x, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, isPAM, unwindAmount)
      } else {
        this.drawBasePair(ctx, pt.x, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, isPAM)
      }
    }

    this.drawBackbone(ctx, topPoints, '#00ffc8', 'rgba(0, 255, 200, 0.3)')
    this.drawBackbone(ctx, bottomPoints, '#4da6ff', 'rgba(77, 166, 255, 0.3)')

    this.drawCas9(ctx, pamX + spacing, centerY, 1.1, 1)

    if (progress > 0.3 && Math.random() < 0.2) {
      const px = pamX - Math.random() * unwindRange * spacing
      this.addUnwindParticle(px, centerY)
    }

    ctx.fillStyle = '#00ffc8'
    ctx.font = 'bold 10px "Noto Sans SC", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('R-loop', pamX - unwindRange * spacing / 2, centerY - radius - 70)
  }

  private drawBasePairUnwound(
    ctx: CanvasRenderingContext2D,
    x: number, y1: number, y2: number,
    base: string, angle: number,
    highlight: boolean,
    unwindAmount: number
  ) {
    const bp = BASE_PAIRS[base]
    if (!bp) return

    const spread = unwindAmount * 45
    const depthFactor = (Math.cos(angle) + 1) / 2

    ctx.globalAlpha = 0.7 + depthFactor * 0.3

    const topY = y1 - spread
    const botY = y2 + spread

    const gradient1 = ctx.createLinearGradient(x, topY, x, y1)
    gradient1.addColorStop(0, bp.color)
    gradient1.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.strokeStyle = gradient1
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, topY)
    ctx.lineTo(x, y1)
    ctx.stroke()

    const gradient2 = ctx.createLinearGradient(x, botY, x, y2)
    gradient2.addColorStop(0, bp.compColor)
    gradient2.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.strokeStyle = gradient2
    ctx.beginPath()
    ctx.moveTo(x, botY)
    ctx.lineTo(x, y2)
    ctx.stroke()

    ctx.globalAlpha = 1

    this.drawBaseCircle(ctx, x, topY, bp.color, base, highlight)
    this.drawBaseCircle(ctx, x, botY, bp.compColor, bp.comp, highlight)

    if (unwindAmount > 0.5) {
      ctx.strokeStyle = 'rgba(0, 255, 200, 0.2)'
      ctx.lineWidth = 1
      ctx.setLineDash([2, 4])
      ctx.beginPath()
      ctx.moveTo(x, topY + 10)
      ctx.lineTo(x, botY - 10)
      ctx.stroke()
      ctx.setLineDash([])
    }
  }

  private drawRNAPairing(
    ctx: CanvasRenderingContext2D,
    centerY: number,
    radius: number,
    spacing: number,
    startX: number,
    progress: number
  ) {
    const pamX = startX + PAM_POSITION * spacing
    const unwindRange = 8
    const unwindStart = Math.max(0, PAM_POSITION - unwindRange)
    const pairCount = Math.floor(progress * unwindRange)
    const rnaComplements: { [key: string]: string } = { A: 'U', T: 'A', G: 'C', C: 'G' }

    const topPoints: { x: number; y: number }[] = []
    const bottomPoints: { x: number; y: number }[] = []

    for (let i = 0; i < DNA_SEQUENCE.length; i++) {
      const pt = this.getHelixPoint(i, centerY, radius, spacing, startX)
      const isPAM = i >= PAM_POSITION && i <= PAM_POSITION + 2
      const unwindIndex = PAM_POSITION - i
      const isUnwound = i >= unwindStart && i <= PAM_POSITION
      const isPaired = isUnwound && unwindIndex <= pairCount && unwindIndex >= 0

      topPoints.push({ x: pt.x, y: pt.y1 })
      bottomPoints.push({ x: pt.x, y: pt.y2 })

      if (isUnwound) {
        this.drawBasePairUnwound(ctx, pt.x, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, isPAM, 1)
        if (isPaired) {
          const rnaBase = rnaComplements[DNA_SEQUENCE[i]] || ''
          const spread = 45
          const topY = pt.y1 - spread
          const rnaY = topY + 16
          this.drawBaseCircle(ctx, pt.x, rnaY, '#4da6ff', rnaBase, false, true)
          ctx.strokeStyle = 'rgba(77, 166, 255, 0.6)'
          ctx.lineWidth = 2
          ctx.setLineDash([])
          ctx.beginPath()
          ctx.moveTo(pt.x, topY + 9)
          ctx.lineTo(pt.x, rnaY - 9)
          ctx.stroke()
        }
      } else {
        this.drawBasePair(ctx, pt.x, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, isPAM)
      }
    }

    this.drawBackbone(ctx, topPoints, '#00ffc8', 'rgba(0, 255, 200, 0.3)')
    this.drawBackbone(ctx, bottomPoints, '#4da6ff', 'rgba(77, 166, 255, 0.3)')

    if (progress > 0.5) {
      const sgRnaStartX = startX + (PAM_POSITION - pairCount) * spacing
      const sgRnaEndX = startX + PAM_POSITION * spacing
      const sgRnaY = centerY - radius - 45 + 16
      ctx.shadowColor = '#4da6ff'
      ctx.shadowBlur = 10
      ctx.strokeStyle = '#4da6ff'
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(sgRnaStartX, sgRnaY)
      ctx.lineTo(sgRnaEndX, sgRnaY)
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.shadowColor = 'transparent'

      ctx.fillStyle = '#4da6ff'
      ctx.font = 'bold 10px Orbitron, monospace'
      ctx.textAlign = 'center'
      ctx.fillText('sgRNA', (sgRnaStartX + sgRnaEndX) / 2, sgRnaY - 14)
    }

    this.drawCas9(ctx, pamX + spacing, centerY, 1.1, 1)
  }

  private drawCleaving(
    ctx: CanvasRenderingContext2D,
    centerY: number,
    radius: number,
    spacing: number,
    startX: number,
    progress: number
  ) {
    const pamX = startX + PAM_POSITION * spacing
    const unwindRange = 8
    const unwindStart = Math.max(0, PAM_POSITION - unwindRange)
    const cutPosition = PAM_POSITION - 3
    const cutX = startX + cutPosition * spacing
    const rnaComplements: { [key: string]: string } = { A: 'U', T: 'A', G: 'C', C: 'G' }

    this.cutOffset = progress * 30

    const topPoints: { x: number; y: number }[] = []
    const bottomPoints: { x: number; y: number }[] = []

    for (let i = 0; i < DNA_SEQUENCE.length; i++) {
      const pt = this.getHelixPoint(i, centerY, radius, spacing, startX)
      const isPAM = i >= PAM_POSITION && i <= PAM_POSITION + 2
      const isUnwound = i >= unwindStart && i <= PAM_POSITION
      const isCut = i === cutPosition
      const offset = i < cutPosition ? -this.cutOffset : (i > cutPosition ? this.cutOffset : 0)

      topPoints.push({ x: pt.x + offset, y: pt.y1 })
      bottomPoints.push({ x: pt.x + offset, y: pt.y2 })

      if (isUnwound) {
        this.drawBasePairUnwound(ctx, pt.x + offset, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, isPAM, 1)
        const rnaBase = rnaComplements[DNA_SEQUENCE[i]] || ''
        const spread = 45
        const topY = pt.y1 - spread
        const rnaY = topY + 16
        this.drawBaseCircle(ctx, pt.x + offset, rnaY, '#4da6ff', rnaBase, false, true)
      } else {
        this.drawBasePair(ctx, pt.x + offset, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, isPAM || isCut)
      }
    }

    this.drawBackbone(ctx, topPoints, '#00ffc8', 'rgba(0, 255, 200, 0.3)')
    this.drawBackbone(ctx, bottomPoints, '#4da6ff', 'rgba(77, 166, 255, 0.3)')

    if (progress > 0.2 && progress < 0.8) {
      const cleaveIntensity = Math.sin((progress - 0.2) / 0.6 * Math.PI)
      ctx.shadowColor = '#ff2d7b'
      ctx.shadowBlur = 30 * cleaveIntensity
      ctx.strokeStyle = `rgba(255, 45, 123, ${cleaveIntensity})`
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.moveTo(cutX, centerY - radius - 60)
      ctx.lineTo(cutX, centerY + radius + 60)
      ctx.stroke()
      ctx.shadowColor = '#ff6b35'
      ctx.shadowBlur = 20 * cleaveIntensity
      ctx.strokeStyle = `rgba(255, 107, 53, ${cleaveIntensity * 0.8})`
      ctx.beginPath()
      ctx.moveTo(cutX + 8, centerY - radius - 55)
      ctx.lineTo(cutX + 8, centerY + radius + 55)
      ctx.stroke()
      ctx.shadowBlur = 0
      ctx.shadowColor = 'transparent'

      ctx.fillStyle = '#ff2d7b'
      ctx.font = 'bold 9px Orbitron, monospace'
      ctx.textAlign = 'center'
      ctx.fillText('HNH', cutX - 15, centerY - radius - 65)
      ctx.fillStyle = '#ff6b35'
      ctx.fillText('RuvC', cutX + 25, centerY - radius - 65)
    }

    if (progress > 0.4 && progress < 0.7) {
      this.flashOpacity = Math.max(0, 0.3 - (progress - 0.4) * 1.5)
      for (let j = 0; j < 3; j++) {
        this.addCleaveParticle(cutX, centerY)
      }
    }

    if (progress < 0.5) {
      this.drawCas9(ctx, pamX + spacing, centerY, 1.1, 1)
    }
  }

  private drawCompleted(
    ctx: CanvasRenderingContext2D,
    centerY: number,
    radius: number,
    spacing: number,
    startX: number,
    progress: number
  ) {
    const cutPosition = PAM_POSITION - 3
    const gap = 30 + progress * 40

    const topPointsLeft: { x: number; y: number }[] = []
    const bottomPointsLeft: { x: number; y: number }[] = []
    const topPointsRight: { x: number; y: number }[] = []
    const bottomPointsRight: { x: number; y: number }[] = []

    for (let i = 0; i < DNA_SEQUENCE.length; i++) {
      const pt = this.getHelixPoint(i, centerY, radius, spacing, startX)
      const offset = i < cutPosition ? -gap / 2 : gap / 2

      if (i < cutPosition) {
        topPointsLeft.push({ x: pt.x + offset, y: pt.y1 })
        bottomPointsLeft.push({ x: pt.x + offset, y: pt.y2 })
      } else {
        topPointsRight.push({ x: pt.x + offset, y: pt.y1 })
        bottomPointsRight.push({ x: pt.x + offset, y: pt.y2 })
      }

      this.drawBasePair(ctx, pt.x + offset, pt.y1, pt.y2, DNA_SEQUENCE[i], pt.angle, i === cutPosition || i === cutPosition - 1)
    }

    this.drawBackbone(ctx, topPointsLeft, '#00ffc8', 'rgba(0, 255, 200, 0.3)')
    this.drawBackbone(ctx, bottomPointsLeft, '#4da6ff', 'rgba(77, 166, 255, 0.3)')
    this.drawBackbone(ctx, topPointsRight, '#00ffc8', 'rgba(0, 255, 200, 0.3)')
    this.drawBackbone(ctx, bottomPointsRight, '#4da6ff', 'rgba(77, 166, 255, 0.3)')

    const midX = startX + cutPosition * spacing
    const glow = 0.3 + Math.sin(this.time * 0.004) * 0.2
    ctx.fillStyle = `rgba(255, 45, 123, ${glow})`
    ctx.beginPath()
    ctx.arc(midX, centerY, 20, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#ff2d7b'
    ctx.font = 'bold 12px Orbitron, monospace'
    ctx.textAlign = 'center'
    ctx.fillText('DSB', midX, centerY + 50)
    ctx.font = '10px "Noto Sans SC", sans-serif'
    ctx.fillStyle = '#8892b0'
    ctx.fillText('双链断裂', midX, centerY + 68)

    if (Math.random() < 0.15) {
      this.addCleaveParticle(midX, centerY)
    }
  }

  private addScanParticle(x: number, y: number) {
    this.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 2,
      vy: (Math.random() - 0.5) * 2,
      size: Math.random() * 3 + 1,
      opacity: 1,
      color: '#00ffc8',
      life: 0,
      maxLife: 1000,
    })
  }

  private addUnwindParticle(x: number, y: number) {
    this.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * 3,
      vy: (Math.random() - 0.5) * 3,
      size: Math.random() * 2 + 1,
      opacity: 0.8,
      color: '#00ffc8',
      life: 0,
      maxLife: 800,
    })
  }

  private addCleaveParticle(x: number, y: number) {
    const angle = Math.random() * Math.PI * 2
    const speed = Math.random() * 4 + 2
    this.particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: Math.random() * 3 + 1,
      opacity: 1,
      color: Math.random() > 0.5 ? '#ff2d7b' : '#ff6b35',
      life: 0,
      maxLife: 600,
    })
  }

  private updateParticles(ctx: CanvasRenderingContext2D, dt: number) {
    this.particles = this.particles.filter((p) => {
      p.life += dt
      if (p.life >= p.maxLife) return false
      p.x += p.vx * dt * 0.06
      p.y += p.vy * dt * 0.06
      p.opacity = 1 - p.life / p.maxLife
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2)
      ctx.fillStyle = p.color
      ctx.globalAlpha = p.opacity
      ctx.fill()
      ctx.globalAlpha = 1
      return true
    })
  }
}

function centerY(y1: number, y2: number): number {
  return (y1 + y2) / 2
}
