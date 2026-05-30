import { useRef, useEffect, useCallback } from 'react'
import { useHilbertStore, COLOR_THEMES } from '@/hooks/useHilbertStore'
import { useHilbertCurve } from '@/hooks/useHilbertCurve'

export default function HilbertCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cursorRef = useRef<HTMLCanvasElement>(null)
  const animFrameRef = useRef<number>(0)
  const currentSegmentRef = useRef(0)
  const canvasSizeRef = useRef<{
    width: number
    height: number
    size: number
    offsetX: number
    offsetY: number
  } | null>(null)
  const { order, speed, isPlaying, colorTheme, progress, setProgress, setPlaying } = useHilbertStore()
  const { points, gridSize, totalSegments } = useHilbertCurve(order)
  const isPlayingRef = useRef(isPlaying)
  const speedRef = useRef(speed)

  useEffect(() => { isPlayingRef.current = isPlaying }, [isPlaying])
  useEffect(() => { speedRef.current = speed }, [speed])

  const setupCanvasSize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const dpr = window.devicePixelRatio || 1
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    const ctx = canvas.getContext('2d')
    if (ctx) ctx.scale(dpr, dpr)
    if (cursorRef.current) {
      cursorRef.current.width = width * dpr
      cursorRef.current.height = height * dpr
      const cCtx = cursorRef.current.getContext('2d')
      if (cCtx) cCtx.scale(dpr, dpr)
    }
    const padding = 40
    const size = Math.min(width, height) - padding * 2
    const offsetX = (width - size) / 2
    const offsetY = (height - size) / 2
    const sizeInfo = { width, height, size, offsetX, offsetY }
    canvasSizeRef.current = sizeInfo
    return sizeInfo
  }, [])

  const drawGrid = useCallback((ctx: CanvasRenderingContext2D, size: number, offsetX: number, offsetY: number) => {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)'
    ctx.lineWidth = 0.5
    const step = size / gridSize
    for (let i = 0; i <= gridSize; i++) {
      const pos = offsetX + i * step
      ctx.beginPath()
      ctx.moveTo(pos, offsetY)
      ctx.lineTo(pos, offsetY + size)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(offsetX, offsetY + i * step)
      ctx.lineTo(offsetX + size, offsetY + i * step)
      ctx.stroke()
    }
  }, [gridSize])

  const drawBackground = useCallback((ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = '#0a0a0f'
    ctx.fillRect(0, 0, width, height)
    const g1 = ctx.createRadialGradient(0, 0, 0, 0, 0, width * 0.6)
    g1.addColorStop(0, 'rgba(0, 255, 204, 0.03)')
    g1.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = g1
    ctx.fillRect(0, 0, width, height)
    const g2 = ctx.createRadialGradient(width, height, 0, width, height, width * 0.6)
    g2.addColorStop(0, 'rgba(255, 0, 255, 0.02)')
    g2.addColorStop(1, 'rgba(0, 0, 0, 0)')
    ctx.fillStyle = g2
    ctx.fillRect(0, 0, width, height)
  }, [])

  const getSegmentColor = useCallback((index: number, total: number): string => {
    const t = index / total
    const themeConfig = COLOR_THEMES[colorTheme]
    const [hueStart, hueEnd, sat, light] = themeConfig.colors
    const hue = hueStart + (hueEnd - hueStart) * t
    return `hsl(${hue}, ${sat}%, ${light}%)`
  }, [colorTheme])

  const drawSegment = useCallback((
    ctx: CanvasRenderingContext2D,
    fromIdx: number,
    toIdx: number,
    size: number,
    offsetX: number,
    offsetY: number
  ) => {
    if (toIdx >= points.length) return
    const step = size / gridSize
    const from = points[fromIdx]
    const to = points[toIdx]
    const x1 = offsetX + from.x * step + step / 2
    const y1 = offsetY + from.y * step + step / 2
    const x2 = offsetX + to.x * step + step / 2
    const y2 = offsetY + to.y * step + step / 2

    const color = getSegmentColor(toIdx, totalSegments)
    ctx.save()
    ctx.shadowColor = color
    ctx.shadowBlur = 6
    ctx.strokeStyle = color
    ctx.lineWidth = Math.max(1.5, 4 - order * 0.4)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
    ctx.stroke()
    ctx.restore()
  }, [points, gridSize, totalSegments, getSegmentColor, order])

  const drawCursor = useCallback((idx: number, size: number, offsetX: number, offsetY: number) => {
    const cursor = cursorRef.current
    if (!cursor) return
    const cCtx = cursor.getContext('2d')
    if (!cCtx) return
    const dpr = window.devicePixelRatio || 1
    cCtx.clearRect(0, 0, cursor.width / dpr, cursor.height / dpr)
    if (idx < 0 || idx >= points.length) return
    const step = size / gridSize
    const pt = points[idx]
    const px = offsetX + pt.x * step + step / 2
    const py = offsetY + pt.y * step + step / 2
    const color = getSegmentColor(idx, totalSegments)
    cCtx.save()
    cCtx.shadowColor = color
    cCtx.shadowBlur = 18
    cCtx.fillStyle = '#ffffff'
    cCtx.beginPath()
    cCtx.arc(px, py, Math.max(2.5, 5 - order * 0.4), 0, Math.PI * 2)
    cCtx.fill()
    cCtx.restore()
  }, [points, gridSize, totalSegments, getSegmentColor, order])

  const redrawAll = useCallback((
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    size: number,
    offsetX: number,
    offsetY: number,
    upTo: number
  ) => {
    drawBackground(ctx, width, height)
    drawGrid(ctx, size, offsetX, offsetY)
    for (let i = 0; i < upTo && i < totalSegments; i++) {
      drawSegment(ctx, i, i + 1, size, offsetX, offsetY)
    }
    if (upTo > 0) {
      drawCursor(upTo - 1, size, offsetX, offsetY)
    } else {
      const cursor = cursorRef.current
      if (cursor) {
        const cCtx = cursor.getContext('2d')
        const dpr = window.devicePixelRatio || 1
        if (cCtx) cCtx.clearRect(0, 0, cursor.width / dpr, cursor.height / dpr)
      }
    }
  }, [drawBackground, drawGrid, drawSegment, drawCursor])

  useEffect(() => {
    currentSegmentRef.current = Math.round(progress * totalSegments)
  }, [progress, totalSegments])

  useEffect(() => {
    if (isPlaying && currentSegmentRef.current >= totalSegments) {
      currentSegmentRef.current = 0
      setProgress(0)
    }
  }, [isPlaying, totalSegments, setProgress])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const sizeInfo = setupCanvasSize()
    if (!sizeInfo) return
    const { width, height, size, offsetX, offsetY } = sizeInfo
    currentSegmentRef.current = 0
    redrawAll(ctx, width, height, size, offsetX, offsetY, 0)
    setProgress(0)
  }, [order, colorTheme, setupCanvasSize, redrawAll, setProgress])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    if (!isPlaying) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
        animFrameRef.current = 0
      }
      return
    }

    const sizeInfo = canvasSizeRef.current || setupCanvasSize()
    if (!sizeInfo) return
    const { size, offsetX, offsetY, width, height } = sizeInfo

    if (currentSegmentRef.current === 0) {
      redrawAll(ctx, width, height, size, offsetX, offsetY, 0)
    }

    const animate = () => {
      if (!isPlayingRef.current || currentSegmentRef.current >= totalSegments) {
        setPlaying(false)
        setProgress(1)
        drawCursor(currentSegmentRef.current > 0 ? currentSegmentRef.current - 1 : 0, size, offsetX, offsetY)
        return
      }

      const segmentsPerFrame = Math.max(1, Math.ceil(speedRef.current * totalSegments / 600))

      for (let i = 0; i < segmentsPerFrame && currentSegmentRef.current < totalSegments; i++) {
        drawSegment(ctx, currentSegmentRef.current, currentSegmentRef.current + 1, size, offsetX, offsetY)
        currentSegmentRef.current++
      }

      drawCursor(currentSegmentRef.current - 1, size, offsetX, offsetY)
      setProgress(currentSegmentRef.current / totalSegments)
      animFrameRef.current = requestAnimationFrame(animate)
    }

    animFrameRef.current = requestAnimationFrame(animate)

    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
        animFrameRef.current = 0
      }
    }
  }, [isPlaying, order, points, gridSize, totalSegments, setupCanvasSize, drawSegment, drawCursor, redrawAll, setProgress, setPlaying])

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const sizeInfo = setupCanvasSize()
      if (!sizeInfo) return
      const { width, height, size, offsetX, offsetY } = sizeInfo
      redrawAll(ctx, width, height, size, offsetX, offsetY, currentSegmentRef.current)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [setupCanvasSize, redrawAll])

  return (
    <div className="absolute inset-0">
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ background: '#0a0a0f' }}
      />
      <canvas
        ref={cursorRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </div>
  )
}
