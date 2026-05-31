import { useRef } from 'react'
import { useCanvasAnimation } from '@/hooks/useCanvasAnimation'

export default function AnimationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useCanvasAnimation(canvasRef)

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ imageRendering: 'auto' }}
    />
  )
}
