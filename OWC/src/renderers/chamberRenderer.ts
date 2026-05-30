import { calculateChamberWaterLevel } from '@/utils/physics'

export function drawChamber(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  amplitude: number,
  frequency: number
) {
  const waterLine = height * 0.55
  const chamberLeft = width * 0.35
  const chamberRight = width * 0.58
  const chamberTop = height * 0.2
  const chamberBottom = waterLine + 15
  const chamberWidth = chamberRight - chamberLeft
  const wallThickness = 8

  const wallGrad = ctx.createLinearGradient(chamberLeft, 0, chamberLeft + wallThickness, 0)
  wallGrad.addColorStop(0, '#6B7588')
  wallGrad.addColorStop(0.5, '#A0AAB8')
  wallGrad.addColorStop(1, '#7B8595')

  ctx.fillStyle = wallGrad
  ctx.fillRect(chamberLeft - wallThickness, chamberTop, wallThickness, chamberBottom - chamberTop + wallThickness)
  ctx.fillRect(chamberRight, chamberTop, wallThickness, chamberBottom - chamberTop + wallThickness)
  ctx.fillRect(chamberLeft - wallThickness, chamberTop, chamberWidth + wallThickness * 2, wallThickness)

  const waterLevel = calculateChamberWaterLevel(t, amplitude, frequency)
  const innerWaterY = Math.min(Math.max(waterLine + waterLevel, chamberTop + 40), chamberBottom)

  const waterGrad = ctx.createLinearGradient(0, innerWaterY, 0, chamberBottom)
  waterGrad.addColorStop(0, 'rgba(30, 144, 255, 0.7)')
  waterGrad.addColorStop(1, 'rgba(10, 60, 140, 0.9)')
  ctx.fillStyle = waterGrad
  ctx.fillRect(chamberLeft, innerWaterY, chamberWidth, chamberBottom - innerWaterY)

  const airGrad = ctx.createLinearGradient(0, chamberTop + wallThickness, 0, innerWaterY)
  airGrad.addColorStop(0, 'rgba(180, 220, 255, 0.12)')
  airGrad.addColorStop(1, 'rgba(180, 220, 255, 0.04)')
  ctx.fillStyle = airGrad
  ctx.fillRect(chamberLeft, chamberTop + wallThickness, chamberWidth, innerWaterY - chamberTop - wallThickness)

  const turbineY = chamberTop - 25
  const turbineWidth = chamberWidth * 0.5
  const turbineLeft = chamberLeft + (chamberWidth - turbineWidth) / 2

  ctx.fillStyle = '#5A6577'
  ctx.fillRect(chamberLeft, turbineY, chamberWidth, 25)
  ctx.fillStyle = wallGrad
  ctx.fillRect(chamberLeft, turbineY, turbineLeft - chamberLeft, 8)
  ctx.fillRect(turbineLeft + turbineWidth, turbineY, chamberRight - turbineLeft - turbineWidth, 8)

  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.fillRect(turbineLeft, turbineY + 8, turbineWidth, 9)

  ctx.strokeStyle = 'rgba(150, 200, 255, 0.3)'
  ctx.lineWidth = 1
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(chamberLeft + chamberWidth / 2, innerWaterY)
  ctx.lineTo(chamberLeft + chamberWidth / 2, chamberTop + wallThickness)
  ctx.stroke()
  ctx.setLineDash([])

  ctx.fillStyle = 'rgba(150, 200, 255, 0.6)'
  ctx.font = '11px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('水柱', chamberLeft + chamberWidth / 2, (innerWaterY + chamberBottom) / 2 + 4)
  ctx.fillText('气室', chamberLeft + chamberWidth / 2, (chamberTop + wallThickness + innerWaterY) / 2 + 4)

  return {
    chamberLeft,
    chamberRight,
    chamberTop,
    chamberBottom,
    chamberWidth,
    innerWaterY,
    turbineY,
    turbineLeft,
    turbineWidth,
    wallThickness,
  }
}
