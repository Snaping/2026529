import { Eye, Navigation, Droplets, Thermometer } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { cn } from '@/lib/utils';

type DisplayToggleKey = 'showCurrents' | 'showParticles' | 'showTemperatureLabels';

interface ToggleOption {
  id: DisplayToggleKey;
  label: string;
  description: string;
  icon: React.ReactNode;
  activeColor: string;
}

export default function DisplayOptions() {
  const { showCurrents, showParticles, showTemperatureLabels, toggleCurrents, toggleParticles, toggleTemperatureLabels } =
    useSimulationStore();

  const options: ToggleOption[] = [
    {
      id: 'showCurrents',
      label: '洋流箭头',
      description: '显示海洋流动方向和强度',
      icon: <Navigation size={18} />,
      activeColor: 'bg-cyan-500',
    },
    {
      id: 'showParticles',
      label: '粒子动画',
      description: '显示海流运动的粒子效果',
      icon: <Droplets size={18} />,
      activeColor: 'bg-blue-500',
    },
    {
      id: 'showTemperatureLabels',
      label: '温度标签',
      description: '显示关键区域的温度数值',
      icon: <Thermometer size={18} />,
      activeColor: 'bg-orange-500',
    },
  ];

  const getValue = (id: DisplayToggleKey) => {
    switch (id) {
      case 'showCurrents':
        return showCurrents;
      case 'showParticles':
        return showParticles;
      case 'showTemperatureLabels':
        return showTemperatureLabels;
    }
  };

  const getToggle = (id: DisplayToggleKey) => {
    switch (id) {
      case 'showCurrents':
        return toggleCurrents;
      case 'showParticles':
        return toggleParticles;
      case 'showTemperatureLabels':
        return toggleTemperatureLabels;
    }
  };

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-slate-700/50">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Eye size={20} className="text-cyan-400" />
        显示选项
      </h3>

      <div className="space-y-3">
        {options.map((option) => {
          const isActive = getValue(option.id);
          const toggle = getToggle(option.id);

          return (
            <button
              key={option.id}
              onClick={toggle}
              className={cn(
                'w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-300',
                'hover:bg-slate-700/50',
                isActive ? 'bg-slate-700/50' : 'bg-slate-800/50',
              )}
            >
              <div
                className={cn(
                  'p-2 rounded-lg transition-colors duration-300',
                  isActive ? `${option.activeColor} text-white` : 'bg-slate-600 text-slate-400',
                )}
              >
                {option.icon}
              </div>

              <div className="flex-1 text-left">
                <div className="font-medium text-white">{option.label}</div>
                <div className="text-sm text-slate-400">{option.description}</div>
              </div>

              <div
                className={cn(
                  'relative w-12 h-6 rounded-full transition-colors duration-300',
                  isActive ? option.activeColor : 'bg-slate-600',
                )}
              >
                <div
                  className={cn(
                    'absolute top-1 w-4 h-4 rounded-full bg-white transition-all duration-300 shadow-md',
                    isActive ? 'left-7' : 'left-1',
                  )}
                />
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-6 p-4 bg-slate-900/50 rounded-xl">
        <h4 className="text-sm font-semibold text-white mb-2">图例说明</h4>
        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgb(0, 100, 255)' }} />
            <span className="text-slate-300">海温异常偏低（-5°C ~ -2°C）</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgb(100, 180, 255)' }} />
            <span className="text-slate-300">海温略偏低（-2°C ~ 0°C）</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgb(180, 220, 200)' }} />
            <span className="text-slate-300">正常海温（±2°C）</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgb(255, 180, 100)' }} />
            <span className="text-slate-300">海温略偏高（0°C ~ +2°C）</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded" style={{ backgroundColor: 'rgb(255, 80, 0)' }} />
            <span className="text-slate-300">海温异常偏高（+2°C ~ +5°C）</span>
          </div>
        </div>
      </div>
    </div>
  );
}
