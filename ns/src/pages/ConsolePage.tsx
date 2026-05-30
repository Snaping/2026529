import MagneticCanvas from '@/components/canvas/MagneticCanvas';
import ControlPanel from '@/components/controls/ControlPanel';
import GlassCard from '@/components/ui/GlassCard';
import { useSimulationStore } from '@/store/useSimulationStore';

export default function ConsolePage() {
  const { magnet, params } = useSimulationStore();

  return (
    <div className="h-screen w-screen overflow-hidden relative">
      <div className="absolute inset-0 pt-20 pb-6 px-6">
        <div className="h-full flex gap-6">
          <div className="flex-1 relative">
            <GlassCard className="h-full overflow-hidden" hover={false}>
              <MagneticCanvas />
            </GlassCard>
          </div>

          <div className="hidden lg:block">
            <ControlPanel />
          </div>
        </div>
      </div>

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 lg:hidden">
        <div className="bg-slate-900/80 backdrop-blur-md rounded-full px-6 py-2 border border-slate-700/50">
          <div className="flex items-center gap-6 text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>磁铁: {magnet.type === 'bar' ? '条形' : '马蹄形'}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              <span>
                {params.showFieldLines && '磁场线 '}
                {params.showParticles && '磁屑 '}
                {params.showHeatmap && '热力图'}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="fixed left-6 top-1/2 -translate-y-1/2 z-40 hidden xl:flex flex-col gap-2">
        <GlassCard className="p-3 w-48" hover={false}>
          <h4 className="text-xs font-semibold text-slate-300 mb-2">物理公式</h4>
          <div className="space-y-2 text-[10px] text-slate-400 font-mono">
            <div className="bg-slate-800/50 rounded p-2">
              <div className="text-cyan-400">毕奥-萨伐尔定律</div>
              <div>dB = (μ₀/4π) × Idl×r̂/r²</div>
            </div>
            <div className="bg-slate-800/50 rounded p-2">
              <div className="text-orange-400">磁偶极子场</div>
              <div>B ∝ 3(m·r̂)r̂ - m / r³</div>
            </div>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
