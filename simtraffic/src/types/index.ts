export type TrafficLightState = 'red' | 'yellow' | 'green';
export type Direction = 'left' | 'right' | 'up' | 'down';
export type SceneType = 'singleLane' | 'doubleLane' | 'intersection' | 'cityBlock';
export type RoadDirection = 'horizontal' | 'vertical';

export interface Position {
  x: number;
  y: number;
}

export interface RoadSegment {
  id: string;
  direction: RoadDirection;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  laneCount: number;
  laneWidth: number;
  cellCount: number;
  vehicles: Vehicle[];
}

export interface Vehicle {
  id: number;
  cellPosition: number;
  lane: number;
  speed: number;
  maxSpeed: number;
  color: string;
  roadId: string;
  prevCellPosition: number;
}

export interface Pedestrian {
  id: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  speed: number;
  waiting: boolean;
  color: string;
  onSidewalk: boolean;
  crossing: boolean;
}

export interface TrafficLight {
  id: number;
  x: number;
  y: number;
  state: TrafficLightState;
  timer: number;
  greenDuration: number;
  redDuration: number;
  yellowDuration: number;
  direction: RoadDirection;
}

export interface Building {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  windows: number;
}

export interface Crosswalk {
  x: number;
  y: number;
  width: number;
  height: number;
  direction: RoadDirection;
}

export interface IntersectionNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  horizontalRoads: string[];
  verticalRoads: string[];
  trafficLight: TrafficLight | null;
}

export interface SimulationConfig {
  vehicleDensity: number;
  maxSpeed: number;
  slowdownProbability: number;
  animationSpeed: number;
  pedestrianCount: number;
  enableTrafficLight: boolean;
  enableSmartControl: boolean;
}

export interface SimulationStats {
  averageSpeed: number;
  vehicleCount: number;
  congestionLength: number;
  flowRate: number;
  timeStep: number;
}

export interface Scene {
  type: SceneType;
  name: string;
  description: string;
  canvasWidth: number;
  canvasHeight: number;
}

export const SCENES: Record<SceneType, Scene> = {
  singleLane: {
    type: 'singleLane',
    name: '单车道环路',
    description: '环形道路观察交通拥堵幽灵堵塞现象',
    canvasWidth: 900,
    canvasHeight: 500,
  },
  doubleLane: {
    type: 'doubleLane',
    name: '双向车道',
    description: '双向道路观察对向车流和换道行为',
    canvasWidth: 900,
    canvasHeight: 500,
  },
  intersection: {
    type: 'intersection',
    name: '十字路口',
    description: '红绿灯控制，观察交叉路口通行效率',
    canvasWidth: 700,
    canvasHeight: 700,
  },
  cityBlock: {
    type: 'cityBlock',
    name: '城市街区',
    description: '多路口智能调度，观察整体交通流',
    canvasWidth: 900,
    canvasHeight: 700,
  },
};

export const VEHICLE_COLORS = [
  '#ff6b35', '#4ecdc4', '#ffe66d', '#ff6b9d',
  '#95e1d3', '#f38181', '#aa96da', '#fcbad3',
  '#6c5ce7', '#fd79a8', '#00b894', '#e17055',
  '#0984e3', '#d63031', '#00cec9', '#fdcb6e',
];

export const BUILDING_COLORS = [
  '#2c3e50', '#34495e', '#2d3436', '#636e72',
  '#4a6741', '#5d6d7e', '#4a4a6a', '#3d5c5c',
];
