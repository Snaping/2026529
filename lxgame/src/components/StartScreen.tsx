import { useState } from 'react'
import { useGameStore } from '@/store/gameStore'
import { DIFFICULTY_CONFIG, type Difficulty } from '@/data/reactions'
import { FlaskConical, Atom, Zap, Trophy } from 'lucide-react'

export default function StartScreen() {
  const startGame = useGameStore((s) => s.startGame)
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>('medium')

  const difficulties: { key: Difficulty; icon: React.ReactNode; desc: string }[] = [
    { key: 'easy', icon: <Atom className="w-5 h-5" />, desc: `仅浓度扰动 · ${DIFFICULTY_CONFIG.easy.rounds}轮` },
    { key: 'medium', icon: <FlaskConical className="w-5 h-5" />, desc: `浓度+温度 · ${DIFFICULTY_CONFIG.medium.rounds}轮` },
    { key: 'hard', icon: <Zap className="w-5 h-5" />, desc: `全部扰动 · ${DIFFICULTY_CONFIG.hard.rounds}轮` },
  ]

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full opacity-10"
            style={{
              width: `${8 + Math.random() * 16}px`,
              height: `${8 + Math.random() * 16}px`,
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: ['#00ff88', '#ff6b35', '#4fc3f7', '#ffd700', '#7c4dff'][i % 5],
              animation: `float ${5 + Math.random() * 10}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 text-center max-w-lg mx-auto px-6">
        <div className="mb-8 animate-pulse-slow">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full border-2 border-cyan-400/30 bg-cyan-400/5 mb-6">
            <FlaskConical className="w-12 h-12 text-cyan-400" />
          </div>
        </div>

        <h1 className="font-display text-5xl font-bold mb-3 tracking-tight" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          <span className="bg-gradient-to-r from-cyan-400 via-green-400 to-orange-400 bg-clip-text text-transparent">
            Le Chatelier
          </span>
        </h1>
        <p className="text-xl text-cyan-200/80 mb-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          勒夏特列原理
        </p>
        <p className="text-sm text-gray-400 mb-10">
          化学平衡受扰动后，你能否正确判断平衡移动方向？
        </p>

        <div className="mb-8">
          <p className="text-xs text-gray-500 uppercase tracking-widest mb-4">选择难度</p>
          <div className="flex gap-3 justify-center">
            {difficulties.map(({ key, icon, desc }) => (
              <button
                key={key}
                onClick={() => setSelectedDifficulty(key)}
                className={`
                  flex flex-col items-center gap-2 px-5 py-4 rounded-xl border transition-all duration-300 cursor-pointer
                  ${selectedDifficulty === key
                    ? 'border-cyan-400/60 bg-cyan-400/10 shadow-[0_0_20px_rgba(79,195,247,0.15)]'
                    : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/8'
                  }
                `}
              >
                <span className={selectedDifficulty === key ? 'text-cyan-400' : 'text-gray-400'}>{icon}</span>
                <span className={`text-sm font-semibold ${selectedDifficulty === key ? 'text-cyan-300' : 'text-gray-300'}`}>
                  {DIFFICULTY_CONFIG[key].label}
                </span>
                <span className="text-[10px] text-gray-500">{desc}</span>
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={() => startGame(selectedDifficulty)}
          className="group relative inline-flex items-center gap-3 px-10 py-4 rounded-full font-bold text-lg text-gray-900 bg-gradient-to-r from-cyan-400 to-green-400 hover:from-cyan-300 hover:to-green-300 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(0,255,136,0.3)] cursor-pointer"
        >
          <Trophy className="w-5 h-5 transition-transform group-hover:rotate-12" />
          开始挑战
        </button>

        <div className="mt-12 text-[11px] text-gray-600 leading-relaxed max-w-sm mx-auto">
          <p className="mb-1">勒夏特列原理：如果改变影响平衡的条件，平衡就向能够减弱这种改变的方向移动。</p>
          <p>选择 ← 向左 / ● 不动 / → 向右 来猜测平衡移动方向</p>
        </div>
      </div>
    </div>
  )
}
