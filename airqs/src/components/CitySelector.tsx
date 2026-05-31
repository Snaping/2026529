import React from 'react';
import { ChevronDown } from 'lucide-react';
import { useAQIStore } from '../store/useAQIStore';

const CitySelector: React.FC = () => {
  const { selectedCity, cities, setSelectedCity, isLoading } = useAQIStore();
  
  return (
    <div className="relative">
      <select
        value={selectedCity}
        onChange={(e) => setSelectedCity(e.target.value)}
        disabled={isLoading}
        className="appearance-none bg-white/10 backdrop-blur-lg text-white px-6 py-3 pr-12 rounded-xl border border-white/20 
                   focus:outline-none focus:ring-2 focus:ring-white/30 cursor-pointer
                   hover:bg-white/20 transition-all duration-300 disabled:opacity-50"
        style={{ animation: 'fadeInDown 0.6s ease-out' }}
      >
        {cities.map((city) => (
          <option key={city} value={city} className="bg-slate-800 text-white">
            {city}
          </option>
        ))}
      </select>
      <ChevronDown 
        className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 pointer-events-none" 
        size={18}
      />
      
      <style>{`
        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-10px);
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

export default CitySelector;
