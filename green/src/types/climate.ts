export interface ClimateZone {
  id: string;
  name: string;
  nameEn: string;
  latitudeRange: {
    min: number;
    max: number;
  };
  color: string;
  avgTemperature: {
    min: number;
    max: number;
  };
  avgPrecipitation: {
    min: number;
    max: number;
  };
  vegetation: VegetationInfo;
  climate: ClimateInfo;
  representativeAreas: string[];
  icon: string;
  description: string;
  analysis: ClimateAnalysis;
}

export interface VegetationInfo {
  mainTypes: string[];
  characteristicPlants: string[];
  canopyDensity: number;
  averageHeight: number;
  biodiversityIndex: number;
}

export interface ClimateInfo {
  seasons: string[];
  humidity: string;
  sunlight: string;
  windPattern: string;
}

export interface ClimateAnalysis {
  climateFactors: string[];
  ecologicalValue: string;
  humanImpact: string;
  conservationStatus: string;
}

export type ClimateZoneId = 
  | 'equatorial' 
  | 'tropical-savanna' 
  | 'desert' 
  | 'mediterranean' 
  | 'temperate-forest' 
  | 'taiga' 
  | 'tundra' 
  | 'polar-ice';
