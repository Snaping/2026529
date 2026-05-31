import React from 'react';
import { MapPin, RefreshCw } from 'lucide-react';
import { getAQILevel } from '../types';
import { useAQIStore } from '../store/useAQIStore';

const AQICard: React.FC = () => {
  const { aqiData, selectedCity, isLoading, refreshData } = useAQIStore();
  
  if (!aqiData) return null;
  
  const levelInfo = getAQILevel(aqiData.aqi);
  
  return (
    <div 
      className="relative overflow-hidden rounded-3xl p-8 text-white transition-all duration-500 hover:shadow-2xl"
      style={{
        background: `linear-gradient(135deg, ${levelInfo.color}dd 0%, ${levelInfo.color}88 100%)`,
        animation: 'cardSlideIn 0.8s ease-out'
      }}
    >
      <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <MapPin size={20} className="text-white/80" />
            <span className="text-lg font-medium text-white/90">{selectedCity}</span>
          </div>
          <button
            onClick={refreshData}
            disabled={isLoading}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors disabled:opacity-50"
          >
            <RefreshCw 
              size={18} 
              className={`text-white ${isLoading ? 'animate-spin' : ''}`} 
            />
          </button>
        </div>
        
        <div className="flex items-end gap-4 mb-4">
          <div 
            className="text-7xl font-bold tracking-tight"
            style={{
              animation: 'numberPop 1s ease-out 0.3s both',
              textShadow: '0 4px 20px rgba(0,0,0,0.2)'
            }}
          >
            {aqiData.aqi}
          </div>
          <div className="pb-2">
            <div 
              className="text-2xl font-semibold"
              style={{ animation: 'fadeInUp 0.6s ease-out 0.5s both' }}
            >
              {levelInfo.label}
            </div>
            <div 
              className="text-white/70 text-sm"
              style={{ animation: 'fadeInUp 0.6s ease-out 0.6s both' }}
            >
              空气质量指数
            </div>
          </div>
        </div>
        
        <p 
          className="text-white/80 text-sm leading-relaxed max-w-md"
          style={{ animation: 'fadeInUp 0.6s ease-out 0.7s both' }}
        >
          {levelInfo.description}
        </p>
        
        <div 
          className="mt-6 flex items-center gap-2 text-white/60 text-xs"
          style={{ animation: 'fadeInUp 0.6s ease-out 0.8s both' }}
        >
          <span>更新时间：{aqiData.timestamp.toLocaleTimeString()}</span>
        </div>
      </div>
      
      <style>{`
        @keyframes cardSlideIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes numberPop {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default AQICard;
