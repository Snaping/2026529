export interface PollutantData {
  pm25: number;
  pm10: number;
  o3: number;
  no2: number;
  so2: number;
  co: number;
}

export interface PollutantKey extends PollutantData {
  [key: string]: number;
}

export interface AQIData {
  aqi: number;
  level: AQILevel;
  pollutants: PollutantData;
  city: string;
  timestamp: Date;
}

export type AQILevel = 'excellent' | 'good' | 'moderate' | 'unhealthy' | 'very-unhealthy' | 'hazardous';

export interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  pressure: number;
  visibility: number;
}

export interface TrendDataPoint {
  time: string;
  aqi: number;
  pm25: number;
  pm10: number;
}

export interface AQILevelInfo {
  level: AQILevel;
  label: string;
  color: string;
  bgColor: string;
  description: string;
}

export const AQI_LEVELS: Record<AQILevel, AQILevelInfo> = {
  'excellent': {
    level: 'excellent',
    label: '优',
    color: '#10b981',
    bgColor: 'rgba(16, 185, 129)',
    description: '空气质量令人满意，基本无空气污染'
  },
  'good': {
    level: 'good',
    label: '良',
    color: '#fbbf24',
    bgColor: 'rgba(251, 191, 36)',
    description: '空气质量可接受，某些污染物对少数敏感人群有轻微影响'
  },
  'moderate': {
    level: 'moderate',
    label: '轻度污染',
    color: '#f97316',
    bgColor: 'rgba(249, 115, 22)',
    description: '敏感人群症状有轻度加剧，健康人群可能有刺激症状'
  },
  'unhealthy': {
    level: 'unhealthy',
    label: '中度污染',
    color: '#ef4444',
    bgColor: 'rgba(239, 68, 68)',
    description: '进一步加剧易感人群症状，可能影响健康人群'
  },
  'very-unhealthy': {
    level: 'very-unhealthy',
    label: '重度污染',
    color: '#b91c1c',
    bgColor: 'rgba(185, 28, 28)',
    description: '心脏病和肺病患者症状显著加剧，运动耐受力降低'
  },
  'hazardous': {
    level: 'hazardous',
    label: '严重污染',
    color: '#7f1d1d',
    bgColor: 'rgba(127, 29, 29)',
    description: '健康人群运动耐受力降低，有明显强烈症状'
  }
};

export const getAQILevel = (aqi: number): AQILevelInfo => {
  if (aqi <= 50) return AQI_LEVELS['excellent'];
  if (aqi <= 100) return AQI_LEVELS['good'];
  if (aqi <= 150) return AQI_LEVELS['moderate'];
  if (aqi <= 200) return AQI_LEVELS['unhealthy'];
  if (aqi <= 300) return AQI_LEVELS['very-unhealthy'];
  return AQI_LEVELS['hazardous'];
};

export const POLLUTANT_LABELS: Record<keyof PollutantKey, string> = {
  pm25: 'PM2.5',
  pm10: 'PM10',
  o3: 'O₃',
  no2: 'NO₂',
  so2: 'SO₂',
  co: 'CO'
};

export const POLLUTANT_MAX: Record<keyof PollutantKey, number> = {
  pm25: 150,
  pm10: 250,
  o3: 200,
  no2: 100,
  so2: 80,
  co: 10
};
