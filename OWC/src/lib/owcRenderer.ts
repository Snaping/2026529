import type { Particle } from '@/store/owcStore'

interface RenderContext {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  time: number
  waveHeight: number
  waveFrequency: number
  chamberWidth: number
  chamberHeight: number
  turbineAngle: number
  airParticles: Particle[]
  currentPhase: 'compression' | 'expansion'
  airflowSpeed: number
  powerOutput: number
}

function getOceanSurfaceY(ctx: RenderContext, x: number): number {
  const { height, time, waveHeight, waveFrequency } = ctx
  const baseY = height * 0.55
  const amp = waveHeight * 20
  const freq = waveFrequency * 2 * Math.PI
  return (
    baseY +
    amp * Math.sin(freq * time + x * 0.015) +
    amp * 0.4 * Math.sin(freq * 1.7 * time + x * 0.025 + 1.2) +
    amp * 0.2 * Math.sin(freq * 2.3 * time + x * 0.01 + 2.5)
  )
}

function drawSky(ctx: RenderContext) {
  const { ctx: c, width, height } = ctx
  const grad = c.createLinearGradient(0, 0, 0, height * 0.55)
  grad.addColorStop(0, '#070d1a')
  grad.addColorStop(0.4, '#0c1a33')
  grad.addColorStop(0.7, '#122447')
  grad.addColorStop(1, '#1a3461')
  c.fillStyle = grad
  c.fillRect(0, 0, width, height * 0.55)

  c.save()
  c.globalAlpha = 0.15
  for (let i = 0; i < 30; i++) {
    const sx = ((i * 137.5 + ctx.time * 0.5) % (width + 20)) - 10
    const sy = (i * 73.3) % (height * 0.45)
    const sr = 0.5 + (i % 3) * 0.4
    c.beginPath()
    c.arc(sx, sy, sr, 0, Math.PI * 2)
    c.fillStyle = '#ffffff'
    c.fill()
  }
  c.restore()
}

