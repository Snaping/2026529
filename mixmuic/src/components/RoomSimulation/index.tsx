import { Home, Play, Pause, RotateCcw } from 'lucide-react';
import { RoomCanvas } from './RoomCanvas';
import { useAppStore } from '@/store/useAppStore';

export const RoomSimulation = () => {
  const { isPlaying, togglePlay, setAnimationTime, roomParams } = useAppStore();

  const handleReset = () => {
    setAnimationTime(0);
  };

  return (
    <div className="glass-card p-4 animate-fade-in" style={{ animationDelay: '0.25s' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Home className="w-5 h-5 text-neon-amber" />
          <h2 className="text-lg font-semibold text-white font-display">
            房间声学模拟 (Room Acoustics)
          </h2>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={togglePlay}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-300 ${
              isPlaying 
                ? 'bg-neon-purple/20 text-neon-purple border border-neon-purple/50' 
                : 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/50 hover:bg-neon-cyan/30'
            }`}
            style={{
              boxShadow: isPlaying 
                ? '0 0 15px rgba(157, 78, 221, 0.4)' 
                : '0 0 15px rgba(0, 212, 255, 0.4)'
            }}
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4" />
                暂停
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                播放
              </>
            )}
          </button>
          
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium bg-white/10 text-white/70 border border-white/20 hover:bg-white/20 transition-all duration-300"
          >
            <RotateCcw className="w-4 h-4" />
            重置
          </button>
        </div>
      </div>
      
      <RoomCanvas height={260} />
      
      <div className="mt-3 grid grid-cols-2 gap-3 text-xs">
        <div className="bg-white/5 rounded-lg p-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-neon-cyan shadow-neon-cyan"></div>
            <span className="text-gray-400 font-mono">声源 (Source)</span>
          </div>
        </div>
        <div className="bg-white/5 rounded-lg p-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-neon-purple shadow-neon-purple"></div>
            <span className="text-gray-400 font-mono">听者 (Listener)</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoomSimulation;
