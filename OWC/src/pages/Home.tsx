import CanvasArea from '@/components/CanvasArea'
import SidePanel from '@/components/SidePanel'

export default function SimulationPage() {
  return (
    <div className="min-h-screen bg-[#060D18] text-white flex flex-col">
      <header className="flex-shrink-0 px-6 py-3 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#1E90FF] to-[#00E5A0] flex items-center justify-center">
            <span className="text-sm font-bold text-white">OWC</span>
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-wide">
              振荡水柱式波浪能转换器
            </h1>
            <p className="text-[10px] text-white/40">
              Oscillating Water Column Wave Energy Converter — 交互式原理演示
            </p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col lg:flex-row gap-3 p-3 overflow-hidden">
        <div className="flex-1 min-w-0">
          <CanvasArea />
        </div>
        <SidePanel />
      </main>
    </div>
  )
}
