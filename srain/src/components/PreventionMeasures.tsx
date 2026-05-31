import { PREVENTION_ITEMS } from '@/data/detailData'
import { Shield } from 'lucide-react'

export default function PreventionMeasures() {
  const categories = ['源头控制', '末端治理', '政策管理']
  const categoryColors: Record<string, string> = {
    '源头控制': '#4ade80',
    '末端治理': '#4a9eff',
    '政策管理': '#c8e64a',
  }

  return (
    <section className="mb-16">
      <div className="flex items-center gap-3 mb-8">
        <Shield size={24} className="text-acid-yellow" />
        <h2 className="section-title text-gradient-sky">防治措施</h2>
      </div>

      <p className="text-acid-cloud/60 text-sm mb-8 max-w-2xl leading-relaxed">
        控制酸雨需要从源头减排、末端治理和政策管理三个层面协同推进，形成完整的防治体系。
      </p>

      <div className="flex gap-4 mb-6">
        {categories.map((cat) => (
          <div key={cat} className="flex items-center gap-2">
            <div
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: categoryColors[cat] }}
            />
            <span className="text-xs text-acid-cloud/60">{cat}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PREVENTION_ITEMS.map((item, idx) => {
          const catColor = categoryColors[item.category] || '#ffffff'
          return (
            <div
              key={idx}
              className="glass-card p-5 transition-all duration-300 hover:border-white/10"
              style={{ borderTop: `2px solid ${catColor}` }}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-2xl">{item.icon}</span>
                <span
                  className="text-xs px-2 py-0.5 rounded-full font-display"
                  style={{ backgroundColor: `${catColor}15`, color: catColor }}
                >
                  {item.efficiency}
                </span>
              </div>

              <h4 className="font-body text-sm font-medium text-acid-cloud/90 mb-2">
                {item.title}
              </h4>

              <p className="text-xs text-acid-cloud/50 leading-relaxed">
                {item.description}
              </p>

              <div className="mt-3 pt-2 border-t border-white/5">
                <span
                  className="text-[10px] tracking-wider"
                  style={{ color: catColor }}
                >
                  {item.category}
                </span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-8 glass-card p-6">
        <h3 className="font-display text-sm tracking-wider text-acid-yellow mb-4">中国减排成效</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="font-display text-3xl font-bold text-acid-orange">66%</div>
            <div className="text-xs text-acid-cloud/40 mt-1">SO₂排放下降 (2006-2024)</div>
          </div>
          <div className="text-center">
            <div className="font-display text-3xl font-bold text-acid-sky">74%</div>
            <div className="text-xs text-acid-cloud/40 mt-1">酸雨面积缩减</div>
          </div>
          <div className="text-center">
            <div className="font-display text-3xl font-bold text-acid-yellow">95%+</div>
            <div className="text-xs text-acid-cloud/40 mt-1">火电脱硫装置安装率</div>
          </div>
        </div>
      </div>
    </section>
  )
}
