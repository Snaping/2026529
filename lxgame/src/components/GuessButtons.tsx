import { useGameStore } from '@/store/gameStore'
import type { GuessDirection } from '@/data/reactions'
import { ChevronLeft, Circle, ChevronRight } from 'lucide-react'

export default function GuessButtons() {
  const phase = useGameStore((s) => s.phase)
  const submitGuess = useGameStore((s) => s.submitGuess)
  const lastGuess = useGameStore((s) => s.lastGuess)
  const lastCorrect = useGameStore((s) => s.lastCorrect)

  const isGuessing = phase === 'guessing'
  const isResult = phase === 'result'

  const handleGuess = (direction: GuessDirection) => {
    if (!isGuessing) return
    submitGuess(direction)
  }

  const buttons: { direction: GuessDirection; label: string; sublabel: string; icon: React.ReactNode; color: string; activeColor: string; glowColor: string }[] = [
    {
      direction: 'left',
      label: '向左',
      sublabel: '逆向移动',
      icon: <ChevronLeft className="w-6 h-6" />,
      color: 'border-orange-500/30 text-orange-400',
      activeColor: 'border-orange-400 bg-orange-400/15 text-orange-300 shadow-[0_0_25px_rgba(255,107,53,0.2)]',
      glowColor: 'hover:shadow-[0_0_25px_rgba(255,107,53,0.15)] hover:border-orange-400/60 hover:bg-orange-400/10',
    },
    {
      direction: 'none',
      label: '不动',
      sublabel: '平衡不变',
      icon: <Circle className="w-5 h-5" />,
      color: 'border-gray-500/30 text-gray-400',
      activeColor: 'border-gray-300 bg-gray-400/15 text-gray-200 shadow-[0_0_25px_rgba(156,163,175,0.2)]',
      glowColor: 'hover:shadow-[0_0_25px_rgba(156,163,175,0.1)] hover:border-gray-400/60 hover:bg-gray-400/10',
    },
    {
      direction: 'right',
      label: '向右',
      sublabel: '正向移动',
      icon: <ChevronRight className="w-6 h-6" />,
      color: 'border-green-500/30 text-green-400',
      activeColor: 'border-green-400 bg-green-400/15 text-green-300 shadow-[0_0_25px_rgba(0,255,136,0.2)]',
      glowColor: 'hover:shadow-[0_0_25px_rgba(0,255,136,0.15)] hover:border-green-400/60 hover:bg-green-400/10',
    },
  ]

  return (
    <div className="flex items-center justify-center gap-4">
      {buttons.map((btn) => {
        const isSelected = isResult && lastGuess === btn.direction
        const isCorrectChoice = isResult && lastCorrect && lastGuess === btn.direction
        const isWrongChoice = isResult && !lastCorrect && lastGuess === btn.direction

        return (
          <button
            key={btn.direction}
            onClick={() => handleGuess(btn.direction)}
            disabled={!isGuessing}
            className={`
              relative flex flex-col items-center gap-1.5 px-8 py-4 rounded-2xl border-2
              transition-all duration-300 font-bold
              ${!isGuessing && !isResult ? 'opacity-40 cursor-not-allowed' : ''}
              ${isGuessing ? `cursor-pointer ${btn.color} ${btn.glowColor} hover:scale-105 active:scale-95` : ''}
              ${isSelected ? btn.activeColor : ''}
              ${isCorrectChoice ? '!border-green-400 !bg-green-400/20 !text-green-300' : ''}
              ${isWrongChoice ? '!border-red-400 !bg-red-400/20 !text-red-300' : ''}
            `}
          >
            {btn.icon}
            <span className="text-sm">{btn.label}</span>
            <span className="text-[10px] opacity-60">{btn.sublabel}</span>

            {isGuessing && (
              <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
            )}
          </button>
        )
      })}
    </div>
  )
}
