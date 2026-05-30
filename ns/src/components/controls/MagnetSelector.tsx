import { cn } from '@/lib/utils';
import { useSimulationStore } from '@/store/useSimulationStore';
import type { MagnetType } from '@/types/magnetic';

interface MagnetOption {
  type: MagnetType;
  label: string;
  description: string;
  icon: string;
}

const magnets: MagnetOption[] = [
  {
    type: 'bar',
    label: '条形磁铁',
    description: '经典的两极磁铁，磁场线从N极到S极呈对称分布',
    icon: '▬'
  },
  {
    type: 'horseshoe',
    label: '马蹄形磁铁',
    description: 'U型磁铁，两极同向，磁场集中在开口处',
    icon: '⊃'
  }
];

export default function MagnetSelector() {
  const { magnet, setMagnetType, setAnimationProgress } = useSimulationStore();

  const handleSelect = (type: MagnetType) => {
    setMagnetType(type);
    setAnimationProgress(0);
  };

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
        磁铁类型
      </h3>
      
      <div className="grid grid-cols-2 gap-2">
        {magnets.map((m) => (
          <button
            key={m.type}
            onClick={() => handleSelect(m.type)}
            className={cn(
              'p-3 rounded-xl text-left transition-all duration-300',
              'border',
              magnet.type === m.type
                ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border-cyan-500/50 shadow-lg shadow-cyan-500/10'
                : 'bg-slate-800/40 border-slate-700/30 hover:bg-slate-700/50 hover:border-slate-600/50'
            )}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className={cn(
                'text-2xl transition-transform duration-300',
                magnet.type === m.type && 'scale-110'
              )}>
                {m.icon}
              </span>
              <span className={cn(
                'text-sm font-medium',
                magnet.type === m.type ? 'text-cyan-300' : 'text-slate-300'
              )}>
                {m.label}
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {m.description}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
