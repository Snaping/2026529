import React, { useEffect } from 'react';
import { Wind } from 'lucide-react';
import { useAQIStore } from '../store/useAQIStore';
import CitySelector from '../components/CitySelector';
import AQICard from '../components/AQICard';
import StarRadarChart from '../components/StarRadarChart';
import WeatherCard from '../components/WeatherCard';
import TrendChart from '../components/TrendChart';
import LoadingState from '../components/LoadingState';

const HomePage: React.FC = () => {
  const { aqiData, isLoading, fetchData } = useAQIStore();
  
  useEffect(() => {
    fetchData();
  }, [fetchData]);
  
  if (isLoading && !aqiData) {
    return <LoadingState />;
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>
      
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <Wind className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">空气质量监测</h1>
              <p className="text-white/60 text-sm">实时AQI可视化</p>
            </div>
          </div>
          <CitySelector />
        </header>
        
        <main className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <AQICard />
            
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/10 flex items-center justify-center">
              {aqiData && (
                <StarRadarChart 
                  data={aqiData.pollutants} 
                  aqi={aqiData.aqi}
                  size={320}
                />
              )}
            </div>
          </div>
          
          <WeatherCard />
          <TrendChart />
        </main>
        
        <footer className="mt-12 text-center text-white/40 text-sm pb-8">
          <p>数据来源：模拟数据（演示用）</p>
          <p className="mt-1">空气污染物监测可视化系统</p>
        </footer>
      </div>
    </div>
  );
};

export default HomePage;
