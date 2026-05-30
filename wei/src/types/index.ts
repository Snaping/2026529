export type TheoryField = 'fluid-dynamics' | 'nonlinear-analysis' | 'pde';
export type AnimationType = 'fluid-flow' | 'vortex' | 'turbulence' | 'chaos' | 'wave' | 'boundary-layer';
export type ApplicationCategory = 'aerospace' | 'meteorology' | 'ocean' | 'automotive' | 'energy' | 'biomedical';
export type DemoAnimationType = 'airfoil' | 'typhoon' | 'ocean-wave' | 'car-aero' | 'turbine' | 'blood-flow';

export interface FluidParams {
  viscosity: number;
  velocity: number;
  density: number;
  reynolds: number;
}

export interface TheoryBreakthrough {
  id: string;
  title: string;
  field: TheoryField;
  description: string;
  mathematicalFormulation: string;
  significance: string;
  animationType: AnimationType;
  year: number;
  keyInsights: string[];
}

export interface ApplicationCase {
  id: string;
  title: string;
  category: ApplicationCategory;
  thumbnail: string;
  description: string;
  theoryUsed: string[];
  impact: {
    metric: string;
    value: string;
  };
  demoAnimation: DemoAnimationType;
  details: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FlowField {
  (x: number, y: number, t: number): [number, number];
}

export interface NavScrollInfo {
  scrollProgress: number;
  currentSection: string;
}

export interface InteractivePreset {
  id: string;
  name: string;
  description: string;
  params: Partial<FluidParams>;
  icon: string;
}
