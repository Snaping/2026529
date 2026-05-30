export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface Particle {
  id: number;
  position: Vector3;
  velocity: Vector3;
  acceleration: Vector3;
  density: number;
  pressure: number;
  color: Vector3;
}

export interface SimulationParams {
  viscosity: number;
  restDensity: number;
  stiffness: number;
  surfaceTension: number;
  gravity: number;
  damping: number;
  particleCount: number;
  smoothingRadius: number;
  timeStep: number;
  boundarySize: Vector3;
}

export interface Obstacle {
  type: 'box' | 'sphere' | 'cylinder';
  position: Vector3;
  size: Vector3;
  rotation?: Vector3;
}

export interface AnalysisData {
  avgVelocity: number;
  maxVelocity: number;
  avgPressure: number;
  maxPressure: number;
  avgDensity: number;
  vorticity: number;
  reynoldsNumber: number;
  kineticEnergy: number;
}

export interface ScenePreset {
  id: string;
  name: string;
  description: string;
  type: 'water' | 'air' | 'smoke' | 'honey' | 'custom';
  params: Partial<SimulationParams>;
  obstacles: Obstacle[];
  initialVelocity?: Vector3;
  colorScheme: ColorScheme;
}

export interface ColorScheme {
  base: string;
  accent: string;
  velocityGradient: string[];
  pressureGradient: string[];
}

export type VisualizationMode = 'particles' | 'velocity' | 'pressure' | 'vorticity';

export interface MouseInteraction {
  position: Vector3;
  force: number;
  radius: number;
  active: boolean;
}
