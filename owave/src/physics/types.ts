export interface WaterState {
  height: Float32Array;
  velocityX: Float32Array;
  velocityY: Float32Array;
  bathymetry: Float32Array;
  energy: Float32Array;
}

export interface SimulationParams {
  gravity: number;
  damping: number;
  waterDepth: number;
  gridSize: number;
  cellSize: number;
  timeScale: number;
}

export interface EarthquakeParams {
  magnitude: number;
  epicenterX: number;
  epicenterY: number;
  radius: number;
  duration: number;
  startTime: number;
}

export interface CrustDisplacement {
  x: number;
  y: number;
  displacement: number;
}
