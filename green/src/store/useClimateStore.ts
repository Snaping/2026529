import { create } from 'zustand';
import { ClimateZone } from '../types/climate';
import { climateZones } from '../data/climateZones';

interface ClimateState {
  selectedZone: ClimateZone | null;
  isAnimating: boolean;
  animationProgress: number;
  currentView: 'globe' | 'zones' | 'analysis';
  showLatitudeLines: boolean;
  
  setSelectedZone: (zone: ClimateZone | null) => void;
  setIsAnimating: (value: boolean) => void;
  setAnimationProgress: (value: number) => void;
  setCurrentView: (view: 'globe' | 'zones' | 'analysis') => void;
  toggleLatitudeLines: () => void;
  startZoneAnimation: () => void;
  resetAnimation: () => void;
}

export const useClimateStore = create<ClimateState>((set, get) => ({
  selectedZone: null,
  isAnimating: false,
  animationProgress: 0,
  currentView: 'globe',
  showLatitudeLines: true,
  
  setSelectedZone: (zone) => set({ selectedZone: zone }),
  setIsAnimating: (value) => set({ isAnimating: value }),
  setAnimationProgress: (value) => set({ animationProgress: value }),
  setCurrentView: (view) => set({ currentView: view }),
  toggleLatitudeLines: () => set((state) => ({ showLatitudeLines: !state.showLatitudeLines })),
  
  startZoneAnimation: () => {
    if (get().isAnimating) return;
    set({ isAnimating: true, animationProgress: 0 });
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += 0.5;
      if (progress >= 100) {
        clearInterval(interval);
        set({ isAnimating: false, animationProgress: 100 });
      } else {
        const zoneIndex = Math.floor((progress / 100) * climateZones.length);
        const zone = climateZones[Math.min(zoneIndex, climateZones.length - 1)];
        set({ animationProgress: progress, selectedZone: zone });
      }
    }, 50);
  },
  
  resetAnimation: () => {
    set({ isAnimating: false, animationProgress: 0, selectedZone: null });
  }
}));
