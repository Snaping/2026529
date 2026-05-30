import { Clock, Thermometer, MapPin } from 'lucide-react';
import { useSceneStore } from '../../store/sceneStore';
import { HUNT_PHASE_NAMES } from '../../types/scene';

export function TopBar() {
  const huntPhase = useSceneStore((state) => state.huntPhase);
  const ambientTemperature = useSceneStore((state) => state.ambientTemperature);
  const timeOfDay = useSceneStore((state) => state.timeOfDay);
  const huntSuccess = useSceneStore((state) => state.huntSuccess);
  const isPlaying = useSceneStore((state) => state.isPlaying);

  const formatTime = (time: number): string => {
    const totalMinutes = time * 24 * 60;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = Math.floor(totalMinutes % 60);
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
  };

  const getPhaseColor = (phase: string, success: boolean | null): string => {
    if (success !== null) {
      return success ? 'text-green-400' : 'text-red-400';
    }
    switch (phase) {
      case 'setup': return 'text-blue-400';
      case 'stalking': return 'text-yellow-400';
      case 'chase': return 'text-orange-400';
      case 'confrontation': return 'text-red-400';
      case 'conclusion': return 'text-purple-400';
      default: return 'text-white';
    }
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-bold text-amber-200 tracking-wider" style={{ fontFamily: "'Cinzel', serif" }}>
            剑齿虎捕猎场景
          </h1>
          <div className="h-8 w-px bg-amber-900/50" />
          <div className="flex items-center gap-2 text-amber-100/80 text-sm">
            <MapPin size={16} />
            <span>更新世北美草原</span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-amber-100/80 text-sm">
            <Clock size={16} />
            <span>{formatTime(timeOfDay)}</span>
          </div>
          
          <div className="flex items-center gap-2 text-amber-100/80 text-sm">
            <Thermometer size={16} />
            <span>{ambientTemperature.toFixed(1)}°C</span>
          </div>

          <div className={`px-4 py-2 rounded-lg bg-black/40 backdrop-blur-sm border border-amber-900/50`}>
            <div className="text-xs text-amber-200/60 mb-1">当前阶段</div>
            <div className={`font-bold ${getPhaseColor(huntPhase, huntSuccess)}`}>
              {huntSuccess !== null 
                ? (huntSuccess ? '捕猎成功' : '捕猎失败')
                : HUNT_PHASE_NAMES[huntPhase]}
            </div>
          </div>

          <div className={`px-3 py-1 rounded-full text-xs font-medium ${
            isPlaying 
              ? 'bg-green-900/50 text-green-400 border border-green-700/50' 
              : 'bg-gray-900/50 text-gray-400 border border-gray-700/50'
          }`}>
            {isPlaying ? '● 播放中' : '○ 已暂停'}
          </div>
        </div>
      </div>
    </div>
  );
}
