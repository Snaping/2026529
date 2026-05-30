import React from 'react';
import { useStore } from '@/store/useStore';
import { GEOLOGIC_PERIODS, getYearProgress } from '@/data/periods';

export const Timeline: React.FC = () => {
  const { currentYear, setYear, currentPeriod } = useStore();
  const totalProgress = getYearProgress(currentYear);

  return (
    <div className="w-full px-8 py-6 bg-gradient-to-t from-slate-900/90 to-transparent">
      <div className="relative">
        <div className="flex justify-between mb-3">
          {GEOLOGIC_PERIODS.map((period) => (
            <button
              key={period.id}
              onClick={() => setYear(period.startYear - 1)}
              className={`text-xs font-bold transition-all duration-300 hover:scale-110 ${
                currentPeriod?.id === period.id 
                  ? 'text-white scale-110' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              style={{ fontFamily: 'Cinzel, serif' }}
            >
              {period.nameCN}
            </button>
          ))}
        </div>
        
        <div className="relative h-3 rounded-full overflow-hidden bg-slate-700/50">
          <div className="absolute inset-0 flex">
            {GEOLOGIC_PERIODS.map((period, index) => {
              const duration = period.startYear - period.endYear;
              const totalDuration = GEOLOGIC_PERIODS[0].startYear - GEOLOGIC_PERIODS[GEOLOGIC_PERIODS.length - 1].endYear;
              const width = (duration / totalDuration) * 100;
              
              return (
                <div
                  key={period.id}
                  className="h-full transition-all duration-300 hover:opacity-80 cursor-pointer"
                  style={{ 
                    width: `${width}%`,
                    backgroundColor: period.color,
                    opacity: currentPeriod?.id === period.id ? 1 : 0.6
                  }}
                  onClick={() => setYear(period.startYear - 1)}
                />
              );
            })}
          </div>
          
          <div 
            className="absolute top-0 left-0 h-full bg-white/30 transition-all duration-100"
            style={{ width: `${totalProgress * 100}%` }}
          />
          
          <div 
            className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-amber-400 rounded-full shadow-lg shadow-amber-400/50 transition-all duration-100 cursor-ew-resize"
            style={{ left: `calc(${totalProgress * 100}% - 8px)` }}
          />
        </div>
        
        <div className="flex justify-between mt-2 text-xs text-slate-500">
          <span>{GEOLOGIC_PERIODS[0].startYear} Mya</span>
          <span className="text-amber-400 font-bold text-sm">
            {currentYear.toFixed(0)} Mya
          </span>
          <span>{GEOLOGIC_PERIODS[GEOLOGIC_PERIODS.length - 1].endYear} Mya</span>
        </div>
      </div>
    </div>
  );
};
