import { useSimulationStore } from '@/store/simulationStore';
import { Wind, Settings, RotateCw, Zap } from 'lucide-react';

function SliderParam({ label, value, min, max, step, unit, onChange }: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="mb-3">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-[#8899aa] font-medium">{label}</span>
        <span className="text-xs text-[#00E5CC] font-mono">{value.toFixed(step < 1 ? 1 : 0)} {unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer slider-custom"
      />
    </div>
  );
}

function SectionEditor() {
  const bladeSections = useSimulationStore((s) => s.bladeSections);
  const selectedSection = useSimulationStore((s) => s.selectedSection);
  const setSelectedSection = useSimulationStore((s) => s.setSelectedSection);
  const updateBladeSection = useSimulationStore((s) => s.updateBladeSection);

  const section = bladeSections[selectedSection];
  if (!section) return null;

  return (
    <div className="mt-3 pt-3 border-t border-[#1a2a40]">
      <div className="text-xs text-[#00E5CC] mb-2 font-medium flex items-center gap-1.5">
        <Settings size={12} />
        叶素截面 #{selectedSection + 1}
      </div>
      <div className="flex gap-1 mb-2 flex-wrap">
        {bladeSections.map((_, i) => (
          <button
            key={i}
            onClick={() => setSelectedSection(i)}
            className={`w-6 h-6 rounded text-[10px] font-mono transition-all ${
              i === selectedSection
                ? 'bg-[#00E5CC] text-[#0a1628]'
                : 'bg-[#1a2a40] text-[#8899aa] hover:bg-[#243a55]'
            }`}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <SliderParam
        label="弦长"
        value={section.chord}
        min={0.3}
        max={5}
        step={0.1}
        unit="m"
        onChange={(v) => updateBladeSection(selectedSection, 'chord', v)}
      />
      <SliderParam
        label="扭转角"
        value={section.twist}
        min={-5}
        max={25}
        step={0.5}
        unit="°"
        onChange={(v) => updateBladeSection(selectedSection, 'twist', v)}
      />
    </div>
  );
}

export default function ControlPanel() {
  const windSpeed = useSimulationStore((s) => s.windSpeed);
  const rotorRadius = useSimulationStore((s) => s.rotorRadius);
  const bladeCount = useSimulationStore((s) => s.bladeCount);
  const rotationalSpeed = useSimulationStore((s) => s.rotationalSpeed);
  const airDensity = useSimulationStore((s) => s.airDensity);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const setIsRunning = useSimulationStore((s) => s.setIsRunning);
  const setWindSpeed = useSimulationStore((s) => s.setWindSpeed);
  const setRotorRadius = useSimulationStore((s) => s.setRotorRadius);
  const setBladeCount = useSimulationStore((s) => s.setBladeCount);
  const setRotationalSpeed = useSimulationStore((s) => s.setRotationalSpeed);
  const setAirDensity = useSimulationStore((s) => s.setAirDensity);

  return (
    <div className="glass-panel p-4 rounded-xl h-full overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-bold text-[#E8F0FE] flex items-center gap-2">
          <Wind size={16} className="text-[#00E5CC]" />
          仿真参数
        </h2>
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-medium transition-all ${
            isRunning
              ? 'bg-[#FF6B35]/20 text-[#FF6B35] hover:bg-[#FF6B35]/30'
              : 'bg-[#00E5CC]/20 text-[#00E5CC] hover:bg-[#00E5CC]/30'
          }`}
        >
          <RotateCw size={12} className={isRunning ? 'animate-spin' : ''} />
          {isRunning ? '运行中' : '已暂停'}
        </button>
      </div>

      <div className="mb-4">
        <div className="text-xs text-[#00E5CC] mb-2 font-medium flex items-center gap-1.5">
          <Zap size={12} />
          风场参数
        </div>
        <SliderParam label="风速" value={windSpeed} min={1} max={30} step={0.5} unit="m/s" onChange={setWindSpeed} />
        <SliderParam label="空气密度" value={airDensity} min={0.8} max={1.5} step={0.01} unit="kg/m³" onChange={setAirDensity} />
      </div>

      <div className="mb-4">
        <div className="text-xs text-[#00E5CC] mb-2 font-medium flex items-center gap-1.5">
          <Settings size={12} />
          叶轮参数
        </div>
        <SliderParam label="叶轮半径" value={rotorRadius} min={10} max={80} step={1} unit="m" onChange={setRotorRadius} />
        <SliderParam label="叶片数" value={bladeCount} min={1} max={6} step={1} unit="片" onChange={setBladeCount} />
        <SliderParam label="转速" value={rotationalSpeed} min={1} max={40} step={0.5} unit="rpm" onChange={setRotationalSpeed} />
      </div>

      <SectionEditor />
    </div>
  );
}
