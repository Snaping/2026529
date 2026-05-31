import { useEffect, useRef, useCallback } from 'react'
import { CRISPRRenderer } from '@/utils/dnaRenderer'
import { useAnimationStore, STAGE_DURATIONS, type AnimationStage } from '@/store/useAnimationStore'

export function useCanvasAnimation(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const rendererRef = useRef<CRISPRRenderer | null>(null)
  const animFrameRef = useRef<number>(0)
  const lastTimeRef = useRef<number>(0)
  const stageTimeRef = useRef<number>(0)
  const prevStageRef = useRef<AnimationStage>('IDLE')

  const stage = useAnimationStore((s) => s.stage)
  const isPlaying = useAnimationStore((s) => s.isPlaying)
  const speed = useAnimationStore((s) => s.speed)
  const setStageProgress = useAnimationStore((s) => s.setStageProgress)
  const nextStage = useAnimationStore((s) => s.nextStage)
  const setPlaying = useAnimationStore((s) => s.setPlaying)

  const init = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    if (rendererRef.current) {
      rendererRef.current.destroy()
    }
    rendererRef.current = new CRISPRRenderer(canvas)
  }, [canvasRef])

  useEffect(() => {
    init()
    const handleResize = () => {
      if (rendererRef.current) {
        rendererRef.current.resize()
      }
    }
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      if (rendererRef.current) {
        rendererRef.current.destroy()
      }
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [init])

  useEffect(() => {
    if (!isPlaying && stage === 'IDLE') {
      const canvas = canvasRef.current
      if (!canvas || !rendererRef.current) return
      rendererRef.current.render('IDLE', 0, 0, speed)
      return
    }

    if (!isPlaying) {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
      return
    }

    lastTimeRef.current = performance.now()

    if (stage !== prevStageRef.current) {
      stageTimeRef.current = 0
      prevStageRef.current = stage
    } else {
      const currentStageProgress = useAnimationStore.getState().stageProgress
      const duration = STAGE_DURATIONS[stage as AnimationStage]
      if (duration > 0) {
        stageTimeRef.current = currentStageProgress * duration
      }
    }

    const animate = (now: number) => {
      const dt = Math.min(now - lastTimeRef.current, 50)
      lastTimeRef.current = now

      const currentStage = useAnimationStore.getState().stage

      if (currentStage !== prevStageRef.current) {
        stageTimeRef.current = 0
        prevStageRef.current = currentStage
      }

      if (currentStage !== 'IDLE' && currentStage !== 'COMPLETED') {
        stageTimeRef.current += dt * speed
        const duration = STAGE_DURATIONS[currentStage as AnimationStage]
        const progress = Math.min(stageTimeRef.current / duration, 1)
        setStageProgress(progress)

        if (progress >= 1) {
          stageTimeRef.current = 0
          nextStage()
        }
      } else if (currentStage === 'COMPLETED') {
        stageTimeRef.current += dt * speed
        const progress = Math.min(stageTimeRef.current / STAGE_DURATIONS.COMPLETED, 1)
        setStageProgress(progress)
        if (progress >= 1) {
          setPlaying(false)
        }
      }

      const renderStage = useAnimationStore.getState().stage
      const renderProgress = useAnimationStore.getState().stageProgress
      const renderSpeed = useAnimationStore.getState().speed

      if (rendererRef.current) {
        rendererRef.current.render(renderStage, renderProgress, dt, renderSpeed)
      }

      animFrameRef.current = requestAnimationFrame(animate)
    }

    animFrameRef.current = requestAnimationFrame(animate)
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current)
      }
    }
  }, [isPlaying, stage, speed, canvasRef, setStageProgress, nextStage, setPlaying])

  return { init }
}
