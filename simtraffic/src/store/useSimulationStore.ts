import { create } from 'zustand';
import type {
  RoadSegment,
  IntersectionNode,
  Building,
  Crosswalk,
  TrafficLight,
  Pedestrian,
  SimulationConfig,
  SimulationStats,
  SceneType,
} from '../types';
import { SCENES } from '../types';
import { CitySimulation } from '../models/CitySimulation';

interface SimulationState {
  isPlaying: boolean;
  currentScene: SceneType;
  config: SimulationConfig;
  roads: RoadSegment[];
  intersections: IntersectionNode[];
  buildings: Building[];
  crosswalks: Crosswalk[];
  trafficLights: TrafficLight[];
  pedestrians: Pedestrian[];
  stats: SimulationStats;
  timeStep: number;
  canvasWidth: number;
  canvasHeight: number;

  simulation: CitySimulation | null;

  setPlaying: (playing: boolean) => void;
  setScene: (scene: SceneType) => void;
  setConfig: (config: Partial<SimulationConfig>) => void;
  initializeSimulation: () => void;
  stepSimulation: () => void;
  resetSimulation: () => void;
}

const defaultConfig: SimulationConfig = {
  vehicleDensity: 0.3,
  maxSpeed: 5,
  slowdownProbability: 0.3,
  animationSpeed: 10,
  pedestrianCount: 20,
  enableTrafficLight: true,
  enableSmartControl: false,
};

export const useSimulationStore = create<SimulationState>((set, get) => ({
  isPlaying: false,
  currentScene: 'singleLane',
  config: defaultConfig,
  roads: [],
  intersections: [],
  buildings: [],
  crosswalks: [],
  trafficLights: [],
  pedestrians: [],
  stats: {
    averageSpeed: 0,
    vehicleCount: 0,
    congestionLength: 0,
    flowRate: 0,
    timeStep: 0,
  },
  timeStep: 0,
  canvasWidth: SCENES.singleLane.canvasWidth,
  canvasHeight: SCENES.singleLane.canvasHeight,
  simulation: null,

  setPlaying: (playing) => set({ isPlaying: playing }),

  setScene: (scene) => {
    const sceneConfig = SCENES[scene];
    set({
      currentScene: scene,
      canvasWidth: sceneConfig.canvasWidth,
      canvasHeight: sceneConfig.canvasHeight,
    });
    get().initializeSimulation();
  },

  setConfig: (newConfig) => {
    const { config, simulation } = get();
    const updatedConfig = { ...config, ...newConfig };
    set({ config: updatedConfig });
    if (simulation) {
      simulation.updateConfig(updatedConfig);
    }
  },

  initializeSimulation: () => {
    const { currentScene, config } = get();
    const sim = new CitySimulation(currentScene, config);

    set({
      simulation: sim,
      roads: sim.getRoads(),
      intersections: sim.getIntersections(),
      buildings: sim.getBuildings(),
      crosswalks: sim.getCrosswalks(),
      trafficLights: sim.getTrafficLights(),
      pedestrians: sim.getPedestrians(),
      stats: { ...sim.getStats(), timeStep: 0 },
      timeStep: 0,
      isPlaying: false,
    });
  },

  stepSimulation: () => {
    const { simulation } = get();
    if (!simulation) return;

    simulation.step();

    const newTimeStep = get().timeStep + 1;
    const stats = simulation.getStats();

    set({
      roads: simulation.getRoads(),
      intersections: simulation.getIntersections(),
      trafficLights: simulation.getTrafficLights(),
      pedestrians: simulation.getPedestrians(),
      stats: { ...stats, timeStep: newTimeStep },
      timeStep: newTimeStep,
    });
  },

  resetSimulation: () => {
    get().initializeSimulation();
  },
}));
