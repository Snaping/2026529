export interface Vector2D {
  x: number;
  y: number;
}

export interface CelestialBody {
  id: string;
  name: string;
  mass: number;
  position: Vector2D;
  velocity: Vector2D;
  radius: number;
  color: string;
  glowColor: string;
}

export type LagrangeLabel = 'L1' | 'L2' | 'L3' | 'L4' | 'L5';

export interface LagrangePoint {
  id: string;
  label: LagrangeLabel;
  position: Vector2D;
  stability: 'stable' | 'unstable';
  description: string;
  applications: string[];
}

export interface TestParticle {
  id: string;
  position: Vector2D;
  velocity: Vector2D;
  trail: Vector2D[];
  color: string;
  associatedPoint: LagrangeLabel | null;
  maxTrailLength: number;
}

export interface SimulationConfig {
  mu: number;
  earthMoonDistance: number;
  orbitalPeriod: number;
  timeStep: number;
}

export interface SimulationState {
  isPlaying: boolean;
  speed: number;
  time: number;
  showTrails: boolean;
  showLabels: boolean;
  showOrbits: boolean;
  zoom: number;
  centerX: number;
  centerY: number;
  selectedPoint: LagrangeLabel | null;
}

export interface Star {
  x: number;
  y: number;
  size: number;
  brightness: number;
}
