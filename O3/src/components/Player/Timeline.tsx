import { useRef, useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '@/store/appStore';
import { START_YEAR, END_YEAR } from '@/types/ozone';
import { historicalEvents } from '@/data/historicalEvents';

interface TimelineProps {
  maxYear: number;
}

export default function Timeline({ maxYear }: TimelineProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const currentYear = useAppStore(state => state.currentYear);
  const setCurrentYear = useAppStore(state => state.setCurrentYear);
  const showPredictionOnMap = useAppStore(state => state.showPredictionOnMap);

  const totalYears = maxYear - START_YEAR + 1;
  const position = ((currentYear - START_YEAR) / (totalYears - 1)) * 100;

  const handleTrackClick = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const year = Math.round(START_YEAR + percentage * (totalYears - 1));
    setCurrentYear(year);
  }, [totalYears, setCurrentYear]);

  const handleMouseDown = useCallback(() => {
    setIsDragging(true);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const percentage = Math.max(0, Math.min(1, x / rect.width));
      const year = Math.round(START_YEAR + percentage * (totalYears - 1));
      setCurrentYear(year);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, totalYears, setCurrentYear]);

  return (
    <div className="relative">
      <div className="flex justify-between text-xs text-slate-500 mb-2">
        <span>{START_YEAR}</span>
        <span className="text-cyan-400">{Math.floor((START_YEAR + END_YEAR) / 2)}</span>
        <span>{maxYear}</span>
      </div>

      <div
        ref={trackRef}
        onClick={handleTrackClick}
        className="relative h-3 bg-slate-800 rounded-full cursor-pointer overflow-hidden"
      >
        <div
          className="absolute inset-y-0 left-0 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
          style={{ width: `${position}%` }}
        />

        {showPredictionOnMap && (
          <div
            className="absolute inset-y-0 bg-amber-500/30"
            style={{
              left: `${((END_YEAR - START_YEAR + 1) / totalYears) * 100}%`,
              width: `${((maxYear - END_YEAR) / totalYears) * 100}%`,
            }}
          />
        )}

        {historicalEvents.map(event => (
          <div
            key={event.year}
            className="absolute top-0 w-1 h-full -ml-0.5 group cursor-pointer"
            style={{ left: `${((event.year - START_YEAR) / (totalYears - 1)) * 100}%` }}
          >
            <div className={`h-full w-full ${
              event.type === 'policy' ? 'bg-green-500' :
              event.type === 'scientific' ? 'bg-blue-500' :
              'bg-amber-500'
            }`} />
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-slate-900 rounded text-xs text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10 border border-slate-700">
              <div className="font-medium">{event.year}</div>
              <div className="text-slate-400">{event.event}</div>
            </div>
          </div>
        ))}

        <motion.div
          className="absolute top-1/2 -translate-y-1/2 -ml-3 w-6 h-6 bg-white rounded-full shadow-lg shadow-cyan-500/50 cursor-grab active:cursor-grabbing"
          style={{ left: `calc(${position}% - 12px)` }}
          onMouseDown={handleMouseDown}
          whileHover={{ scale: 1.2 }}
          whileTap={{ scale: 0.9 }}
        >
          <div className="absolute inset-1 bg-cyan-500 rounded-full" />
        </motion.div>
      </div>

      <div className="flex items-center justify-between mt-3 text-xs">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <span className="text-slate-500">政策</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <span className="text-slate-500">科学发现</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
            <span className="text-slate-500">里程碑</span>
          </div>
        </div>
        {showPredictionOnMap && (
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-2 bg-amber-500/30" />
            <span className="text-slate-500">预测区间</span>
          </div>
        )}
      </div>
    </div>
  );
}
