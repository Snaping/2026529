import SimulationCanvas from '@/components/SimulationCanvas'
import SimController from '@/components/SimController'
import ChemicalEquation from '@/components/ChemicalEquation'
import SceneSelector from '@/components/SceneSelector'
import KnowledgeCard from '@/components/KnowledgeCard'
import { Link } from 'react-router-dom'
import { Atom, ChevronRight } from 'lucide-react'

export default function Home() {
  return (
    <div className="relative w-full h-screen overflow-hidden bg-acid-deeper font-body">
      <SimulationCanvas />

      <header className="fixed top-0 left-0 right-0 z-30 p-4">
        <div className="flex items-center justify-between">
          <div className="glass-panel px-5 py-3 flex items-center gap-3">
            <Atom size={22} className="text-acid-yellow" />
            <div>
              <h1 className="font-display text-sm md:text-base font-bold tracking-wider text-acid-cloud">
                ACID RAIN
              </h1>
              <p className="text-[10px] text-acid-cloud/40 tracking-widest">
                酸雨形成模拟动画
              </p>
            </div>
          </div>

          <Link
            to="/detail"
            className="btn-acid flex items-center gap-2 text-sm"
          >
            <span>深入分析</span>
            <ChevronRight size={16} />
          </Link>
        </div>
      </header>

      <ChemicalEquation />
      <SceneSelector />
      <KnowledgeCard />
      <SimController />
    </div>
  )
}
