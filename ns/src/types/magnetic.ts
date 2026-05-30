export type MagnetType = 'bar' | 'horseshoe';

export interface Vector2D {
  x: number;
  y: number;
}

export interface MagnetConfig {
  type: MagnetType;
  position: Vector2D;
  rotation: number;
  strength: number;
  size: {
    width: number;
    height: number;
  };
  poleSeparation: number;
}

export interface FieldPoint {
  position: Vector2D;
  field: Vector2D;
  magnitude: number;
  angle: number;
}

export interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  size: number;
  age: number;
  maxAge: number;
}

export interface SimulationParams {
  fieldLineDensity: number;
  particleCount: number;
  animationSpeed: number;
  showFieldLines: boolean;
  showParticles: boolean;
  showHeatmap: boolean;
  showCompass: boolean;
  lineOpacity: number;
  particleOpacity: number;
  heatmapOpacity: number;
}

export interface FieldLine {
  points: Vector2D[];
  startPole: 'N' | 'S';
}

export interface Pole {
  position: Vector2D;
  type: 'N' | 'S';
  strength: number;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  opacity: number;
  speed: number;
}
