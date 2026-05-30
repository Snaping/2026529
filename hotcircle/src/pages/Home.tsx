import PVDiagram from '@/components/PVDiagram';
import EfficiencyCalc from '@/components/EfficiencyCalc';
import EnergyFlow from '@/components/EnergyFlow';
import ScienceExplainer from '@/components/ScienceExplainer';
import { useCarnotStore } from '@/store/carnotStore';

export default function Home() {
  const { T_H, T_C } = useCarnotStore();

  return (
    <div className="min-h-screen bg-bg bg-grid">
      <header className="border-b border-border/50 backdrop-blur-sm bg-bg/80 sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-isothermal to-adiabatic flex items-center justify-center">
              <span className="text-white font-display font-bold text-lg">C</span>
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-white tracking-tight">
                Carnot Cycle
              </h1>
              <p className="text-xs text-slate-500 font-body">卡诺热机循环演示</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-hot-source" />
              T_H = {T_H}K
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-cold-source" />
              T_C = {T_C}K
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          <div className="space-y-6">
            <div className="rounded-2xl border border-border/50 bg-surface/60 backdrop-blur p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-5 rounded-full bg-isothermal" />
                <h2 className="font-display font-semibold text-white">P-V 图循环动画</h2>
              </div>
              <PVDiagram />
            </div>

            <div className="rounded-2xl border border-border/50 bg-surface/60 backdrop-blur p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-5 rounded-full bg-adiabatic" />
                <h2 className="font-display font-semibold text-white">科学原理讲解</h2>
              </div>
              <ScienceExplainer />
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-border/50 bg-surface/60 backdrop-blur p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-5 rounded-full bg-work-color" />
                <h2 className="font-display font-semibold text-white">效率计算器</h2>
              </div>
              <EfficiencyCalc />
            </div>

            <div className="rounded-2xl border border-border/50 bg-surface/60 backdrop-blur p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-5 rounded-full bg-hot-source" />
                <h2 className="font-display font-semibold text-white">能量流向</h2>
              </div>
              <EnergyFlow />
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/30 mt-8 py-4 text-center text-xs text-slate-600 font-body">
        卡诺热机循环交互式演示 · 基于理想气体模型 · γ = 5/3（单原子理想气体）
      </footer>
    </div>
  );
}
