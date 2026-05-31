export interface AtmosphereLayer {
  id: string;
  name: string;
  nameEn: string;
  altitudeRange: [number, number];
  temperatureRange: [number, number];
  color: {
    start: string;
    end: string;
  };
  features: string[];
  weatherPhenomena: string[];
  detailContent: {
    overview: string;
    composition: string;
    phenomena: string;
    significance: string;
    funFacts: string[];
  };
}

export interface TemperaturePoint {
  altitude: number;
  temperature: number;
  layerId: string;
  isBoundary: boolean;
}

export interface AnimationState {
  isPlaying: boolean;
  speed: number;
  currentAltitude: number;
  selectedLayerId: string | null;
  showDetailPanel: boolean;
}

export type LayerId = "troposphere" | "stratosphere" | "mesosphere" | "thermosphere";
