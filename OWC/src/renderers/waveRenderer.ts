export function drawWaves(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  amplitude: number,
  frequency: number
) {
  const waterLine = height * 0.55

  const gradient = ctx.createLinearGradient(0, waterLine - 60, 0, height)
  gradient.addColorStop(0, 'rgba(30, 144, 255, 0.85)')
  gradient.addColorStop(0.3, 'rgba(20, 100, 200, 0.9)')
  gradient.addColorStop(0.7, 'rgba(10, 60, 140, 0.95)')
  gradient.addColorStop(1, 'rgba(5, 30, 80, 1)')

  ctx.beginPath()
  ctx.moveTo(0, height)

  for (let x = 0; x <= width; x += 2) {
    const A = amplitude * 30
    const omega = 2 * Math.PI * frequency
    const k = omega / 80
    const y1 = A * Math.sin(k * x - omega * t)
    const y2 = A * 0.3 * Math.sin(2 * k * x - 1.8 * omega * t + 0.5)
    const y3 = A * 0.15 * Math.sin(3.2 * k * x - 2.5 * omega * t + 1.2)
    ctx.lineTo(x, waterLine + y1 + y2 + y3)
  }

  ctx.lineTo(width, height)
  ctx.closePath()
  ctx.fillStyle = gradient
  ctx.fill()

  ctx.beginPath()
  for (let x = 0; x <= width; x += 2) {
    const A = amplitude * 30
    const omega = 2 * Math.PI * frequency
    const k = omega / 80
    const y1 = A * Math.sin(k * x - omega * t)
    const y2 = A * 0.3 * Math.sin(2 * k * x - 1.8 * omega * t + 0.5)
    const y3 = A * 0.15 * Math.sin(3.2 * k * x - 2.5 * omega * t + 1.2)
    const y = waterLine + y1 + y2 + y3
    if (x === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  }
  ctx.strokeStyle = 'rgba(100, 200, 255, 0.6)'
  ctx.lineWidth = 2
  ctx.stroke()

  const foamGradient = ctx.createLinearGradient(0, waterLine - 20, 0, waterLine + 40)
  foamGradient.addColorStop(0, 'rgba(255, 255, 255, 0)')
  foamGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)')
  foamGradient.addColorStop(1, 'rgba(255, 255, 255, 0)')

  ctx.beginPath()
  ctx.moveTo(0, height)
  for (let x = 0; x <= width; x += 2) {
    const A = amplitude * 30
    const omega = 2 * Math.PI * frequency
    const k = omega / 80
    const y1 = A * Math.sin(k * x - omega * t)
    const y2 = A * 0.3 * Math.sin(2 * k * x - 1.8 * omega * t + 0.5)
    ctx.lineTo(x, waterLine + y1 + y2 - 5)
  }
  ctx.lineTo(width, waterLine + 20)
  ctx.lineTo(0, waterLine + 20)
  ctx.closePath()
  ctx.fillStyle = foamGradient
  ctx.fill()
}
