import { Play, Pause, RotateCcw, Settings, Eye, EyeOff, Waves, Sparkles, Thermometer, Compass } from 'lucide-react';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import ParameterSlider from './ParameterSlider';
import MagnetSelector from './MagnetSelector';
import { useSimulationStore } from '@/store/useSimulationStore';
import { cn } from '@/lib/utils';

interface ToggleButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function ToggleButton({ active, onClick, icon, label }: ToggleButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all duration-300 min-w-[70px]',
        active
          ? 'bg-gradient-to-br from-cyan-500/20 to-blue-500/20 border border-cyan-500/40 text-cyan-300'
          : 'bg-slate-800/40 border border-slate-700/30 text-slate-400 hover:bg-slate-700/50'
      )}
    >
      {icon}
      <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

export default function ControlPanel() {
  const {
    magnet,
    params,
    isPlaying,
    togglePlay,
    resetSimulation,
    setMagnetStrength,
    setFieldLineDensity,
    setParticleCount,
    setAnimationSpeed,
    toggleFieldLines,
    toggleParticles,
    toggleHeatmap,
    toggleCompass,
    setLineOpacity,
    setParticleOpacity,
    setHeatmapOpacity
  } = useSimulationStore();

  return (
    <GlassCard className="w-80 p-5 space-y-5 overflow-y-auto max-h-[calc(100vh-120px)]">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white flex items-center gap-2" style={{ fontFamily: 'Orbitron, sans-serif' }}>
          <Settings className="w-5 h-5 text-cyan-400" />
          控制面板
        </h2>
        
        <div className="flex gap-2">
          <GlowButton
            variant={isPlaying ? 'secondary' : 'primary'}
            size="sm"
            onClick={togglePlay}
            className="px-3"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
          </GlowButton>
          <GlowButton
            variant="ghost"
            size="sm"
            onClick={resetSimulation}
            className="px-3"
          >
            <RotateCcw className="w-4 h-4" />
          </GlowButton>
        </div>
      </div>

      <MagnetSelector />

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
          显示选项
        </h3>
        
        <div className="grid grid-cols-4 gap-2">
          <ToggleButton
            active={params.showFieldLines}
            onClick={toggleFieldLines}
            icon={<Waves className="w-5 h-5" />}
            label="磁场线"
          />
          <ToggleButton
            active={params.showParticles}
            onClick={toggleParticles}
            icon={<Sparkles className="w-5 h-5" />}
            label="磁屑"
          />
          <ToggleButton
            active={params.showHeatmap}
            onClick={toggleHeatmap}
            icon={<Thermometer className="w-5 h-5" />}
            label="热力图"
          />
          <ToggleButton
            active={params.showCompass}
            onClick={toggleCompass}
            icon={<Compass className="w-5 h-5" />}
            label="指针"
          />
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-orange-400"></span>
          物理参数
        </h3>
        
        <ParameterSlider
          label="磁场强度"
          value={magnet.strength / 1e10}
          min={1}
          max={50}
          step={1}
          unit="×10¹⁰"
          onChange={(v) => setMagnetStrength(v * 1e10)}
        />
        
        <ParameterSlider
          label="磁场线密度"
          value={params.fieldLineDensity}
          min={4}
          max={24}
          step={1}
          onChange={setFieldLineDensity}
        />
        
        <ParameterSlider
          label="磁屑数量"
          value={params.particleCount}
          min={50}
          max={500}
          step={10}
          unit=" 个"
          onChange={setParticleCount}
        />
        
        <ParameterSlider
          label="动画速度"
          value={params.animationSpeed}
          min={0.1}
          max={3}
          step={0.1}
          unit="x"
          onChange={setAnimationSpeed}
        />
      </div>

      <div className="space-y-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-pink-400"></span>
          透明度调节
        </h3>
        
        {params.showFieldLines && (
          <ParameterSlider
            label="磁场线透明度"
            value={params.lineOpacity}
            min={0.1}
            max={1}
            step={0.05}
            onChange={setLineOpacity}
          />
        )}
        
        {params.showParticles && (
          <ParameterSlider
            label="磁屑透明度"
            value={params.particleOpacity}
            min={0.1}
            max={1}
            step={0.05}
            onChange={setParticleOpacity}
          />
        )}
        
        {params.showHeatmap && (
          <ParameterSlider
            label="热力图透明度"
            value={params.heatmapOpacity}
            min={0.1}
            max={1}
            step={0.05}
            onChange={setHeatmapOpacity}
          />
        )}
      </div>

      <div className="pt-2 border-t border-slate-700/30">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-blue-500"></div>
              <span>N极</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span>S极</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-0.5 bg-cyan-400"></div>
              <span>磁场线</span>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
