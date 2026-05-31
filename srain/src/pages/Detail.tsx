import { Link } from 'react-router-dom'
import { ArrowLeft, Atom } from 'lucide-react'
import ChemMechanism from '@/components/ChemMechanism'
import GeoFactor from '@/components/GeoFactor'
import EnvDataChart from '@/components/EnvDataChart'
import CaseStudy from '@/components/CaseStudy'
import PreventionMeasures from '@/components/PreventionMeasures'

export default function Detail() {
  return (
    <div className="min-h-screen bg-acid-deeper font-body">
      <header className="sticky top-0 z-50 bg-acid-deeper/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2 text-acid-cloud/60 hover:text-acid-cloud transition-colors"
          >
            <ArrowLeft size={18} />
            <span className="text-sm">返回模拟</span>
          </Link>
          <div className="flex items-center gap-2">
            <Atom size={18} className="text-acid-yellow" />
            <span className="font-display text-xs tracking-widest text-acid-cloud/60">
              深入分析
            </span>
          </div>
          <div className="w-20" />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-16 text-center">
          <h1 className="font-display text-4xl md:text-5xl font-bold tracking-wider mb-4">
            <span className="text-gradient-acid">酸雨形成</span>
            <span className="text-acid-cloud/30 mx-3">|</span>
            <span className="text-gradient-sky">深入分析</span>
          </h1>
          <p className="text-acid-cloud/50 text-sm max-w-xl mx-auto leading-relaxed">
            从化学机制、地理影响因子、环境数据到区域案例，全面解析酸雨的形成与防治
          </p>
        </div>

        <ChemMechanism />
        <GeoFactor />
        <EnvDataChart />
        <CaseStudy />
        <PreventionMeasures />

        <footer className="py-12 border-t border-white/5 text-center">
          <p className="text-xs text-acid-cloud/30">
            数据来源：中国生态环境部、世界气象组织(WMO)、欧洲环境署(EEA)
          </p>
          <p className="text-xs text-acid-cloud/20 mt-2">
            酸雨形成模拟 - 交互式科普教育
          </p>
        </footer>
      </main>
    </div>
  )
}
