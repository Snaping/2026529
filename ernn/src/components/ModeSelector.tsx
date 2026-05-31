import { Sun, CloudRain, ThermometerSun, Waves, Droplets, Wind } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import type { SimulationMode } from '@/types/elnino';
import { cn } from '@/lib/utils';

interface ModeInfo {
  id: SimulationMode;
  name: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bgGradient: string;
}

const modes: ModeInfo[] = [
  {
    id: 'normal',
    name: '正常状态',
    description: '信风强劲，西太平洋暖池，东太平洋冷舌，东西温差明显',
    icon: <Sun size={28} />,
    color: 'text-emerald-400',
    bgGradient: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/50',
  },
  {
    id: 'elnino',
    name: '厄尔尼诺',
    description: '信风减弱或逆转，暖水东移，东太平洋海温异常升高',
    icon: <ThermometerSun size={28} />,
    color: 'text-orange-400',
    bgGradient: 'from-orange-500/20 to-red-500/20 border-orange-500/50',
  },
  {
    id: 'lanina',
    name: '拉尼娜',
    description: '信风异常强劲，东太平洋海温异常降低，冷舌加强',
    icon: <CloudRain size={28} />,
    color: 'text-blue-400',
    bgGradient: 'from-blue-500/20 to-cyan-500/20 border-blue-500/50',
  },
];

export default function ModeSelector() {
  const { mode, setMode } = useSimulationStore();

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-slate-700/50">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Waves size={20} className="text-cyan-400" />
        气候模式选择
      </h3>
      <p className="text-sm text-slate-400 mb-4">
        选择不同的气候模式，观察太平洋海温分布和洋流的变化
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={cn(
              'relative p-5 rounded-xl border-2 transition-all duration-300 text-left group',
              'hover:scale-[1.02] hover:shadow-lg',
              mode === m.id
                ? cn('bg-gradient-to-br', m.bgGradient, 'shadow-lg scale-[1.02]')
                : 'bg-slate-700/50 border-slate-600 hover:border-slate-500',
            )}
          >
            {mode === m.id && (
              <div className="absolute top-3 right-3 w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
            )}

            <div className={cn('mb-3', m.color)}>{m.icon}</div>

            <h4 className={cn('font-bold text-lg mb-2', mode === m.id ? m.color : 'text-white')}>{m.name}</h4>

            <p className="text-sm text-slate-300 leading-relaxed">{m.description}</p>

            {mode === m.id && (
              <div className="mt-3 pt-3 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs text-slate-300">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  当前模式
                </div>
              </div>
            )}
          </button>
        ))}
      </div>

      <div className="mt-6 p-4 bg-slate-900/50 rounded-xl">
        <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
          <Wind size={16} className="text-cyan-400" />
          模式对比
        </h4>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="text-emerald-400 font-medium mb-1">正常状态</div>
            <ul className="text-slate-400 space-y-1">
              <li>• 信风强劲向西</li>
              <li>• 西部暖池 29-30°C</li>
              <li>• 东部冷舌 22-24°C</li>
              <li>• 东西温差 5-8°C</li>
            </ul>
          </div>
          <div>
            <div className="text-orange-400 font-medium mb-1">厄尔尼诺</div>
            <ul className="text-slate-400 space-y-1">
              <li>• 信风减弱或逆转</li>
              <li>• 暖水向东移动</li>
              <li>• 东部升温 2-5°C</li>
              <li>• 冷舌消失</li>
            </ul>
          </div>
          <div>
            <div className="text-blue-400 font-medium mb-1">拉尼娜</div>
            <ul className="text-slate-400 space-y-1">
              <li>• 信风异常强劲</li>
              <li>• 暖水集中在西部</li>
              <li>• 东部降温 2-4°C</li>
              <li>• 冷舌加强</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
