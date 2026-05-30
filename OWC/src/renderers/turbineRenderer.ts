export function drawTurbine(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  radius: number,
  angle: number,
  rpm: number
) {
  const bladeCount = 8
  const activeGlow = Math.min(rpm / 500, 1)

  ctx.save()
  ctx.translate(centerX, centerY)

  if (activeGlow > 0.1) {
    const glowGrad = ctx.createRadialGradient(0, 0, radius * 0.3, 0, 0, radius * 1.5)
    glowGrad.addColorStop(0, `rgba(0, 229, 160, ${activeGlow * 0.15})`)
    glowGrad.addColorStop(1, 'rgba(0, 229, 160, 0)')
    ctx.beginPath()
    ctx.arc(0, 0, radius * 1.5, 0, Math.PI * 2)
    ctx.fillStyle = glowGrad
    ctx.fill()
  }

  ctx.rotate(angle)

  for (let i = 0; i < bladeCount; i++) {
    const bladeAngle = (i / bladeCount) * Math.PI * 2
    ctx.save()
    ctx.rotate(bladeAngle)

    ctx.beginPath()
    ctx.moveTo(4, -2)
    ctx.lineTo(radius - 2, -6)
    ctx.lineTo(radius, 0)
    ctx.lineTo(radius - 2, 6)
    ctx.lineTo(4, 2)
    ctx.closePath()

    const bladeGrad = ctx.createLinearGradient(4, -6, radius, 6)
    const r = Math.floor(200 + activeGlow * 55)
    const g = Math.floor(180 + activeGlow * 75)
    const b = Math.floor(50 + activeGlow * 50)
    bladeGrad.addColorStop(0, `rgb(${r}, ${g}, ${b})`)
    bladeGrad.addColorStop(1, `rgb(${Math.floor(r * 0.7)}, ${Math.floor(g * 0.6)}, ${Math.floor(b * 0.4)})`)
    ctx.fillStyle = bladeGrad
    ctx.fill()
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)'
    ctx.lineWidth = 0.5
    ctx.stroke()

    ctx.restore()
  }

  ctx.beginPath()
  ctx.arc(0, 0, 6, 0, Math.PI * 2)
  ctx.fillStyle = '#FFD700'
  ctx.fill()
  ctx.strokeStyle = '#B8960F'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.restore()

  if (rpm > 50) {
    const lineStartX = centerX + radius + 15
    const lineEndX = centerX + radius + 60
    const lineY = centerY

    const energyAlpha = Math.min(rpm / 800, 0.8)
    ctx.beginPath()
    ctx.moveTo(lineStartX, lineY)
    ctx.lineTo(lineEndX, lineY)
    ctx.strokeStyle = `rgba(0, 229, 160, ${energyAlpha})`
    ctx.lineWidth = 2
    ctx.stroke()

    for (let i = 0; i < 3; i++) {
      const boltX = lineEndX + 10 + i * 15
      const boltAlpha = energyAlpha * (0.5 + 0.5 * Math.sin(Date.now() * 0.005 + i * 2))
      ctx.beginPath()
      ctx.arc(boltX, lineY, 4, 0, Math.PI * 2)
      ctx.fillStyle = `rgba(0, 229, 160, ${boltAlpha})`
      ctx.fill()
    }

    ctx.fillStyle = `rgba(0, 229, 160, ${energyAlpha})`
    ctx.font = 'bold 12px sans-serif'
    ctx.textAlign = 'left'
    ctx.fillText('⚡ 发电', lineEndX + 50, lineY + 4)
  }
}
