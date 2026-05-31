import { GEO_FACTORS } from '@/data/detailData'
import { Gauge } from 'lucide-react'

export default function GeoFactor() {
  return (
    <section className="mb-16">
      <div className="flex items-center gap-3 mb-8">
        <Gauge size={24} className="text-acid-sky" />
        <h2 className="section-title text-gradient-sky">地理影响因子</h2>
      </div>

      <p className="text-acid-cloud/60 text-sm mb-8 max-w-2xl leading-relaxed">
        酸雨的形成和影响受多种地理环境因素制约，不同因素对酸雨形成的贡献程度不同。
        下方展示各因子的影响权重及详细分析。
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {GEO_FACTORS.map((factor, idx) => (
          <div
            key={idx}
            className="glass-card p-5 transition-all duration-300 hover:border-acid-sky/20"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <span className="text-xl">{factor.icon}</span>
                <span className="font-body text-sm font-medium text-acid-cloud/80">
                  {factor.factor}
                </span>
              </div>
              <span className="font-display text-lg font-bold text-acid-sky">
                {factor.impact}%
              </span>
            </div>

            <div className="w-full h-2 rounded-full bg-white/5 mb-3 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-1000"
                style={{
                  width: `${factor.impact}%`,
                  background: `linear-gradient(90deg, #4a9eff ${factor.impact}%, transparent)`,
                }}
              />
            </div>

            <p className="text-xs text-acid-cloud/50 leading-relaxed">
              {factor.description}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-8 glass-card p-6">
        <h3 className="font-display text-sm tracking-wider text-acid-yellow mb-4">关键认知</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div>
            <div className="text-acid-cloud/40 text-xs mb-1">最重要因子</div>
            <div className="text-acid-sky font-medium">湿度 (92%)</div>
            <div className="text-xs text-acid-cloud/40 mt-1">水是酸雨形成的必要条件</div>
          </div>
          <div>
            <div className="text-acid-cloud/40 text-xs mb-1">协同效应</div>
            <div className="text-acid-orange font-medium">高温+高湿</div>
            <div className="text-xs text-acid-cloud/40 mt-1">中国南方酸雨区的典型条件</div>
          </div>
          <div>
            <div className="text-acid-cloud/40 text-xs mb-1">地理差异</div>
            <div className="text-acid-yellow font-medium">南北缓冲差异</div>
            <div className="text-xs text-acid-cloud/40 mt-1">北方碱性土壤，南方酸性红壤</div>
          </div>
        </div>
      </div>
    </section>
  )
}
