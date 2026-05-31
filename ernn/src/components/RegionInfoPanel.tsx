import { MapPin, Sun, CloudRain, Thermometer, X, ChevronRight } from 'lucide-react';
import { useSimulationStore } from '@/store/useSimulationStore';
import { REGIONS } from '@/types/elnino';
import { cn } from '@/lib/utils';

export default function RegionInfoPanel() {
  const { mode, selectedRegion, setSelectedRegion } = useSimulationStore();

  const selectedRegionData = REGIONS.find((r) => r.id === selectedRegion);

  const getModeLabel = () => {
    switch (mode) {
      case 'elnino':
        return '厄尔尼诺';
      case 'lanina':
        return '拉尼娜';
      default:
        return '正常';
    }
  };

  const getModeColor = () => {
    switch (mode) {
      case 'elnino':
        return 'text-orange-400';
      case 'lanina':
        return 'text-blue-400';
      default:
        return 'text-emerald-400';
    }
  };

  const getClimateForMode = (region: typeof REGIONS[0]) => {
    if (mode === 'normal') {
      return region.normalClimate;
    }
    return region.elninoClimate;
  };

  return (
    <div className="bg-slate-800/90 backdrop-blur-sm rounded-2xl p-6 shadow-xl border border-slate-700/50">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <MapPin size={20} className="text-cyan-400" />
        区域气候影响
      </h3>
      <p className="text-sm text-slate-400 mb-4">
        点击下方区域查看不同地区在 <span className={cn('font-semibold', getModeColor())}>{getModeLabel()}</span> 下的气候特点
      </p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4">
        {REGIONS.map((region) => (
          <button
            key={region.id}
            onClick={() => setSelectedRegion(selectedRegion === region.id ? null : region.id)}
            className={cn(
              'p-3 rounded-lg text-sm font-medium transition-all duration-200 text-left',
              selectedRegion === region.id
                ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-300'
                : 'bg-slate-700/50 border border-slate-600/50 text-slate-300 hover:bg-slate-700 hover:border-slate-500',
            )}
          >
            <div className="flex items-center justify-between">
              <span>{region.name}</span>
              <ChevronRight size={14} className={selectedRegion === region.id ? 'rotate-90 transition-transform' : ''} />
            </div>
          </button>
        ))}
      </div>

      {selectedRegionData ? (
        <div className="bg-slate-900/70 rounded-xl p-5 animate-fadeIn">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h4 className="text-xl font-bold text-white flex items-center gap-2">
                <MapPin size={18} className="text-cyan-400" />
                {selectedRegionData.name}
              </h4>
              <p className="text-sm text-slate-400 mt-1">{selectedRegionData.description}</p>
            </div>
            <button
              onClick={() => setSelectedRegion(null)}
              className="p-1 rounded-lg hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Sun className="text-emerald-400" size={18} />
                <h5 className="font-semibold text-emerald-400">正常气候</h5>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{selectedRegionData.normalClimate}</p>
            </div>

            <div
              className={cn(
                'rounded-xl p-4 border',
                mode === 'elnino'
                  ? 'bg-orange-500/10 border-orange-500/30'
                  : mode === 'lanina'
                    ? 'bg-blue-500/10 border-blue-500/30'
                    : 'bg-cyan-500/10 border-cyan-500/30',
              )}
            >
              <div className="flex items-center gap-2 mb-3">
                {mode === 'elnino' ? (
                  <Thermometer className="text-orange-400" size={18} />
                ) : mode === 'lanina' ? (
                  <CloudRain className="text-blue-400" size={18} />
                ) : (
                  <Sun className="text-cyan-400" size={18} />
                )}
                <h5 className={cn('font-semibold', getModeColor())}>{getModeLabel()}气候</h5>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed">{getClimateForMode(selectedRegionData)}</p>
            </div>
          </div>

          <div className="mt-4 p-3 bg-slate-800/50 rounded-lg">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>当前模式: {getModeLabel()}</span>
              <span className="mx-2">•</span>
              <span>位置: {selectedRegionData.position.x}%, {selectedRegionData.position.y}%</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900/50 rounded-xl p-8 text-center">
          <MapPin size={40} className="mx-auto text-slate-600 mb-3" />
          <p className="text-slate-400">选择一个区域查看详细气候影响信息</p>
          <p className="text-sm text-slate-500 mt-2">
            厄尔尼诺现象会对全球气候产生深远影响，不同地区会出现不同的异常天气
          </p>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="text-center p-3 bg-slate-700/30 rounded-lg">
          <div className="text-2xl font-bold text-orange-400">↑2-5°C</div>
          <div className="text-xs text-slate-400 mt-1">东太平洋升温</div>
        </div>
        <div className="text-center p-3 bg-slate-700/30 rounded-lg">
          <div className="text-2xl font-bold text-blue-400">↓1-3°C</div>
          <div className="text-xs text-slate-400 mt-1">西太平洋降温</div>
        </div>
        <div className="text-center p-3 bg-slate-700/30 rounded-lg">
          <div className="text-2xl font-bold text-cyan-400">6-18月</div>
          <div className="text-xs text-slate-400 mt-1">事件持续时间</div>
        </div>
        <div className="text-center p-3 bg-slate-700/30 rounded-lg">
          <div className="text-2xl font-bold text-emerald-400">2-7年</div>
          <div className="text-xs text-slate-400 mt-1">平均重现周期</div>
        </div>
      </div>
    </div>
  );
}