function drawOcean(ctx: RenderContext) {
  const { ctx: c, width, height } = ctx
  c.beginPath()
  c.moveTo(0, height)
  for (let x = 0; x <= width; x += 2) {
    c.lineTo(x, getOceanSurfaceY(ctx, x))
  }
  c.lineTo(width, height)
  c.closePath()

  const grad = c.createLinearGradient(0, height * 0.45, 0, height)
  grad.addColorStop(0, '#0c6ea0')
  grad.addColorStop(0.15, '#0a5a8a')
  grad.addColorStop(0.4, '#073d5e')
  grad.addColorStop(0.7, '#042840')
  grad.addColorStop(1, '#021a2e')
  c.fillStyle = grad
  c.fill()

  c.save()
  c.globalAlpha = 0.08
  for (let i = 0; i < 8; i++) {
    const wy = height * 0.6 + i * 25 + Math.sin(ctx.time * 0.5 + i) * 5
    c.beginPath()
    c.moveTo(0, wy)
    for (let x = 0; x <= width; x += 3) {
      const y = wy + Math.sin(ctx.time * 0.8 + x * 0.02 + i * 0.7) * 3
      c.lineTo(x, y)
    }
    c.strokeStyle = '#60c8ff'
    c.lineWidth = 1
    c.stroke()
  }
  c.restore()

  c.save()
  c.globalAlpha = 0.12
  c.beginPath()
  for (let x = 0; x <= width; x += 2) {
    const y = getOceanSurfaceY(ctx, x)
    if (x === 0) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
  c.strokeStyle = '#7dd3fc'
  c.lineWidth = 2
  c.stroke()
  c.restore()
}

function drawSeabed(ctx: RenderContext) {
  const { ctx: c, width, height } = ctx
  const seabedY = height * 0.88
  c.beginPath()
  c.moveTo(0, height)
  for (let x = 0; x <= width; x += 4) {
    const y = seabedY + Math.sin(x * 0.03) * 8 + Math.sin(x * 0.07 + 1) * 4
    c.lineTo(x, y)
  }
  c.lineTo(width, height)
  c.closePath()

  const grad = c.createLinearGradient(0, seabedY, 0, height)
  grad.addColorStop(0, '#1a2e28')
  grad.addColorStop(0.5, '#152420')
  grad.addColorStop(1, '#0d1a16')
  c.fillStyle = grad
  c.fill()
}

function getChamberGeometry(ctx: RenderContext) {
  const { width, height, chamberWidth, chamberHeight } = ctx
  const cx = width * 0.5
  const chamberTop = height * 0.22
  const chamberLeft = cx - chamberWidth / 2
  const chamberRight = cx + chamberWidth / 2
  const chamberBottom = chamberTop + chamberHeight
  const wallThickness = 12
  const openingWidth = chamberWidth * 0.55
  const openingLeft = cx - openingWidth / 2
  const openingRight = cx + openingWidth / 2
  const turbineY = chamberTop - 5
  const turbineRadius = 22

  return {
    cx,
    chamberTop,
    chamberLeft,
    chamberRight,
    chamberBottom,
    wallThickness,
    openingWidth,
    openingLeft,
    openingRight,
    turbineY,
    turbineRadius,
  }
}

function drawChamber(ctx: RenderContext) {
  const { ctx: c, chamberWidth, chamberHeight } = ctx
  const geo = getChamberGeometry(ctx)

  const wallGrad = c.createLinearGradient(geo.chamberLeft, 0, geo.chamberLeft + geo.wallThickness, 0)
  wallGrad.addColorStop(0, '#5a5a5a')
  wallGrad.addColorStop(0.5, '#787878')
  wallGrad.addColorStop(1, '#5a5a5a')

  c.fillStyle = wallGrad
  c.fillRect(geo.chamberLeft, geo.chamberTop, geo.wallThickness, chamberHeight)

  const wallGradR = c.createLinearGradient(geo.chamberRight - geo.wallThickness, 0, geo.chamberRight, 0)
  wallGradR.addColorStop(0, '#5a5a5a')
  wallGradR.addColorStop(0.5, '#787878')
  wallGradR.addColorStop(1, '#5a5a5a')
  c.fillStyle = wallGradR
  c.fillRect(geo.chamberRight - geo.wallThickness, geo.chamberTop, geo.wallThickness, chamberHeight)

  c.fillStyle = '#6a6a6a'
  c.fillRect(geo.chamberLeft, geo.chamberTop, chamberWidth, geo.wallThickness)

  c.fillStyle = '#5a5a5a'
  c.fillRect(geo.chamberLeft, geo.chamberBottom - 4, geo.openingLeft - geo.chamberLeft, 4)
  c.fillRect(geo.openingRight, geo.chamberBottom - 4, geo.chamberRight - geo.openingRight, 4)

  c.save()
  c.globalAlpha = 0.15
  c.strokeStyle = '#aaa'
  c.lineWidth = 1
  for (let y = geo.chamberTop + 15; y < geo.chamberBottom - 5; y += 20) {
    c.beginPath()
    c.moveTo(geo.chamberLeft + 3, y)
    c.lineTo(geo.chamberLeft + geo.wallThickness - 3, y)
    c.stroke()
    c.beginPath()
    c.moveTo(geo.chamberRight - geo.wallThickness + 3, y)
    c.lineTo(geo.chamberRight - 3, y)
    c.stroke()
  }
  c.restore()

  c.save()
  c.globalAlpha = 0.5
  c.strokeStyle = '#8b7355'
  c.lineWidth = 2
  c.setLineDash([6, 4])
  c.beginPath()
  c.moveTo(geo.chamberLeft, geo.chamberTop)
  c.lineTo(geo.chamberLeft, geo.chamberBottom)
  c.lineTo(geo.openingLeft, geo.chamberBottom)
  c.moveTo(geo.openingRight, geo.chamberBottom)
  c.lineTo(geo.chamberRight, geo.chamberBottom)
  c.lineTo(geo.chamberRight, geo.chamberTop)
  c.stroke()
  c.setLineDash([])
  c.restore()
}

function drawWaterColumn(ctx: RenderContext) {
  const { ctx: c, width, time, waveHeight, waveFrequency } = ctx
  const geo = getChamberGeometry(ctx)
  const innerLeft = geo.chamberLeft + geo.wallThickness
  const innerRight = geo.chamberRight - geo.wallThickness
  const innerWidth = innerRight - innerLeft

  const externalWaveY = getOceanSurfaceY(ctx, width * 0.5)
  const internalOffset = waveHeight * 18 * Math.sin(waveFrequency * 2 * Math.PI * time)
  const internalWaveY = externalWaveY + internalOffset

  const waterTopY = Math.min(Math.max(internalWaveY, geo.chamberTop + geo.wallThickness + 5), geo.chamberBottom - 10)

  const waterGrad = c.createLinearGradient(0, waterTopY, 0, geo.chamberBottom)
  waterGrad.addColorStop(0, 'rgba(14, 165, 233, 0.7)')
  waterGrad.addColorStop(0.3, 'rgba(8, 130, 200, 0.75)')
  waterGrad.addColorStop(0.7, 'rgba(5, 90, 150, 0.8)')
  waterGrad.addColorStop(1, 'rgba(3, 60, 110, 0.85)')

  c.fillStyle = waterGrad
  c.beginPath()
  c.moveTo(innerLeft, geo.chamberBottom)
  c.lineTo(innerLeft, waterTopY)

  for (let x = innerLeft; x <= innerRight; x += 2) {
    const ripple = 2 * Math.sin(time * 4 + x * 0.05) + 1 * Math.sin(time * 6 + x * 0.1)
    c.lineTo(x, waterTopY + ripple)
  }

  c.lineTo(innerRight, geo.chamberBottom)
  c.closePath()
  c.fill()

  c.save()
  c.globalAlpha = 0.3
  c.beginPath()
  for (let x = innerLeft + 2; x <= innerRight - 2; x += 2) {
    const ripple = 2 * Math.sin(time * 4 + x * 0.05) + 1 * Math.sin(time * 6 + x * 0.1)
    const y = waterTopY + ripple
    if (x === innerLeft + 2) c.moveTo(x, y)
    else c.lineTo(x, y)
  }
  c.strokeStyle = '#7dd3fc'
  c.lineWidth = 1.5
  c.stroke()
  c.restore()

  return { waterTopY, internalOffset }
}

function drawAirflowParticles(ctx: RenderContext, waterTopY: number) {
  const { ctx: c, airParticles } = ctx
  const geo = getChamberGeometry(ctx)
  const innerLeft = geo.chamberLeft + geo.wallThickness
  const innerRight = geo.chamberRight - geo.wallThickness

  airParticles.forEach((p) => {
    const alpha = Math.max(0, (p.life / p.maxLife) * 0.7)
    c.save()
    c.globalAlpha = alpha

    const grad = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2)
    grad.addColorStop(0, 'rgba(147, 220, 255, 0.8)')
    grad.addColorStop(0.5, 'rgba(100, 190, 240, 0.4)')
    grad.addColorStop(1, 'rgba(60, 160, 220, 0)')
    c.fillStyle = grad
    c.beginPath()
    c.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2)
    c.fill()

    c.beginPath()
    c.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2)
    c.fillStyle = 'rgba(200, 235, 255, 0.9)'
    c.fill()

    c.restore()
  })
}

