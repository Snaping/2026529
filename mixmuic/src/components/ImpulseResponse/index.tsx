import { Waves } from 'lucide-react';
import { WaveformCanvas } from './WaveformCanvas';
import { useAppStore } from '@/store/useAppStore';

export const ImpulseResponse = () => {
  const {
    showDirectSound,
    showEarlyReflections,
    showLateReverb,
    toggleDirectSound,
    toggleEarlyReflections,
    toggleLateReverb,
    roomParams,
  } = useAppStore();

  return (
    <div className="glass-card p-4 animate-fade-in" style={{ animationDelay: '0.15s' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Waves className="w-5 h-5 text-neon-cyan" />
          <h2 className="text-lg font-semibold text-white font-display">
            脉冲响应 (Impulse Response)
          </h2>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={toggleDirectSound}
            className={`material-btn text-xs ${showDirectSound ? 'active' : 'bg-white/5 opacity-60'}`}
            style={{ 
              color: showDirectSound ? '#00d4ff' : '#999',
              borderColor: showDirectSound ? 'rgba(0, 212, 255, 0.5)' : 'transparent'
            }}
          >
            直达声
          </button>
          <button
            onClick={toggleEarlyReflections}
            className={`material-btn text-xs ${showEarlyReflections ? 'active' : 'bg-white/5 opacity-60'}`}
            style={{ 
              color: showEarlyReflections ? '#ff9e00' : '#999',
              borderColor: showEarlyReflections ? 'rgba(255, 158, 0, 0.5)' : 'transparent'
            }}
          >
            早期反射
          </button>
          <button
            onClick={toggleLateReverb}
            className={`material-btn text-xs ${showLateReverb ? 'active' : 'bg-white/5 opacity-60'}`}
            style={{ 
              color: showLateReverb ? '#9d4edd' : '#999',
              borderColor: showLateReverb ? 'rgba(157, 78, 221, 0.5)' : 'transparent'
            }}
          >
            后期混响
          </button>
        </div>
      </div>
      
      <WaveformCanvas height={180} />
      
      <div className="mt-3 grid grid-cols-3 gap-3 text-xs">
        <div className="bg-white/5 rounded-lg p-2">
          <div className="text-gray-400 font-mono">衰减时间</div>
          <div className="text-white font-semibold font-mono text-sm">{roomParams.decayTime.toFixed(1)}s</div>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <div className="text-gray-400 font-mono">预延迟</div>
          <div className="text-white font-semibold font-mono text-sm">{roomParams.preDelay.toFixed(0)}ms</div>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <div className="text-gray-400 font-mono">扩散度</div>
          <div className="text-white font-semibold font-mono text-sm">{roomParams.diffusion.toFixed(0)}%</div>
        </div>
      </div>
    </div>
  );
};

export default ImpulseResponse;
