import { useGameStore } from '@/store/gameStore'
import { Trophy, Target, Flame, RotateCcw, Home } from 'lucide-react'
import { DIFFICULTY_CONFIG } from '@/data/reactions'

export default function SettlementScreen() {
  const score = useGameStore((s) => s.score)
  const history = useGameStore((s) => s.history)
  const maxStreak = useGameStore((s) => s.maxStreak)
  const difficulty = useGameStore((s) => s.difficulty)
  const resetGame = useGameStore((s) => s.resetGame)
  const startGame = useGameStore((s) => s.startGame)

  const correctCount = history.filter((h) => h.correct).length
  const accuracy = history.length > 0 ? Math.round((correctCount / history.length) * 100) : 0
  const avgTime = history.length > 0
    ? (history.reduce((sum, h) => sum + h.timeTaken, 0) / history.length).toFixed(1)
    : '0'

  const getGrade = () => {
    if (accuracy >= 90) return { label: 'S', color: 'text-yellow-400', desc: '化学大师！' }
    if (accuracy >= 70) return { label: 'A', color: 'text-green-400', desc: '优秀！原理掌握很好' }
    if (accuracy >= 50) return { label: 'B', color: 'text-cyan-400', desc: '不错！继续加油' }
    if (accuracy >= 30) return { label: 'C', color: 'text-orange-400', desc: '还需练习哦' }
    return { label: 'D', color: 'text-red-400', desc: '再来一次吧！' }
  }

  const grade = getGrade()

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-5"
            style={{
              width: `${4 + Math.random() * 8}px`,
              height: `${4 + Math.random() * 8}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: ['#00ff88', '#ff6b35', '#4fc3f7', '#ffd700'][i % 4],
              animation: `float ${8 + Math.random() * 12}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center max-w-md mx-auto px-6">
        <div className="mb-8">
          <div className={`
            inline-flex items-center justify-center w-24 h-24 rounded-full border-2 mb-4
            ${accuracy >= 70 ? 'border-green-400/40 bg-green-400/10' : 'border-orange-400/40 bg-orange-400/10'}
          `}>
            <Trophy className={`w-12 h-12 ${accuracy >= 70 ? 'text-green-400' : 'text-orange-400'}`} />
          </div>
        </div>

        <h2 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          挑战完成
        </h2>
        <p className="text-sm text-gray-500 mb-8">
          难度: {DIFFICULTY_CONFIG[difficulty].label} · {history.length}轮
        </p>

        <div className={`
          inline-flex items-center justify-center w-20 h-20 rounded-2xl border-2 mb-6
          ${accuracy >= 70 ? 'border-green-400/40 bg-green-400/10' : 'border-orange-400/40 bg-orange-400/10'}
        `}>
          <span className={`text-4xl font-bold ${grade.color}`} style={{ fontFamily: 'Orbitron, sans-serif' }}>
            {grade.label}
          </span>
        </div>
        <p className={`text-sm mb-8 ${grade.color}`}>{grade.desc}</p>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <Trophy className="w-4 h-4 text-yellow-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>{score.toLocaleString()}</p>
            <p className="text-[10px] text-gray-500 uppercase mt-1">总分</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <Target className="w-4 h-4 text-cyan-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>{accuracy}%</p>
            <p className="text-[10px] text-gray-500 uppercase mt-1">正确率</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/5 p-4">
            <Flame className="w-4 h-4 text-orange-400 mx-auto mb-2" />
            <p className="text-2xl font-bold text-white" style={{ fontFamily: 'Orbitron, sans-serif' }}>{maxStreak}</p>
            <p className="text-[10px] text-gray-500 uppercase mt-1">最大连击</p>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-white/5 p-4 mb-8">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest mb-3">每轮详情</p>
          <div className="flex flex-col gap-2">
            {history.map((h, i) => (
              <div key={i} className="flex items-center gap-3 text-xs">
                <span className="w-5 text-gray-500">R{i + 1}</span>
                <span className={`w-5 h-5 rounded flex items-center justify-center font-bold text-[10px] ${h.correct ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {h.correct ? '✓' : '✗'}
                </span>
                <span className="text-gray-400 flex-1 text-left truncate">{h.disturbance.description}</span>
                <span className="text-gray-600">{h.timeTaken.toFixed(1)}s</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-white/10 flex justify-between text-xs">
            <span className="text-gray-500">平均用时</span>
            <span className="text-gray-300">{avgTime}s</span>
          </div>
        </div>

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => startGame(difficulty)}
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-cyan-400 to-green-400 text-gray-900 font-bold
              hover:from-cyan-300 hover:to-green-300 transition-all duration-300 hover:scale-105 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            再来一局
          </button>
          <button
            onClick={resetGame}
            className="flex items-center gap-2 px-6 py-3 rounded-full border border-white/20 text-white font-semibold
              hover:bg-white/10 transition-all duration-300 hover:scale-105 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            返回主页
          </button>
        </div>
      </div>
    </div>
  )
}
