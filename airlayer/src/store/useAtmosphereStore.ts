import { create } from "zustand";
import type { AnimationState, LayerId } from "@/types";

interface AtmosphereStore extends AnimationState {
  setPlaying: (isPlaying: boolean) => void;
  setSpeed: (speed: number) => void;
  setCurrentAltitude: (altitude: number) => void;
  setSelectedLayer: (layerId: LayerId | null) => void;
  setShowDetailPanel: (show: boolean) => void;
  togglePlay: () => void;
  reset: () => void;
}

export const useAtmosphereStore = create<AtmosphereStore>((set) => ({
  isPlaying: true,
  speed: 1,
  currentAltitude: 0,
  selectedLayerId: null,
  showDetailPanel: false,

  setPlaying: (isPlaying) => set({ isPlaying }),
  setSpeed: (speed) => set({ speed }),
  setCurrentAltitude: (currentAltitude) => set({ currentAltitude }),
  setSelectedLayer: (selectedLayerId) => set({ selectedLayerId }),
  setShowDetailPanel: (showDetailPanel) => set({ showDetailPanel }),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),

  reset: () =>
    set({
      isPlaying: true,
      currentAltitude: 0,
      selectedLayerId: null,
      showDetailPanel: false,
    }),
}));
