import { useGameStore } from '@/store/gameStore'
import { BookOpen } from 'lucide-react'

export default function KnowledgePanel() {
  const reaction = useGameStore((s) => s.currentReaction)
  const disturbance = useGameStore((s) => s.currentDisturbance)
  const difficulty = useGameStore((s) => s.difficulty)
  const phase = useGameStore((s) => s.phase)

  if (!reaction) return null

  const showExplanation = phase === 'result' && disturbance

  return (
    <div className="flex flex-col gap-4 w-full">
      <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
        <div className="flex items-center gap-2 mb-3">
          <BookOpen className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">当前反应</span>
        </div>
        <p
          className="text-lg font-bold text-white mb-3 tracking-wide"
          dangerouslySetInnerHTML={{ __html: reaction.equationHTML }}
        />
        <div className="flex flex-col gap-1">
          {reaction.reactants.map((sub, i) => (
            <div key={`r-${i}`} className="flex items-center gap-2 text-xs">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: sub.color, boxShadow: `0 0 6px ${sub.glowColor}` }} />
              <span className="text-gray-300">{sub.name} ({sub.formula})</span>
              <span className="text-gray-600 ml-auto">反应物</span>
            </div>
          ))}
          {reaction.products.map((sub, i) => (
            <div key={`p-${i}`} className="flex items-center gap-2 text-xs">
              <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: sub.color, boxShadow: `0 0 6px ${sub.glowColor}` }} />
              <span className="text-gray-300">{sub.name} ({sub.formula})</span>
              <span className="text-gray-600 ml-auto">生成物</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-widest">反应特性</span>
        </div>
        <div className="text-xs text-gray-400 space-y-1">
          <p>
            <span className="text-gray-300 font-medium">{reaction.isExothermic ? '放热反应' : '吸热反应'}</span>
            {' '}(ΔH {reaction.isExothermic ? '<' : '>'} 0)
          </p>
          <p>
            气体分子数: {reaction.gasMolesReactants} → {reaction.gasMolesProducts}
            {reaction.gasMolesReactants > reaction.gasMolesProducts && ' (减少)'}
            {reaction.gasMolesReactants < reaction.gasMolesProducts && ' (增加)'}
            {reaction.gasMolesReactants === reaction.gasMolesProducts && ' (不变)'}
          </p>
          <p>
            难度: <span className="text-cyan-300">{difficulty === 'easy' ? '初级' : difficulty === 'medium' ? '中级' : '高级'}</span>
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 backdrop-blur-sm p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-semibold text-amber-300 uppercase tracking-widest">勒夏特列原理</span>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          如果改变影响平衡的条件（如浓度、温度或压强），平衡就向能够<span className="text-amber-300 font-medium">减弱</span>这种改变的方向移动。
        </p>
      </div>

      {showExplanation && disturbance && (
        <div className={`
          rounded-xl border p-4
          ${phase === 'result'
            ? 'border-green-500/30 bg-green-500/10 animate-fadeIn'
            : 'border-white/10 bg-white/5'
          }
        `}>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-semibold text-green-400 uppercase tracking-widest">原理解析</span>
          </div>
          <p className="text-xs text-gray-300 leading-relaxed">
            {disturbance.explanation}
          </p>
        </div>
      )}
    </div>
  )
}
