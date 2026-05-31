import { AQIData, WeatherData, TrendDataPoint, getAQILevel } from '../types';

const CITIES = ['北京', '上海', '广州', '深圳', '杭州', '成都'];

const randomInRange = (min: number, max: number): number => {
  return Math.round((Math.random() * (max - min) + min) * 10) / 10;
};

export const generateMockAQIData = (city: string = CITIES[0]): AQIData => {
  const aqi = randomInRange(30, 180);
  const levelInfo = getAQILevel(aqi);
  
  return {
    aqi,
    level: levelInfo.level,
    pollutants: {
      pm25: randomInRange(10, 120),
      pm10: randomInRange(20, 180),
      o3: randomInRange(30, 150),
      no2: randomInRange(10, 80),
      so2: randomInRange(5, 50),
      co: randomInRange(0.5, 8)
    },
    city,
    timestamp: new Date()
  };
};

export const generateMockWeatherData = (): WeatherData => {
  const descriptions = ['晴', '多云', '阴', '小雨', '雷阵雨'];
  const icons = ['☀️', '⛅', '☁️', '🌧️', '⛈️'];
  const index = Math.floor(Math.random() * descriptions.length);
  
  return {
    temp: randomInRange(15, 35),
    humidity: randomInRange(30, 90),
    windSpeed: randomInRange(1, 15),
    description: descriptions[index],
    icon: icons[index],
    pressure: randomInRange(1000, 1030),
    visibility: randomInRange(5, 20)
  };
};

export const generateMockTrendData = (hours: number = 24): TrendDataPoint[] => {
  const data: TrendDataPoint[] = [];
  const now = new Date();
  
  for (let i = hours - 1; i >= 0; i--) {
    const time = new Date(now.getTime() - i * 60 * 60 * 1000);
    const hourStr = time.getHours().toString().padStart(2, '0') + ':00';
    
    const baseAqi = 50 + Math.sin(i / 4) * 30 + Math.random() * 20;
    
    data.push({
      time: hourStr,
      aqi: Math.round(baseAqi),
      pm25: Math.round(baseAqi * 0.7 + Math.random() * 10),
      pm10: Math.round(baseAqi * 0.9 + Math.random() * 15)
    });
  }
  
  return data;
};

export const getCities = (): string[] => CITIES;
