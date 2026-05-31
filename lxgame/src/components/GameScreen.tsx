import { useGameStore } from '@/store/gameStore'
import ParticleCanvas from '@/components/ParticleCanvas'
import KnowledgePanel from '@/components/KnowledgePanel'
import ScorePanel from '@/components/ScorePanel'
import DisturbanceBanner from '@/components/DisturbanceBanner'
import GuessButtons from '@/components/GuessButtons'
import ResultOverlay from '@/components/ResultOverlay'
import { ArrowRight, ArrowLeft } from 'lucide-react'

export default function GameScreen() {
  const phase = useGameStore((s) => s.phase)
  const currentReaction = useGameStore((s) => s.currentReaction)
  const currentDisturbance = useGameStore((s) => s.currentDisturbance)
  const lastCorrect = useGameStore((s) => s.lastCorrect)

  const resultDirection = phase === 'result' && currentDisturbance ? currentDisturbance.direction : null

  return (
    <div className="h-screen overflow-hidden flex flex-col bg-[#0a0e27]">
      <DisturbanceBanner />

      <div className="flex-1 flex flex-col lg:flex-row gap-3 p-3 pt-14 lg:pt-3 overflow-hidden">
        <div className="hidden lg:flex lg:flex-col w-60 flex-shrink-0 overflow-y-auto">
          <KnowledgePanel />
        </div>

        <div className="flex-1 flex flex-col gap-3 min-w-0 min-h-0 overflow-hidden">
          <div className="relative flex-1 min-h-0 rounded-2xl overflow-hidden border border-white/10 bg-[#0a0e27]">
            <ParticleCanvas
              reaction={currentReaction}
              disturbance={currentDisturbance}
              resultDirection={resultDirection}
              showResult={phase === 'result'}
            />

            {currentReaction && (
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/60 backdrop-blur-sm border border-white/10">
                  <span className="text-xs text-orange-400 flex items-center gap-1">
                    <ArrowLeft className="w-3 h-3" />
                    反应物
                  </span>
                  <span
                    className="text-sm font-bold text-white"
                    dangerouslySetInnerHTML={{ __html: currentReaction.equationHTML }}
                  />
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    生成物
                    <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            )}

            {phase === 'playing' && (
              <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="text-lg text-cyan-300 font-semibold animate-pulse">
                  ⚗️ 扰动发生中...
                </div>
              </div>
            )}

            {phase === 'guessing' && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10">
                <div className="px-4 py-2 rounded-full bg-cyan-400/10 border border-cyan-400/30 text-cyan-300 text-sm font-semibold animate-pulse">
                  请选择平衡移动方向 ⏱
                </div>
              </div>
            )}

            {phase === 'result' && resultDirection && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10">
                <div className={`
                  px-4 py-2 rounded-full border text-sm font-semibold
                  ${lastCorrect
                    ? 'bg-green-400/10 border-green-400/30 text-green-300'
                    : 'bg-red-400/10 border-red-400/30 text-red-300'
                  }
                `}>
                  平衡{resultDirection === 'left' ? '← 向左' : resultDirection === 'right' ? '向右 →' : '● 不'}移动
                </div>
              </div>
            )}
          </div>

          <div className="flex-shrink-0 py-1">
            <GuessButtons />
          </div>
        </div>

        <div className="hidden lg:flex lg:flex-col w-52 flex-shrink-0 overflow-y-auto">
          <ScorePanel />
        </div>
      </div>

      <div className="lg:hidden flex-shrink-0 px-3 pb-3 overflow-y-auto max-h-40">
        <div className="flex gap-3">
          <div className="flex-1 min-w-0">
            <KnowledgePanel />
          </div>
          <div className="w-40 flex-shrink-0">
            <ScorePanel />
          </div>
        </div>
      </div>

      <ResultOverlay />
    </div>
  )
}
