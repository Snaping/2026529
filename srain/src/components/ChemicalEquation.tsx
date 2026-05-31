import { useSimStore, SIM_STEPS } from '@/store/simulation'
import { useState } from 'react'
import { Beaker, X } from 'lucide-react'

export default function ChemicalEquation() {
  const { currentStep, showEquation, toggleEquation } = useSimStore()
  const [expandedEq, setExpandedEq] = useState<number | null>(null)
  const step = SIM_STEPS[currentStep]

  if (!showEquation) {
    return (
      <button
        onClick={toggleEquation}
        className="fixed top-20 left-4 z-20 glass-card p-3 text-acid-yellow/70 hover:text-acid-yellow transition-all"
      >
        <Beaker size={20} />
      </button>
    )
  }

  const equations = step.equation.split(' | ')

  return (
    <div className="fixed top-20 left-4 z-20 w-80 animate-slide-in-left">
      <div className="glass-panel p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Beaker size={18} style={{ color: step.highlightColor }} />
            <span className="font-display text-xs tracking-widest" style={{ color: step.highlightColor }}>
              化学方程式
            </span>
          </div>
          <button
            onClick={toggleEquation}
            className="text-acid-cloud/40 hover:text-acid-cloud/80 transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        <div className="space-y-3">
          {equations.map((eq, idx) => {
            const isExpanded = expandedEq === idx
            return (
              <div key={idx} className="group">
                <button
                  onClick={() => setExpandedEq(isExpanded ? null : idx)}
                  className="w-full text-left chem-equation text-sm py-2 px-3 rounded-lg transition-all"
                  style={{
                    backgroundColor: isExpanded ? `${step.highlightColor}15` : 'rgba(255,255,255,0.03)',
                    borderLeft: `3px solid ${isExpanded ? step.highlightColor : 'transparent'}`,
                  }}
                >
                  <span style={{ color: isExpanded ? step.highlightColor : '#e8edf5' }}>
                    {eq}
                  </span>
                </button>
                {isExpanded && (
                  <div className="mt-2 px-3 py-2 text-xs text-acid-cloud/60 leading-relaxed animate-fade-in">
                    {step.equationDetail}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <div className="mt-4 pt-3 border-t border-white/5">
          <p className="text-xs text-acid-cloud/40">
            点击方程式查看详细解释
          </p>
        </div>
      </div>
    </div>
  )
}
