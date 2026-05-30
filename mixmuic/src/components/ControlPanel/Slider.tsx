interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  color?: 'cyan' | 'purple' | 'amber' | 'pink';
}

export const Slider = ({
  label,
  value,
  min,
  max,
  step = 0.1,
  unit = '',
  onChange,
  color = 'cyan',
}: SliderProps) => {
  const colorStyles = {
    cyan: 'text-neon-cyan',
    purple: 'text-neon-purple',
    amber: 'text-neon-amber',
    pink: 'text-neon-pink',
  };

  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-sm text-gray-300 font-medium">{label}</label>
        <span className={`font-mono text-sm font-semibold ${colorStyles[color]}`}>
          {value.toFixed(step < 1 ? 1 : 0)}{unit}
        </span>
      </div>
      
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="custom-slider w-full"
          style={{
            background: `linear-gradient(to right, 
              rgba(0, 212, 255, 0.6) 0%, 
              rgba(157, 78, 221, 0.6) ${percentage}%, 
              rgba(255, 255, 255, 0.1) ${percentage}%, 
              rgba(255, 255, 255, 0.1) 100%
            )`,
          }}
        />
        
        <div className="flex justify-between mt-1 text-[10px] text-gray-500 font-mono">
          <span>{min}{unit}</span>
          <span>{max}{unit}</span>
        </div>
      </div>
    </div>
  );
};

export default Slider;
