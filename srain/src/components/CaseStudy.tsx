import { CASE_STUDIES } from '@/data/detailData'
import { Globe2 } from 'lucide-react'
import { useState } from 'react'

export default function CaseStudy() {
  const [activeIdx, setActiveIdx] = useState(0)
  const activeCase = CASE_STUDIES[activeIdx]

  return (
    <section className="mb-16">
      <div className="flex items-center gap-3 mb-8">
        <Globe2 size={24} className="text-acid-orange" />
        <h2 className="section-title text-gradient-acid">区域案例研究</h2>
      </div>

      <p className="text-acid-cloud/60 text-sm mb-8 max-w-2xl leading-relaxed">
        酸雨是全球性环境问题，不同区域因排放源、气候和地理条件差异，表现出不同特征。
        点击下方区域标签了解详细案例。
      </p>

      <div className="flex gap-3 mb-6">
        {CASE_STUDIES.map((cs, idx) => (
          <button
            key={idx}
            onClick={() => setActiveIdx(idx)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
              activeIdx === idx
                ? 'bg-white/10 border border-white/20 text-acid-cloud'
                : 'text-acid-cloud/40 hover:text-acid-cloud/60 hover:bg-white/5'
            }`}
            style={activeIdx === idx ? { borderColor: `${cs.color}40`, boxShadow: `0 0 20px ${cs.color}15` } : {}}
          >
            <span className="mr-1">{cs.flag}</span>
            {cs.region.split('区')[0]}区
          </button>
        ))}
      </div>

      <div className="glass-card p-8" style={{ borderLeft: `3px solid ${activeCase.color}` }}>
        <div className="flex items-start gap-4 mb-6">
          <span className="text-4xl">{activeCase.flag}</span>
          <div>
            <h3 className="font-display text-xl font-bold tracking-wide" style={{ color: activeCase.color }}>
              {activeCase.region}
            </h3>
            <p className="text-sm text-acid-cloud/60 mt-2 leading-relaxed max-w-xl">
              {activeCase.description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <div className="p-4 rounded-xl bg-white/5">
            <div className="text-xs text-acid-cloud/40 mb-1">pH范围</div>
            <div className="font-display text-lg font-bold" style={{ color: activeCase.color }}>
              {activeCase.phRange}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <div className="text-xs text-acid-cloud/40 mb-1">主要污染物</div>
            <div className="text-sm text-acid-cloud/70 font-medium">
              {activeCase.mainPollutant}
            </div>
          </div>
          <div className="p-4 rounded-xl bg-white/5">
            <div className="text-xs text-acid-cloud/40 mb-1">演变历程</div>
            <div className="text-xs text-acid-cloud/60 leading-relaxed">
              {activeCase.timeline}
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-xs text-acid-cloud/40 mb-3 tracking-wider">防治措施</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {activeCase.measures.map((measure, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 p-3 rounded-lg bg-white/5"
              >
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-display font-bold"
                  style={{ backgroundColor: `${activeCase.color}20`, color: activeCase.color }}
                >
                  {idx + 1}
                </div>
                <span className="text-sm text-acid-cloud/70">{measure}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
