import { useGameStore } from '@/store/gameStore'
import { Trophy, Flame, Target, Clock } from 'lucide-react'

export default function ScorePanel() {
  const score = useGameStore((s) => s.score)
  const streak = useGameStore((s) => s.streak)
  const round = useGameStore((s) => s.round)
  const totalRounds = useGameStore((s) => s.totalRounds)
  const history = useGameStore((s) => s.history)
  const phase = useGameStore((s) => s.phase)

  const correctCount = history.filter((h) => h.correct).length
  const accuracy = history.length > 0 ? Math.round((correctCount / history.length) * 100) : 0
  const progressPct = (round / totalRounds) * 100
  const streakMultiplier = Math.min(streak, 5)

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Trophy className="w-4 h-4 text-yellow-400" />
          <span className="text-xs font-semibold text-yellow-400 uppercase tracking-widest">得分</span>
        </div>
        <div className="text-4xl font-bold text-white mb-1" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          {score.toLocaleString()}
        </div>
        {streak > 1 && (
          <div className="flex items-center gap-1.5 mt-1">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            <span className="text-xs text-orange-400 font-semibold">
              连击 x{streakMultiplier}
            </span>
          </div>
        )}
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">进度</span>
          </div>
          <span className="text-xs text-gray-400">
            第 <span className="text-white font-bold">{round}</span> / {totalRounds} 轮
          </span>
        </div>
        <div className="w-full h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 to-green-400 rounded-full transition-all duration-700 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <Clock className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-semibold text-purple-400 uppercase tracking-widest">统计</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-[10px] text-gray-500 uppercase">正确率</p>
            <p className="text-lg font-bold text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>{accuracy}%</p>
          </div>
          <div>
            <p className="text-[10px] text-gray-500 uppercase">正确/总</p>
            <p className="text-lg font-bold text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>{correctCount}/{history.length}</p>
          </div>
        </div>
      </div>

      {history.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
          <span className="text-[10px] text-gray-500 uppercase tracking-widest mb-2 block">历史</span>
          <div className="flex gap-1.5 flex-wrap">
            {history.map((h, i) => (
              <div
                key={i}
                className={`
                  w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold border
                  ${h.correct
                    ? 'border-green-500/40 bg-green-500/15 text-green-400'
                    : 'border-red-500/40 bg-red-500/15 text-red-400'
                  }
                `}
              >
                {h.correct ? '✓' : '✗'}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
