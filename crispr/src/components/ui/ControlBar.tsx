import { useAnimationStore, STAGE_LABELS, STAGE_DESCRIPTIONS, STAGE_DURATIONS, type AnimationStage } from '@/store/useAnimationStore'
import { Play, Pause, RotateCcw, SkipForward, Gauge } from 'lucide-react'

const STAGE_ORDER: AnimationStage[] = [
  'IDLE',
  'SCANNING',
  'PAM_RECOGNIZED',
  'UNWINDING',
  'RNA_PAIRING',
  'CLEAVING',
  'COMPLETED',
]

export default function ControlBar() {
  const stage = useAnimationStore((s) => s.stage)
  const isPlaying = useAnimationStore((s) => s.isPlaying)
  const speed = useAnimationStore((s) => s.speed)
  const stageProgress = useAnimationStore((s) => s.stageProgress)
  const setPlaying = useAnimationStore((s) => s.setPlaying)
  const setSpeed = useAnimationStore((s) => s.setSpeed)
  const setStage = useAnimationStore((s) => s.setStage)
  const reset = useAnimationStore((s) => s.reset)

  const currentIdx = STAGE_ORDER.indexOf(stage)
  const totalDuration = Object.values(STAGE_DURATIONS).reduce((a, b) => a + b, 0)
  let elapsed = 0
  for (let i = 0; i < currentIdx; i++) {
    elapsed += STAGE_DURATIONS[STAGE_ORDER[i]]
  }
  elapsed += STAGE_DURATIONS[stage] * stageProgress
  const overallProgress = totalDuration > 0 ? elapsed / totalDuration : 0

  const handlePlayPause = () => {
    if (stage === 'IDLE') {
      setStage('SCANNING')
      setPlaying(true)
    } else if (stage === 'COMPLETED') {
      reset()
      setStage('SCANNING')
      setPlaying(true)
    } else {
      setPlaying(!isPlaying)
    }
  }

  const handleNext = () => {
    const nextIdx = currentIdx + 1
    if (nextIdx < STAGE_ORDER.length) {
      setStage(STAGE_ORDER[nextIdx])
      setPlaying(true)
    }
  }

  const handleReset = () => {
    reset()
  }

  return (
    <div className="glass-panel rounded-2xl p-4 animate-slide-up">
      <div className="flex items-center gap-4 mb-3">
        <div className="flex items-center gap-2">
          <button
            onClick={handlePlayPause}
            className="w-10 h-10 rounded-full bg-crispr-accent/20 border border-crispr-accent/40 flex items-center justify-center text-crispr-accent hover:bg-crispr-accent/30 transition-all duration-200 hover:scale-110"
          >
            {isPlaying ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
          </button>
          <button
            onClick={handleNext}
            className="w-8 h-8 rounded-full bg-crispr-dim/60 border border-crispr-border flex items-center justify-center text-crispr-muted hover:text-crispr-accent hover:border-crispr-accent/40 transition-all duration-200"
          >
            <SkipForward size={14} />
          </button>
          <button
            onClick={handleReset}
            className="w-8 h-8 rounded-full bg-crispr-dim/60 border border-crispr-border flex items-center justify-center text-crispr-muted hover:text-crispr-cleave hover:border-crispr-cleave/40 transition-all duration-200"
          >
            <RotateCcw size={14} />
          </button>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-display text-crispr-accent tracking-wider">
              {STAGE_LABELS[stage]}
            </span>
            <span className="text-xs text-crispr-muted font-mono">
              {Math.round(overallProgress * 100)}%
            </span>
          </div>
          <div className="h-1.5 bg-crispr-dim rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-100"
              style={{
                width: `${overallProgress * 100}%`,
                background: 'linear-gradient(90deg, #00ffc8, #4da6ff, #ff2d7b)',
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 min-w-[100px]">
          <Gauge size={14} className="text-crispr-muted" />
          <input
            type="range"
            min="0.25"
            max="3"
            step="0.25"
            value={speed}
            onChange={(e) => setSpeed(parseFloat(e.target.value))}
            className="w-16 h-1 accent-crispr-accent cursor-pointer"
          />
          <span className="text-xs text-crispr-muted font-mono w-8">{speed}x</span>
        </div>
      </div>

      <div className="flex gap-1">
        {STAGE_ORDER.filter((s) => s !== 'IDLE').map((s, i) => {
          const isActive = s === stage
          const isPast = STAGE_ORDER.indexOf(s) < currentIdx
          return (
            <button
              key={s}
              onClick={() => {
                setStage(s)
                setPlaying(true)
              }}
              className={`flex-1 h-1.5 rounded-full transition-all duration-300 ${
                isActive
                  ? 'bg-crispr-accent shadow-[0_0_8px_rgba(0,255,200,0.5)]'
                  : isPast
                  ? 'bg-crispr-accent/40'
                  : 'bg-crispr-dim'
              }`}
              title={STAGE_LABELS[s]}
            />
          )
        })}
      </div>
    </div>
  )
}