function drawAirflowArrows(ctx: RenderContext, waterTopY: number) {
  const { ctx: c, currentPhase, airflowSpeed } = ctx
  const geo = getChamberGeometry(ctx)
  const cx = geo.cx

  if (Math.abs(airflowSpeed) < 0.05) return

  const isUp = currentPhase === 'compression'
  const arrowAlpha = Math.min(0.8, Math.abs(airflowSpeed) * 0.5)

  c.save()
  c.globalAlpha = arrowAlpha
  c.strokeStyle = isUp ? '#fbbf24' : '#60a5fa'
  c.fillStyle = isUp ? '#fbbf24' : '#60a5fa'
  c.lineWidth = 2

  const midX = cx
  const startY = isUp ? waterTopY - 15 : geo.chamberTop + 20
  const endY = isUp ? geo.chamberTop + 15 : waterTopY - 15

  for (let offset = -1; offset <= 1; offset++) {
    const x = midX + offset * 25
    const aStartY = startY + (isUp ? 0 : offset * 10)
    const aEndY = endY + (isUp ? offset * 10 : 0)

    c.beginPath()
    c.moveTo(x, aStartY)
    c.lineTo(x, aEndY)
    c.stroke()

    const headSize = 6
    const headDir = isUp ? -1 : 1
    c.beginPath()
    c.moveTo(x, aEndY)
    c.lineTo(x - headSize, aEndY + headDir * headSize * 1.5)
    c.lineTo(x + headSize, aEndY + headDir * headSize * 1.5)
    c.closePath()
    c.fill()
  }

  c.restore()
}

