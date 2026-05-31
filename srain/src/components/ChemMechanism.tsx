import { CHEM_REACTIONS } from '@/data/detailData'
import { useState } from 'react'
import { Beaker, ChevronDown, ChevronUp } from 'lucide-react'

export default function ChemMechanism() {
  const [expandedIdx, setExpandedIdx] = useState<number | null>(0)

  return (
    <section className="mb-16">
      <div className="flex items-center gap-3 mb-8">
        <Beaker size={24} className="text-acid-orange" />
        <h2 className="section-title text-gradient-acid">化学机制分析</h2>
      </div>

      <p className="text-acid-cloud/60 text-sm mb-8 max-w-2xl leading-relaxed">
        酸雨的形成涉及多步化学反应，主要包括SO₂的硫酸化路径和NOx的硝酸化路径。
        点击下方反应卡片查看详细机制说明。
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CHEM_REACTIONS.map((reaction, idx) => {
          const isExpanded = expandedIdx === idx
          return (
            <button
              key={idx}
              onClick={() => setExpandedIdx(isExpanded ? null : idx)}
              className="glass-card p-5 text-left transition-all duration-300 hover:border-white/10"
              style={{
                borderLeft: `3px solid ${reaction.color}`,
                boxShadow: isExpanded ? `0 0 30px ${reaction.color}15` : 'none',
              }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="font-display text-xs px-2 py-0.5 rounded-full"
                    style={{ backgroundColor: `${reaction.color}20`, color: reaction.color }}
                  >
                    {reaction.conditions}
                  </span>
                </div>
                {isExpanded ? (
                  <ChevronUp size={16} className="text-acid-cloud/40" />
                ) : (
                  <ChevronDown size={16} className="text-acid-cloud/40" />
                )}
              </div>

              <div className="chem-equation text-base mb-2 font-medium" style={{ color: reaction.color }}>
                {reaction.equation}
              </div>

              <div className="flex items-center gap-2 text-xs text-acid-cloud/40">
                <span style={{ color: reaction.color }}>{reaction.from}</span>
                <span>→</span>
                <span style={{ color: reaction.color }}>{reaction.to}</span>
              </div>

              {isExpanded && (
                <div className="mt-4 pt-3 border-t border-white/5 animate-fade-in">
                  <p className="text-sm text-acid-cloud/70 leading-relaxed">
                    {reaction.description}
                  </p>
                </div>
              )}
            </button>
          )
        })}
      </div>

      <div className="mt-8 glass-card p-6">
        <h3 className="font-display text-sm tracking-wider text-acid-sky mb-4">反应路径总览</h3>
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-acid-orange" />
              <span className="text-sm font-medium text-acid-orange">硫酸型酸雨路径</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-acid-cloud/60 flex-wrap">
              <span className="px-2 py-1 rounded bg-acid-orange/10">S</span>
              <span>→</span>
              <span className="px-2 py-1 rounded bg-acid-orange/20">SO₂</span>
              <span>→</span>
              <span className="px-2 py-1 rounded bg-acid-orange/20">H₂SO₃</span>
              <span>→</span>
              <span className="px-2 py-1 rounded bg-acid-orange/30 font-bold">H₂SO₄</span>
            </div>
          </div>
          <div className="hidden md:block w-px h-12 bg-white/10" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-3 h-3 rounded-full bg-acid-sky" />
              <span className="text-sm font-medium text-acid-sky">硝酸型酸雨路径</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-acid-cloud/60 flex-wrap">
              <span className="px-2 py-1 rounded bg-acid-sky/10">N₂</span>
              <span>→</span>
              <span className="px-2 py-1 rounded bg-acid-sky/20">NO</span>
              <span>→</span>
              <span className="px-2 py-1 rounded bg-acid-sky/20">NO₂</span>
              <span>→</span>
              <span className="px-2 py-1 rounded bg-acid-sky/30 font-bold">HNO₃</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
