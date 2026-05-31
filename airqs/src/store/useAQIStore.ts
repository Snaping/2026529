import { create } from 'zustand';
import { AQIData, WeatherData, TrendDataPoint } from '../types';
import { generateMockAQIData, generateMockWeatherData, generateMockTrendData, getCities } from '../services/mockData';

interface AQIStore {
  aqiData: AQIData | null;
  weatherData: WeatherData | null;
  trendData: TrendDataPoint[];
  selectedCity: string;
  cities: string[];
  isLoading: boolean;
  error: string | null;
  
  setSelectedCity: (city: string) => void;
  fetchData: () => Promise<void>;
  refreshData: () => Promise<void>;
}

export const useAQIStore = create<AQIStore>((set, get) => ({
  aqiData: null,
  weatherData: null,
  trendData: [],
  selectedCity: getCities()[0],
  cities: getCities(),
  isLoading: false,
  error: null,

  setSelectedCity: (city: string) => {
    set({ selectedCity: city });
    get().fetchData();
  },

  fetchData: async () => {
    set({ isLoading: true, error: null });
    
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const { selectedCity } = get();
      const aqiData = generateMockAQIData(selectedCity);
      const weatherData = generateMockWeatherData();
      const trendData = generateMockTrendData(24);
      
      set({
        aqiData,
        weatherData,
        trendData,
        isLoading: false
      });
    } catch (err) {
      set({
        error: '获取数据失败，请稍后重试',
        isLoading: false
      });
    }
  },

  refreshData: async () => {
    await get().fetchData();
  }
}));
