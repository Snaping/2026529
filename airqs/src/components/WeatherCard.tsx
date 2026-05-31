import React from 'react';
import { Thermometer, Droplets, Wind, Eye, Gauge } from 'lucide-react';
import { useAQIStore } from '../store/useAQIStore';

const WeatherCard: React.FC = () => {
  const { weatherData } = useAQIStore();
  
  if (!weatherData) return null;
  
  const weatherItems = [
    { icon: Thermometer, label: '温度', value: `${weatherData.temp}°C`, color: 'text-orange-400' },
    { icon: Droplets, label: '湿度', value: `${weatherData.humidity}%`, color: 'text-blue-400' },
    { icon: Wind, label: '风速', value: `${weatherData.windSpeed} m/s`, color: 'text-cyan-400' },
    { icon: Gauge, label: '气压', value: `${weatherData.pressure} hPa`, color: 'text-purple-400' },
    { icon: Eye, label: '能见度', value: `${weatherData.visibility} km`, color: 'text-green-400' },
  ];
  
  return (
    <div 
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10"
      style={{ animation: 'cardSlideIn 0.8s ease-out 0.2s both' }}
    >
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-white">天气状况</h3>
        <div className="flex items-center gap-2">
          <span className="text-3xl">{weatherData.icon}</span>
          <span className="text-white/80">{weatherData.description}</span>
        </div>
      </div>
      
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {weatherItems.map((item, index) => (
          <div 
            key={item.label}
            className="bg-white/5 rounded-xl p-4 text-center hover:bg-white/10 transition-colors cursor-default"
            style={{ animation: `fadeInUp 0.5s ease-out ${0.3 + index * 0.1}s both` }}
          >
            <item.icon className={`w-6 h-6 mx-auto mb-2 ${item.color}`} />
            <div className="text-xs text-white/60 mb-1">{item.label}</div>
            <div className="text-lg font-semibold text-white">{item.value}</div>
          </div>
        ))}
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

export default WeatherCard;
