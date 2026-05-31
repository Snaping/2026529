import SimulationCanvas from './SimulationCanvas'
import ControlPanel from './ControlPanel'
import PrinciplePanel from './PrinciplePanel'
import EnergyIndicator from './EnergyIndicator'

export default function OWCSimulation() {
  return (
    <div className="h-screen w-screen flex flex-col bg-[#070d1a] overflow-hidden">
      <header className="flex-shrink-0 border-b border-slate-800/50 bg-slate-900/50 backdrop-blur-sm px-5 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_12px_rgba(34,211,238,0.3)]">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
                <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
                <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
                <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
              </svg>
            </div>
            <div>
              <h1 className="text-sm font-bold text-slate-100 tracking-wide">
                振荡水柱式波浪能转换器
              </h1>
              <p className="text-[10px] text-slate-500 mt-0.5">
                Oscillating Water Column (OWC) Wave Energy Converter — 原理演示与模拟
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 text-[10px] text-slate-500">
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse" />
              实时模拟
            </span>
            <span>Canvas 2D 渲染</span>
          </div>
        </div>
      </header>

      <div className="flex-1 flex min-h-0">
        <div className="flex-1 min-w-0 relative">
          <SimulationCanvas />
          <div className="absolute bottom-3 left-3 right-3 flex gap-2 pointer-events-none">
            <div className="pointer-events-auto flex-shrink-0">
              <div className="rounded-lg border border-slate-700/40 bg-slate-900/80 backdrop-blur-sm px-3 py-1.5">
                <p className="text-[9px] text-slate-400 leading-relaxed max-w-[280px]">
                  💡 <span className="text-slate-300 font-medium">OWC原理：</span>
                  海浪驱动气室内水柱振荡，使空气压缩/膨胀，气流驱动Wells涡轮旋转发电。
                  涡轮对称翼型设计使其在双向气流下保持单向旋转。
                </p>
              </div>
            </div>
          </div>
        </div>

        <aside className="w-[320px] flex-shrink-0 border-l border-slate-800/50 bg-slate-950/50 overflow-y-auto">
          <div className="p-3 space-y-3">
            <ControlPanel />
            <EnergyIndicator />
            <PrinciplePanel />
          </div>
        </aside>
      </div>
    </div>
  )
}