function drawTurbine(ctx: RenderContext) {
  const { ctx: c, turbineAngle } = ctx
  const geo = getChamberGeometry(ctx)
  const cx = geo.cx
  const ty = geo.turbineY
  const r = geo.turbineRadius

  c.save()

  c.beginPath()
  c.arc(cx, ty, r + 8, 0, Math.PI * 2)
  c.fillStyle = '#3a3a3a'
  c.fill()
  c.strokeStyle = '#555'
  c.lineWidth = 2
  c.stroke()

  c.beginPath()
  c.arc(cx, ty, r + 3, 0, Math.PI * 2)
  c.fillStyle = '#4a4a4a'
  c.fill()

  c.save()
  c.translate(cx, ty)
  c.rotate(turbineAngle)

  const bladeCount = 8
  for (let i = 0; i < bladeCount; i++) {
    const angle = (i / bladeCount) * Math.PI * 2
    c.save()
    c.rotate(angle)

    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(-3, -r * 0.9)
    c.lineTo(0, -r)
    c.lineTo(3, -r * 0.9)
    c.closePath()

    const bladeGrad = c.createLinearGradient(0, 0, 0, -r)
    bladeGrad.addColorStop(0, '#9ca3af')
    bladeGrad.addColorStop(0.5, '#d1d5db')
    bladeGrad.addColorStop(1, '#9ca3af')
    c.fillStyle = bladeGrad
    c.fill()
    c.strokeStyle = '#6b7280'
    c.lineWidth = 0.5
    c.stroke()

    c.restore()
  }

  c.beginPath()
  c.arc(0, 0, 5, 0, Math.PI * 2)
  c.fillStyle = '#6b7280'
  c.fill()
  c.strokeStyle = '#4b5563'
  c.lineWidth = 1
  c.stroke()

  c.restore()

  const pipeWidth = 30
  const pipeHeight = 30
  c.fillStyle = '#4a4a4a'
  c.fillRect(cx - pipeWidth / 2, ty - r - pipeHeight - 8, pipeWidth, pipeHeight)
  c.strokeStyle = '#555'
  c.lineWidth = 1.5
  c.strokeRect(cx - pipeWidth / 2, ty - r - pipeHeight - 8, pipeWidth, pipeHeight)

  c.restore()

  return { cx, ty, r }
}

