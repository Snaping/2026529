import { create } from "zustand";
import { Illusion, IllusionParameter } from "../illusions/types";

interface IllusionStore {
  currentIllusion: Illusion | null;
  params: Record<string, number>;
  isRevealed: boolean;
  setIllusion: (illusion: Illusion) => void;
  setParam: (key: string, value: number) => void;
  resetParams: () => void;
  toggleReveal: () => void;
}

export const useIllusionStore = create<IllusionStore>((set, get) => ({
  currentIllusion: null,
  params: {},
  isRevealed: false,

  setIllusion: (illusion: Illusion) => {
    const params: Record<string, number> = {};
    illusion.parameters.forEach((p: IllusionParameter) => {
      params[p.key] = p.default;
    });
    set({ currentIllusion: illusion, params, isRevealed: false });
  },

  setParam: (key: string, value: number) => {
    set((state) => ({ params: { ...state.params, [key]: value } }));
  },

  resetParams: () => {
    const illusion = get().currentIllusion;
    if (!illusion) return;
    const params: Record<string, number> = {};
    illusion.parameters.forEach((p: IllusionParameter) => {
      params[p.key] = p.default;
    });
    set({ params, isRevealed: false });
  },

  toggleReveal: () => {
    set((state) => ({ isRevealed: !state.isRevealed }));
  },
}));
