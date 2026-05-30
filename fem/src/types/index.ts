export interface Node {
  id: number;
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  rotation?: number;
  fixed?: { x: boolean; y: boolean; rotation: boolean };
}

export interface Element {
  id: number;
  node1: number;
  node2: number;
  E: number;
  I: number;
  A: number;
  L: number;
  stress?: number;
  stressTop?: number;
  stressBottom?: number;
}

export interface BeamParams {
  length: number;
  width: number;
  height: number;
  E: number;
  nu: number;
  load: number;
  loadPosition: number;
  loadType: 'end' | 'uniform' | 'point';
  elementCount: number;
}

export type StructureType = 'cantilever' | 'simple' | 'fixed-fixed' | 'overhang';

export interface FEMResult {
  nodes: Node[];
  elements: Element[];
  maxDeflection: number;
  maxStress: number;
  minStress: number;
  reactions: { nodeId: number; x: number; y: number; moment: number }[];
}

export interface MaterialPreset {
  E: number;
  nu: number;
  name: string;
  color: string;
  yieldStrength: number;
}

export interface StructureConfig {
  name: string;
  description: string;
}

export interface ViewState {
  zoom: number;
  panX: number;
  panY: number;
}