function drawGenerator(ctx: RenderContext, turbineInfo: { cx: number; ty: number; r: number }) {
  const { ctx: c, powerOutput } = ctx
  const gx = turbineInfo.cx
  const gy = turbineInfo.ty - turbineInfo.r - 55

  c.save()

  c.fillStyle = '#374151'
  c.strokeStyle = '#4b5563'
  c.lineWidth = 2

  c.beginPath()
  c.roundRect(gx - 28, gy - 16, 56, 32, 4)
  c.fill()
  c.stroke()

  c.fillStyle = '#9ca3af'
  c.fillRect(gx - 2, gy + 16, 4, 8)

  const coilGrad = c.createRadialGradient(gx, gy, 0, gx, gy, 14)
  coilGrad.addColorStop(0, '#fbbf24')
  coilGrad.addColorStop(0.5, '#d97706')
  coilGrad.addColorStop(1, '#92400e')

  if (powerOutput > 0) {
    const glowAlpha = Math.min(1, powerOutput / 50) * 0.6
    c.globalAlpha = glowAlpha
    c.beginPath()
    c.arc(gx, gy, 20, 0, Math.PI * 2)
    c.fillStyle = 'rgba(251, 191, 36, 0.3)'
    c.fill()
    c.globalAlpha = 1
  }

  c.beginPath()
  c.arc(gx, gy, 12, 0, Math.PI * 2)
  c.fillStyle = coilGrad
  c.fill()
  c.strokeStyle = '#78350f'
  c.lineWidth = 1
  c.stroke()

  c.fillStyle = '#fbbf24'
  c.font = 'bold 8px monospace'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText('G', gx, gy)

  c.fillStyle = '#e5e7eb'
  c.font = 'bold 9px sans-serif'
  c.fillText('发电机', gx, gy + 30)

  if (powerOutput > 1) {
    c.globalAlpha = 0.7 + 0.3 * Math.sin(ctx.time * 5)
    c.fillStyle = '#10b981'
    c.font = 'bold 11px monospace'
    c.fillText(`⚡ ${powerOutput.toFixed(1)} kW`, gx, gy + 48)
  }

  c.restore()
}

function drawLabels(ctx: RenderContext, waterTopY: number) {
  const { ctx: c, currentPhase, airflowSpeed } = ctx
  const geo = getChamberGeometry(ctx)

  c.save()
  c.font = 'bold 13px "Noto Sans SC", sans-serif'
  c.textBaseline = 'middle'

  const drawLabel = (text: string, x: number, y: number, color: string, bgAlpha = 0.7) => {
    const metrics = c.measureText(text)
    const padding = 6
    const tw = metrics.width + padding * 2
    const th = 22

    c.fillStyle = `rgba(10, 22, 40, ${bgAlpha})`
    c.beginPath()
    c.roundRect(x - tw / 2, y - th / 2, tw, th, 4)
    c.fill()

    c.strokeStyle = color
    c.lineWidth = 1
    c.beginPath()
    c.roundRect(x - tw / 2, y - th / 2, tw, th, 4)
    c.stroke()

    c.fillStyle = color
    c.textAlign = 'center'
    c.fillText(text, x, y)
  }

  drawLabel('气室', geo.chamberLeft - 45, (geo.chamberTop + geo.chamberBottom) / 2, '#9ca3af')
  drawLabel('Wells涡轮', geo.cx, geo.turbineY + geo.turbineRadius + 18, '#fbbf24')

  const phaseText = currentPhase === 'compression' ? '压缩排气 ↑' : '膨胀吸气 ↓'
  const phaseColor = currentPhase === 'compression' ? '#fbbf24' : '#60a5fa'
  drawLabel(phaseText, geo.cx + 80, (waterTopY + geo.chamberTop) / 2, phaseColor)

  drawLabel('海浪', geo.chamberLeft - 60, getOceanSurfaceY(ctx, geo.chamberLeft - 60), '#0ea5e9')

  drawLabel('水柱', geo.cx, (waterTopY + geo.chamberBottom) / 2, '#38bdf8')

  c.globalAlpha = 0.6
  c.strokeStyle = '#9ca3af'
  c.lineWidth = 1
  c.setLineDash([3, 3])

  c.beginPath()
  c.moveTo(geo.chamberLeft - 25, (geo.chamberTop + geo.chamberBottom) / 2)
  c.lineTo(geo.chamberLeft, (geo.chamberTop + geo.chamberBottom) / 2)
  c.stroke()

  c.setLineDash([])
  c.restore()
}

