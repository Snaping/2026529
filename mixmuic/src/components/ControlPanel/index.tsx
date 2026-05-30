import { Settings } from 'lucide-react';
import { Slider } from './Slider';
import { MaterialSelector } from './MaterialSelector';
import { useAppStore } from '@/store/useAppStore';

export const ControlPanel = () => {
  const {
    roomParams,
    setRoomSize,
    setWallMaterial,
    setDecayTime,
    setWetDryMix,
    setPreDelay,
    setDiffusion,
  } = useAppStore();

  return (
    <div className="glass-card p-4 h-full animate-fade-in" style={{ animationDelay: '0.1s' }}>
      <div className="flex items-center gap-2 mb-6">
        <Settings className="w-5 h-5 text-neon-cyan" />
        <h2 className="text-lg font-semibold text-white font-display">
          参数控制
        </h2>
      </div>
      
      <div className="space-y-6 overflow-y-auto scrollbar-thin pr-2" style={{ maxHeight: 'calc(100vh - 200px)' }}>
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-neon-cyan uppercase tracking-wider">
            房间参数
          </h3>
          
          <Slider
            label="房间大小"
            value={roomParams.roomSize}
            min={1}
            max={10}
            step={0.5}
            onChange={setRoomSize}
            color="cyan"
          />
          
          <MaterialSelector
            value={roomParams.wallMaterial}
            onChange={setWallMaterial}
          />
        </div>
        
        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-neon-purple uppercase tracking-wider">
            混响参数
          </h3>
          
          <Slider
            label="衰减时间 (RT60)"
            value={roomParams.decayTime}
            min={0.1}
            max={5.0}
            step={0.1}
            unit="s"
            onChange={setDecayTime}
            color="purple"
          />
          
          <Slider
            label="预延迟"
            value={roomParams.preDelay}
            min={0}
            max={100}
            step={1}
            unit="ms"
            onChange={setPreDelay}
            color="purple"
          />
          
          <Slider
            label="扩散度"
            value={roomParams.diffusion}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={setDiffusion}
            color="purple"
          />
        </div>
        
        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-neon-amber uppercase tracking-wider">
            混音参数
          </h3>
          
          <Slider
            label="干湿比"
            value={roomParams.wetDryMix}
            min={0}
            max={100}
            step={1}
            unit="%"
            onChange={setWetDryMix}
            color="amber"
          />
          
          <div className="p-3 rounded-xl bg-white/5 border border-white/10">
            <div className="flex justify-between text-xs mb-2">
              <span className="text-neon-cyan">干信号 (Dry)</span>
              <span className="text-neon-purple">湿信号 (Wet)</span>
            </div>
            <div className="relative h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="absolute left-0 top-0 h-full bg-gradient-to-r from-neon-cyan to-neon-cyan/50"
                style={{ width: `${100 - roomParams.wetDryMix}%` }}
              />
              <div
                className="absolute right-0 top-0 h-full bg-gradient-to-l from-neon-purple to-neon-purple/50"
                style={{ width: `${roomParams.wetDryMix}%` }}
              />
              <div
                className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-lg"
                style={{ left: `calc(${100 - roomParams.wetDryMix}% - 6px)` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
              <span>{(100 - roomParams.wetDryMix).toFixed(0)}%</span>
              <span>{roomParams.wetDryMix.toFixed(0)}%</span>
            </div>
          </div>
        </div>
        
        <div className="w-full h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        
        <div className="p-4 rounded-xl bg-gradient-to-br from-neon-cyan/10 to-neon-purple/10 border border-white/10">
          <h4 className="text-sm font-semibold text-white mb-2">声学原理提示</h4>
          <p className="text-xs text-gray-400 leading-relaxed">
            房间越大、材质反射越强，混响时间越长。混凝土产生明亮的长混响，
            吸音棉则产生干短的混响。调节参数观察脉冲响应和频谱的变化！
          </p>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;
