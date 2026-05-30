import { create } from 'zustand';
import { computeBEM, generateDefaultBladeSections, computeCpCurve } from '@/utils/bem';
import type { BEMParams, BEMResult, BladeSection } from '@/utils/bem';

interface SimulationState {
  windSpeed: number;
  rotorRadius: number;
  bladeCount: number;
  rotationalSpeed: number;
  airDensity: number;
  hubRadius: number;
  bladeSections: BladeSection[];
  selectedSection: number;
  isRunning: boolean;
  bladeRotation: number;
  showKnowledge: boolean;
  result: BEMResult | null;
  cpCurve: { tsr: number; cp: number }[];
  powerHistory: { time: number; power: number; electric: number }[];
}

interface SimulationActions {
  setWindSpeed: (v: number) => void;
  setRotorRadius: (v: number) => void;
  setBladeCount: (v: number) => void;
  setRotationalSpeed: (v: number) => void;
  setAirDensity: (v: number) => void;
  setSelectedSection: (v: number) => void;
  setIsRunning: (v: boolean) => void;
  setBladeRotation: (v: number) => void;
  toggleKnowledge: () => void;
  recompute: () => void;
  updateBladeSection: (index: number, field: keyof BladeSection, value: number) => void;
  advanceRotation: (dt: number) => void;
}

const DEFAULT_RADIUS = 40;
const DEFAULT_HUB = 4;

const defaultSections = generateDefaultBladeSections(DEFAULT_RADIUS, DEFAULT_HUB);

const defaultParams = {
  windSpeed: 10,
  rotorRadius: DEFAULT_RADIUS,
  bladeCount: 3,
  rotationalSpeed: 15,
  airDensity: 1.225,
  hubRadius: DEFAULT_HUB,
};

function getResult() {
  const sections = useSimulationStore.getState().bladeSections;
  const state = useSimulationStore.getState();
  const params: BEMParams = {
    windSpeed: state.windSpeed,
    rotorRadius: state.rotorRadius,
    bladeCount: state.bladeCount,
    rotationalSpeed: state.rotationalSpeed,
    airDensity: state.airDensity,
    hubRadius: state.hubRadius,
    bladeSections: sections,
  };
  return computeBEM(params);
}

function getCpCurveFromState() {
  const state = useSimulationStore.getState();
  const sections = state.bladeSections;
  const params: Omit<BEMParams, 'rotationalSpeed'> = {
    windSpeed: state.windSpeed,
    rotorRadius: state.rotorRadius,
    bladeCount: state.bladeCount,
    airDensity: state.airDensity,
    hubRadius: state.hubRadius,
    bladeSections: sections,
  };
  return computeCpCurve(params);
}

const initialResult = computeBEM({ ...defaultParams, bladeSections: defaultSections });
const initialCpCurve = computeCpCurve({ ...defaultParams, bladeSections: defaultSections });

export const useSimulationStore = create<SimulationState & SimulationActions>((set, get) => ({
  ...defaultParams,
  bladeSections: defaultSections,
  selectedSection: 7,
  isRunning: true,
  bladeRotation: 0,
  showKnowledge: false,
  result: initialResult,
  cpCurve: initialCpCurve,
  powerHistory: [],

  setWindSpeed: (v) => { set({ windSpeed: v }); get().recompute(); },
  setRotorRadius: (v) => {
    const sections = generateDefaultBladeSections(v, get().hubRadius);
    set({ rotorRadius: v, bladeSections: sections });
    get().recompute();
  },
  setBladeCount: (v) => { set({ bladeCount: v }); get().recompute(); },
  setRotationalSpeed: (v) => { set({ rotationalSpeed: v }); get().recompute(); },
  setAirDensity: (v) => { set({ airDensity: v }); get().recompute(); },
  setSelectedSection: (v) => set({ selectedSection: v }),
  setIsRunning: (v) => set({ isRunning: v }),
  setBladeRotation: (v) => set({ bladeRotation: v }),
  toggleKnowledge: () => set((s) => ({ showKnowledge: !s.showKnowledge })),
  updateBladeSection: (index, field, value) => {
    const sections = [...get().bladeSections];
    sections[index] = { ...sections[index], [field]: value };
    set({ bladeSections: sections });
    get().recompute();
  },
  advanceRotation: (dt) => {
    const state = get();
    if (!state.isRunning) return;
    const rps = state.rotationalSpeed / 60;
    const newRotation = (state.bladeRotation + rps * 360 * dt) % 360;

    const hist = [...state.powerHistory];
    const now = Date.now() / 1000;
    if (state.result) {
      hist.push({ time: now, power: state.result.totalPower / 1000, electric: state.result.electricPower / 1000 });
      if (hist.length > 60) hist.shift();
    }

    set({ bladeRotation: newRotation, powerHistory: hist });
  },

  recompute: () => {
    const state = get();
    const params: BEMParams = {
      windSpeed: state.windSpeed,
      rotorRadius: state.rotorRadius,
      bladeCount: state.bladeCount,
      rotationalSpeed: state.rotationalSpeed,
      airDensity: state.airDensity,
      hubRadius: state.hubRadius,
      bladeSections: state.bladeSections,
    };
    const result = computeBEM(params);
    const cpCurve = computeCpCurve({
      windSpeed: state.windSpeed,
      rotorRadius: state.rotorRadius,
      bladeCount: state.bladeCount,
      airDensity: state.airDensity,
      hubRadius: state.hubRadius,
      bladeSections: state.bladeSections,
    });
    set({ result, cpCurve });
  },
}));