function drawWaveFoam(ctx: RenderContext) {
  const { ctx: c, width } = ctx
  c.save()
  c.globalAlpha = 0.25

  for (let x = 0; x < width; x += 8) {
    const y = getOceanSurfaceY(ctx, x)
    const foamHeight = 2 + Math.sin(ctx.time * 3 + x * 0.1) * 1.5
    if (Math.sin(x * 0.05 + ctx.time * 0.5) > 0.3) {
      c.fillStyle = 'rgba(200, 230, 255, 0.5)'
      c.fillRect(x, y - foamHeight, 4, foamHeight)
    }
  }

  c.restore()
}

function drawChamberExterior(ctx: RenderContext) {
  const { ctx: c, width, chamberHeight } = ctx
  const geo = getChamberGeometry(ctx)

  c.save()

  const supportLeft = geo.chamberLeft - 25
  const supportRight = geo.chamberRight + 25

  c.fillStyle = '#4a4a4a'
  c.fillRect(supportLeft, geo.chamberTop - 3, 6, chamberHeight + 10)
  c.fillRect(supportRight - 6, geo.chamberTop - 3, 6, chamberHeight + 10)

  c.strokeStyle = '#555'
  c.lineWidth = 1
  c.strokeRect(supportLeft, geo.chamberTop - 3, 6, chamberHeight + 10)
  c.strokeRect(supportRight - 6, geo.chamberTop - 3, 6, chamberHeight + 10)

  const cx = geo.cx

  c.fillStyle = '#3f3f3f'
  c.fillRect(cx - 3, geo.chamberTop - 45, 6, 20)

  c.beginPath()
  c.arc(cx, geo.chamberTop - 50, 12, 0, Math.PI * 2)
  c.fillStyle = '#4a4a4a'
  c.fill()
  c.strokeStyle = '#555'
  c.lineWidth = 1.5
  c.stroke()

  c.beginPath()
  c.arc(cx, geo.chamberTop - 50, 5, 0, Math.PI * 2)
  c.fillStyle = '#6b7280'
  c.fill()

  c.fillStyle = '#9ca3af'
  c.font = '10px sans-serif'
  c.textAlign = 'center'
  c.fillText('风速传感器', cx, geo.chamberTop - 67)

  c.restore()
}

function drawPowerLines(ctx: RenderContext) {
  const { ctx: c, powerOutput } = ctx
  const geo = getChamberGeometry(ctx)
  const gx = geo.cx
  const gy = geo.turbineY - geo.turbineRadius - 55 - 16

  if (powerOutput < 0.5) return

  c.save()
  c.globalAlpha = Math.min(0.8, powerOutput / 30)
  c.strokeStyle = '#10b981'
  c.lineWidth = 2
  c.setLineDash([4, 4])

  c.beginPath()
  c.moveTo(gx, gy - 20)
  c.lineTo(gx, gy - 60)
  c.lineTo(gx + 80, gy - 60)
  c.stroke()

  c.setLineDash([])

  c.fillStyle = '#10b981'
  c.font = 'bold 10px sans-serif'
  c.textAlign = 'left'
  c.fillText('→ 电网', gx + 85, gy - 57)

  c.restore()
}

