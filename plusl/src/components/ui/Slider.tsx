import { useRef, useState, useCallback, useEffect } from 'react';
import { cn } from '../../lib/utils';
import type { SliderProps } from '../../types/components';

export default function Slider({
  value,
  min,
  max,
  step = 1,
  label,
  unit,
  onChange,
  disabled = false,
  className = ''
}: SliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const percentage = ((value - min) / (max - min)) * 100;

  const updateValueFromPosition = useCallback((clientX: number) => {
    if (!trackRef.current || disabled) return;

    const rect = trackRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const newPercentage = x / rect.width;
    let newValue = min + newPercentage * (max - min);

    if (step) {
      newValue = Math.round(newValue / step) * step;
    }

    newValue = Math.max(min, Math.min(max, newValue));
    onChange(newValue);
  }, [min, max, step, onChange, disabled]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (disabled) return;
    setIsDragging(true);
    updateValueFromPosition(e.clientX);
  }, [disabled, updateValueFromPosition]);

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      updateValueFromPosition(e.clientX);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, updateValueFromPosition]);

  const displayValue = step < 0.01 ? value.toExponential(2) : value.toFixed(Math.max(0, -Math.log10(step)));

  return (
    <div className={cn('w-full', disabled && 'opacity-50', className)}>
      <div className="flex items-center justify-between mb-2">
        <label className="text-sm font-medium text-star-white/80">{label}</label>
        <span className="text-sm font-mono text-star-cyan">
          {displayValue}
          {unit && <span className="text-star-white/60 ml-1">{unit}</span>}
        </span>
      </div>

      <div
        ref={trackRef}
        className={cn(
          'relative h-2 rounded-full slider-track cursor-pointer select-none',
          isDragging && 'cursor-grabbing'
        )}
        onMouseDown={handleMouseDown}
      >
        <div
          className="absolute h-full rounded-full bg-gradient-to-r from-star-cyan/80 to-star-cyan"
          style={{ width: `${percentage}%` }}
        />
        
        <div
          className={cn(
            'absolute top-1/2 -translate-y-1/2 -translate-x-1/2 slider-thumb',
            isDragging && 'scale-110'
          )}
          style={{ left: `${percentage}%` }}
        />

        <div className="absolute inset-0 pointer-events-none">
          {[0, 25, 50, 75, 100].map((tick) => (
            <div
              key={tick}
              className="absolute top-1/2 -translate-y-1/2 w-1 h-1 rounded-full bg-space-500/50"
              style={{ left: `${tick}%` }}
            />
          ))}
        </div>
      </div>

      <div className="flex justify-between mt-1 text-xs text-star-white/40">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}
