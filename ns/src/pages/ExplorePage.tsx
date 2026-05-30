import { useEffect } from 'react';
import MagneticCanvas from '@/components/canvas/MagneticCanvas';
import ControlPanel from '@/components/controls/ControlPanel';
import GlassCard from '@/components/ui/GlassCard';
import { useSimulationStore } from '@/store/useSimulationStore';
import { Zap, Info, ArrowRight } from 'lucide-react';

export default function ExplorePage() {
  const { toggleCompass, toggleHeatmap, params } = useSimulationStore();

  useEffect(() => {
    if (!params.showCompass) toggleCompass();
    if (!params.showHeatmap) toggleHeatmap();
  }, []);

  const tips = [
    {
      icon: Zap,
      title: '拖动指南针',
      description: '在画布上拖动指南针，观察不同位置的磁场方向和强度变化'
    },
    {
      icon: Info,
      title: '读取场强数值',
      description: '指南针下方显示当前位置的磁场强度，单位为微特斯拉(μT)'
    },
    {
      icon: ArrowRight,
      title: '观察磁场矢量',
      description: '指南针下方的箭头表示该点的磁场方向，长度与场强成正比'
    }
  ];

  return (
    <div className="h-screen w-screen overflow-hidden relative">
      <div className="absolute inset-0 pt-20 pb-6 px-6">
        <div className="h-full flex gap-6">
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex-1 relative">
              <GlassCard className="h-full overflow-hidden" hover={false}>
                <MagneticCanvas />
              </GlassCard>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {tips.map((tip, index) => {
                const Icon = tip.icon;
                return (
                  <GlassCard key={index} className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-blue-500/20 text-cyan-400">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white mb-1">{tip.title}</h4>
                        <p className="text-xs text-slate-400 leading-relaxed">{tip.description}</p>
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>

          <div className="hidden lg:block">
            <ControlPanel />
          </div>
        </div>
      </div>

      <div className="fixed top-24 right-1/2 lg:right-[352px] translate-x-1/2 lg:translate-x-0 z-40">
        <GlassCard className="px-4 py-2" hover={false}>
          <div className="flex items-center gap-2 text-sm">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
            <span className="text-slate-300">探索模式已启用</span>
            <span className="text-slate-500">|</span>
            <span className="text-cyan-400">拖动指南针探索磁场</span>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
