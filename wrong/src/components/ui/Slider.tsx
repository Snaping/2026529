import { cn } from "@/lib/utils";

interface SliderProps {
  value: number;
  min: number;
  max: number;
  step: number;
  label: string;
  onChange: (value: number) => void;
  className?: string;
}

export default function Slider({ value, min, max, step, label, onChange, className }: SliderProps) {
  const percent = ((value - min) / (max - min)) * 100;

  return (
    <div className={cn("space-y-2", className)}>
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-gray-300">{label}</label>
        <span className="text-sm font-mono text-amber-400">{value.toFixed(step < 1 ? 2 : 0)}</span>
      </div>
      <div className="relative">
        <div className="h-1.5 w-full rounded-full bg-gray-700/50 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-400 transition-all duration-100"
            style={{ width: `${percent}%` }}
          />
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-amber-400 border-2 border-amber-600 shadow-lg pointer-events-none transition-all duration-100"
          style={{ left: `calc(${percent}% - 8px)` }}
        />
      </div>
    </div>
  );
}