function drawEnergyFlowDiagram(ctx: RenderContext) {
  const { ctx: c, currentPhase, powerOutput, airflowSpeed } = ctx
  const { width, height } = ctx

  const baseX = 30
  const baseY = height - 50

  c.save()
  c.globalAlpha = 0.6

  const stages = [
    { label: '波浪能', color: '#0ea5e9', value: Math.abs(airflowSpeed) > 0.1 ? 1 : 0.3 },
    { label: '气动能', color: '#fbbf24', value: Math.abs(airflowSpeed) },
    { label: '机械能', color: '#f97316', value: Math.min(1, Math.abs(airflowSpeed) * 0.8) },
    { label: '电能', color: '#10b981', value: Math.min(1, powerOutput / 30) },
  ]

  const boxW = 60
  const boxH = 22
  const gap = 25

  stages.forEach((stage, i) => {
    const x = baseX + i * (boxW + gap)
    const y = baseY

    c.fillStyle = `rgba(10, 22, 40, 0.8)`
    c.beginPath()
    c.roundRect(x, y, boxW, boxH, 3)
    c.fill()

    c.globalAlpha = 0.3 + stage.value * 0.7
    c.strokeStyle = stage.color
    c.lineWidth = 1.5
    c.beginPath()
    c.roundRect(x, y, boxW, boxH, 3)
    c.stroke()

    c.fillStyle = stage.color
    c.font = 'bold 10px sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(stage.label, x + boxW / 2, y + boxH / 2)

    if (i < stages.length - 1) {
      c.globalAlpha = 0.3 + stage.value * 0.5
      c.fillStyle = stage.color
      c.beginPath()
      const ax = x + boxW + 5
      c.moveTo(ax, y + boxH / 2)
      c.lineTo(ax + gap - 10, y + boxH / 2 - 4)
      c.lineTo(ax + gap - 10, y + boxH / 2 + 4)
      c.closePath()
      c.fill()
    }
  })

  c.restore()
}

export function renderOWC(renderCtx: RenderContext): { waterTopY: number; internalOffset: number } {
  const { ctx: c, width, height } = renderCtx

  c.clearRect(0, 0, width, height)

  c.fillStyle = '#070d1a'
  c.fillRect(0, 0, width, height)

  drawSky(renderCtx)
  drawSeabed(renderCtx)
  drawOcean(renderCtx)
  drawWaveFoam(renderCtx)
  drawChamberExterior(renderCtx)
  drawChamber(renderCtx)

  const { waterTopY, internalOffset } = drawWaterColumn(renderCtx)

  drawAirflowParticles(renderCtx, waterTopY)
  drawAirflowArrows(renderCtx, waterTopY)

  const turbineInfo = drawTurbine(renderCtx)
  drawGenerator(renderCtx, turbineInfo)
  drawPowerLines(renderCtx)
  drawLabels(renderCtx, waterTopY)
  drawEnergyFlowDiagram(renderCtx)

  return { waterTopY, internalOffset }
}

export function updateParticles(
  particles: Particle[],
  waterTopY: number,
  chamberTop: number,
  chamberLeft: number,
  chamberRight: number,
  wallThickness: number,
  airflowSpeed: number,
  currentPhase: 'compression' | 'expansion',
  dt: number
): Particle[] {
  const innerLeft = chamberLeft + wallThickness
  const innerRight = chamberRight - wallThickness
  const innerWidth = innerRight - innerLeft
  const cx = (innerLeft + innerRight) / 2

  const updated = particles
    .map((p) => ({
      ...p,
      x: p.x + p.vx * dt * 60,
      y: p.y + p.vy * dt * 60,
      life: p.life - dt,
    }))
    .filter((p) => p.life > 0)

  if (Math.abs(airflowSpeed) > 0.05 && Math.random() < Math.abs(airflowSpeed) * 0.5) {
    const isUp = currentPhase === 'compression'
    const spawnY = isUp ? waterTopY - 10 : chamberTop + 15
    const targetY = isUp ? chamberTop + 5 : waterTopY - 5
    const speed = (targetY - spawnY) * 0.02 * Math.abs(airflowSpeed)

    const particle: Particle = {
      x: cx + (Math.random() - 0.5) * innerWidth * 0.6,
      y: spawnY,
      vx: (Math.random() - 0.5) * 0.3,
      vy: speed,
      life: 1.5 + Math.random() * 0.5,
      maxLife: 2,
      size: 1.5 + Math.random() * 2,
    }
    updated.push(particle)
  }

  return updated.slice(-60)
}
