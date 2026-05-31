import { useGameStore } from '@/store/gameStore'
import { useEffect, useState } from 'react'
import { CheckCircle, XCircle } from 'lucide-react'

export default function ResultOverlay() {
  const phase = useGameStore((s) => s.phase)
  const lastCorrect = useGameStore((s) => s.lastCorrect)
  const lastGuess = useGameStore((s) => s.lastGuess)
  const currentDisturbance = useGameStore((s) => s.currentDisturbance)
  const streak = useGameStore((s) => s.streak)
  const nextRound = useGameStore((s) => s.nextRound)
  const round = useGameStore((s) => s.round)
  const totalRounds = useGameStore((s) => s.totalRounds)

  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (phase === 'result') {
      setVisible(true)
    } else {
      setVisible(false)
    }
  }, [phase])

  if (!visible || lastCorrect === null || !currentDisturbance) return null

  const directionLabel = (d: string) => {
    if (d === 'left') return '← 向左移动'
    if (d === 'right') return '向右移动 →'
    return '● 不移动'
  }

  const isLastRound = round >= totalRounds

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <div className="relative z-10 flex flex-col items-center gap-6 animate-scaleIn">
        <div className={`
          flex items-center justify-center w-28 h-28 rounded-full
          ${lastCorrect
            ? 'bg-green-500/20 border-2 border-green-400/50 shadow-[0_0_60px_rgba(34,197,94,0.3)]'
            : 'bg-red-500/20 border-2 border-red-400/50 shadow-[0_0_60px_rgba(239,68,68,0.3)]'
          }
        `}>
          {lastCorrect ? (
            <CheckCircle className="w-16 h-16 text-green-400" />
          ) : (
            <XCircle className="w-16 h-16 text-red-400" />
          )}
        </div>

        <div className="text-center">
          <p className={`text-2xl font-bold mb-2 ${lastCorrect ? 'text-green-400' : 'text-red-400'}`}>
            {lastCorrect ? '回答正确！' : '回答错误'}
          </p>

          {!lastCorrect && (
            <div className="mb-3">
              <p className="text-sm text-gray-400">你的答案: <span className="text-red-300">{directionLabel(lastGuess || '')}</span></p>
              <p className="text-sm text-gray-400">正确答案: <span className="text-green-300">{directionLabel(currentDisturbance.direction)}</span></p>
            </div>
          )}

          {lastCorrect && streak > 1 && (
            <p className="text-sm text-orange-400 font-semibold">
              🔥 连击 x{Math.min(streak, 5)}！
            </p>
          )}
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-md p-4 max-w-sm">
          <p className="text-xs text-gray-300 leading-relaxed">
            {currentDisturbance.explanation}
          </p>
        </div>

        <button
          onClick={nextRound}
          className="px-8 py-3 rounded-full bg-white/10 border border-white/20 text-white font-semibold
            hover:bg-white/20 hover:border-white/30 transition-all duration-300 hover:scale-105 cursor-pointer"
        >
          {isLastRound ? '查看结果' : '下一轮 →'}
        </button>
      </div>
    </div>
  )
}
