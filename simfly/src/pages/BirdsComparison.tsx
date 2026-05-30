import { useEffect, useRef, useState } from 'react'
import { birds, Bird } from '@/data/birds'

export default function BirdsComparison() {
  const [selectedBirdId, setSelectedBirdId] = useState('eagle')
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const animationRef = useRef<number>(0)
  const timeRef = useRef(0)
  const trailRef = useRef<{ x: number; y: number; alpha: number }[]>([])
  const cloudOffsetRef = useRef<{ x: number; y: number; size: number }[]>([])

  const selectedBird = birds.find(b => b.id === selectedBirdId) || birds[0]

  useEffect(() => {
    trailRef.current = []
    const clouds: { x: number; y: number; size: number }[] = []
    for (let i = 0; i < 6; i++) {
      clouds.push({
        x: Math.random() * 800,
        y: 60 + Math.random() * 200,
        size: 40 + Math.random() * 60,
      })
    }
    cloudOffsetRef.current = clouds
  }, [selectedBirdId])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const w = canvas.width
    const h = canvas.height

    const drawCloud = (x: number, y: number, size: number) => {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.05)'
      ctx.beginPath()
      ctx.arc(x, y, size * 0.5, 0, Math.PI * 2)
      ctx.arc(x + size * 0.4, y - size * 0.1, size * 0.4, 0, Math.PI * 2)
      ctx.arc(x + size * 0.7, y + size * 0.1, size * 0.35, 0, Math.PI * 2)
      ctx.fill()
    }

    const drawBird = (bird: Bird, centerX: number, centerY: number, scale: number, wingPhase: number) => {
      ctx.save()
      ctx.translate(centerX, centerY)
      ctx.scale(scale, scale)

      let wingAngleUp = 0
      let wingAngleDown = 0
      let bodyPitch = 0

      switch (bird.wingShape) {
        case 'soaring':
          wingAngleUp = Math.sin(wingPhase * 0.5) * 5
          wingAngleDown = wingAngleUp
          bodyPitch = wingAngleUp * 0.2
          break
        case 'flapping':
          wingAngleUp = Math.sin(wingPhase * 2) * 25
          wingAngleDown = wingAngleUp * 0.6
          bodyPitch = wingAngleUp * 0.15
          break
        case 'hovering':
          wingAngleUp = Math.sin(wingPhase * 8) * 35
          wingAngleDown = -wingAngleUp
          bodyPitch = wingAngleUp * 0.1
          break
        case 'rapid':
          wingAngleUp = Math.sin(wingPhase * 4) * 15
          wingAngleDown = wingAngleUp * 0.5
          bodyPitch = wingAngleUp * 0.05
          break
      }

      ctx.rotate((bodyPitch * Math.PI) / 180)

      ctx.fillStyle = bird.color
      ctx.beginPath()
      ctx.ellipse(0, 0, 35, 15, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = bird.color
      ctx.beginPath()
      ctx.arc(40, -5, 12, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = '#1F2937'
      ctx.beginPath()
      ctx.moveTo(50, -5)
      ctx.lineTo(60, -3)
      ctx.lineTo(50, -2)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#FFFFFF'
      ctx.beginPath()
      ctx.arc(43, -7, 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#000000'
      ctx.beginPath()
      ctx.arc(44, -7, 1.5, 0, Math.PI * 2)
      ctx.fill()

      ctx.fillStyle = bird.color
      ctx.beginPath()
      ctx.moveTo(-35, 0)
      ctx.lineTo(-55, -5)
      ctx.lineTo(-55, 5)
      ctx.closePath()
      ctx.fill()

      ctx.save()
      ctx.rotate((wingAngleUp * Math.PI) / 180)
      ctx.fillStyle = bird.color
      ctx.beginPath()
      ctx.moveTo(0, -5)
      ctx.quadraticCurveTo(-30, -40 - wingAngleUp, -10, 45 - wingAngleUp)
      ctx.lineTo(0, -5)
      ctx.closePath()
      ctx.fill()
      ctx.restore()

      ctx.save()
      ctx.rotate((wingAngleDown * Math.PI) / 180)
      ctx.fillStyle = bird.color
      ctx.globalAlpha = 0.7
      ctx.beginPath()
      ctx.moveTo(0, 5)
      ctx.quadraticCurveTo(-30, 40 - wingAngleDown, -10, 45 - wingAngleDown)
      ctx.lineTo(0, 5)
      ctx.closePath()
      ctx.fill()
      ctx.restore()

      ctx.strokeStyle = bird.color + '40'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(-30, -10)
      ctx.quadraticCurveTo(-50, -20 + wingAngleUp * 0.5, -60, -30 + wingAngleUp)
      ctx.stroke()

      ctx.restore()
    }

    const animate = () => {
      timeRef.current += 0.016 * (selectedBird.flapFreq / 5)
      ctx.clearRect(0, 0, w, h)

      const bgGrad = ctx.createLinearGradient(0, 0, 0, h)
      bgGrad.addColorStop(0, '#0A1628')
      bgGrad.addColorStop(1, '#1E3A5F')
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, w, h)

      cloudOffsetRef.current.forEach((cloud) => {
        cloud.x -= 0.3
        if (cloud.x < -100) cloud.x = w + 100
        drawCloud(cloud.x, cloud.y, cloud.size)
      })

      const birdX = w * 0.5
      const birdY = h * 0.5 + Math.sin(timeRef.current * 0.5) * 10

      trailRef.current.push({ x: birdX, y: birdY, alpha: 0.5 })
      if (trailRef.current.length > 30) trailRef.current.shift()
      trailRef.current.forEach((t, i) => {
        t.alpha -= 0.02
        const alpha = i / trailRef.current.length
        ctx.fillStyle = selectedBird.color + Math.floor(alpha * 40).toString(16).padStart(2, '0')
        ctx.beginPath()
        ctx.arc(t.x, t.y, 3 + alpha * 15, 0, Math.PI * 2)
        ctx.fill()
      })

      const scale = selectedBird.wingShape === 'hovering' ? 0.6 : selectedBird.wingShape === 'rapid' ? 0.9 : 1.2

      drawBird(selectedBird, birdX, birdY, scale, timeRef.current)

      ctx.strokeStyle = selectedBird.color + '40'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(birdX - 100 * scale, birdY)
      ctx.quadraticCurveTo(
        birdX - 150 * scale, birdY + 20 * scale,
        birdX - 200 * scale, birdY + 10 * scale
      )
      ctx.stroke()

      animationRef.current = requestAnimationFrame(animate)
    }

    animate()
    return () => cancelAnimationFrame(animationRef.current)
  }, [selectedBird])

  const maxValues = {
    wingspan: Math.max(...birds.map(b => b.wingspan)),
    speed: Math.max(...birds.map(b => b.flightSpeed)),
    freq: Math.max(...birds.map(b => b.flapFreq)),
    aspect: Math.max(...birds.map(b => b.aspectRatio)),
    loading: Math.max(...birds.map(b => b.wingLoading)),
  }

  const getRadarData = (bird: Bird) => {
    const mobility = 1 - (bird.wingLoading / maxValues.loading)
    return [
      bird.wingspan / maxValues.wingspan,
      bird.flightSpeed / maxValues.speed,
      bird.flapFreq / maxValues.freq,
      bird.aspectRatio / maxValues.aspect,
      mobility,
    ]
  }

  const radarLabels = ['翼展', '速度', '扇翅频率', '展弦比', '机动性']

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-sky-deep p-6">
      <div className="flex gap-4 overflow-x-auto pb-4 mb-6 scrollbar-thin">
        {birds.map(bird => (
          <button
            key={bird.id}
            onClick={() => setSelectedBirdId(bird.id)}
            className={`flex-shrink-0 glass-card p-4 rounded-xl transition-all ${
              selectedBirdId === bird.id
                ? 'border-2 border-sky-light glow-sky'
                : 'hover:bg-sky-light/10'
            }`}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full"
                style={{ backgroundColor: bird.color }}
              />
              <div className="text-left">
                <div className="font-medium">{bird.name}</div>
                <div className="text-xs text-slate-400">{bird.nameEn}</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="glass-card rounded-2xl overflow-hidden mb-6">
        <canvas ref={canvasRef} width={900} height={400} className="w-full" />
      </div>

      <div className="glass-card rounded-2xl p-6">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-display text-xl mb-4 text-gradient-sky">{selectedBird.name}</h3>
            <p className="text-sm text-slate-400 mb-6">{selectedBird.description}</p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-sky-mid/50 rounded-lg p-3">
                <div className="text-xs text-slate-400">翼展</div>
                <div className="text-xl font-medium text-sky-light">{selectedBird.wingspan} cm</div>
              </div>
              <div className="bg-sky-mid/50 rounded-lg p-3">
                <div className="text-xs text-slate-400">翼载荷</div>
                <div className="text-xl font-medium text-sunset">{selectedBird.wingLoading} N/m²</div>
              </div>
              <div className="bg-sky-mid/50 rounded-lg p-3">
                <div className="text-xs text-slate-400">飞行速度</div>
                <div className="text-xl font-medium text-sky-light">{selectedBird.flightSpeed} km/h</div>
              </div>
              <div className="bg-sky-mid/50 rounded-lg p-3">
                <div className="text-xs text-slate-400">扇翅频率</div>
                <div className="text-xl font-medium text-sunset">{selectedBird.flapFreq} Hz</div>
              </div>
              <div className="bg-sky-mid/50 rounded-lg p-3">
                <div className="text-xs text-slate-400">展弦比</div>
                <div className="text-xl font-medium text-sky-light">{selectedBird.aspectRatio}</div>
              </div>
              <div className="bg-sky-mid/50 rounded-lg p-3">
                <div className="text-xs text-slate-400">飞行方式</div>
                <div className="text-lg font-medium text-sunset">{selectedBird.flightMode}</div>
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-display text-xl mb-4 text-gradient-sunset">能力雷达图</h3>
            <svg viewBox="0 0 200 200" className="w-full max-w-[200px] mx-auto">
              {[0.5, 0.75, 1].map(scale => (
                <polygon
                  key={scale}
                  points={`
                    100,${100 - 80 * scale}
                    ${100 + 75 * scale},${100 - 30 * scale}
                    ${100 + 50 * scale},${100 + 60 * scale}
                    ${100 - 50 * scale},${100 + 60 * scale}
                    ${100 - 75 * scale},${100 - 30 * scale}
                  `}
                  fill="none"
                  stroke="rgba(148, 163, 184, 0.1)"
                  strokeWidth="1"
                />
              ))}

              {radarLabels.map((label, i) => {
                const angle = (i * 72 - 90) * Math.PI / 180
                return (
                  <text
                    key={label}
                    x={100 + 100 * Math.cos(angle)}
                    y={100 + 100 * Math.sin(angle)}
                    fill="#94A3B8"
                    fontSize="10"
                    textAnchor="middle"
                    dominantBaseline="middle"
                  >
                    {label}
                  </text>
                )
              })}

              <polygon
                points={getRadarData(selectedBird).map((v, i) => {
                  const angle = (i * 72 - 90) * Math.PI / 180
                  const r = v * 75
                  return `${100 + r * Math.cos(angle)},${100 + r * Math.sin(angle)}`
                }).join(' ')}
                fill={selectedBird.color + '40'}
                stroke={selectedBird.color}
                strokeWidth="2"
              />

              {getRadarData(selectedBird).map((v, i) => {
                const angle = (i * 72 - 90) * Math.PI / 180
                const r = v * 75
                return (
                  <circle
                    key={i}
                    cx={100 + r * Math.cos(angle)}
                    cy={100 + r * Math.sin(angle)}
                    r="4"
                    fill={selectedBird.color}
                  />
                )
              })}
            </svg>
          </div>
        </div>
      </div>
    </div>
  )
}
