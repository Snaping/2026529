import { create } from 'zustand';
import { ColorMap, colorMaps } from '@/utils/colorMaps';
import { juliaPresets, defaultView, JuliaPreset } from '@/utils/presets';

interface JuliaState {
  cRe: number;
  cIm: number;
  maxIterations: number;
  centerX: number;
  centerY: number;
  zoom: number;
  colorMap: ColorMap;
  isAnimating: boolean;
  isPanelOpen: boolean;

  setCRe: (value: number) => void;
  setCIm: (value: number) => void;
  setMaxIterations: (value: number) => void;
  setCenterX: (value: number) => void;
  setCenterY: (value: number) => void;
  setZoom: (value: number) => void;
  setColorMap: (colorMap: ColorMap) => void;
  setIsAnimating: (value: boolean) => void;
  setIsPanelOpen: (value: boolean) => void;

  move: (dx: number, dy: number) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  resetView: () => void;
  loadPreset: (preset: JuliaPreset) => void;
}

export const useJuliaStore = create<JuliaState>((set, get) => ({
  cRe: juliaPresets[0].cRe,
  cIm: juliaPresets[0].cIm,
  maxIterations: 200,
  centerX: defaultView.centerX,
  centerY: defaultView.centerY,
  zoom: defaultView.zoom,
  colorMap: colorMaps[0],
  isAnimating: true,
  isPanelOpen: true,

  setCRe: (value) => set({ cRe: value }),
  setCIm: (value) => set({ cIm: value }),
  setMaxIterations: (value) => set({ maxIterations: value }),
  setCenterX: (value) => set({ centerX: value }),
  setCenterY: (value) => set({ centerY: value }),
  setZoom: (value) => set({ zoom: value }),
  setColorMap: (colorMap) => set({ colorMap }),
  setIsAnimating: (value) => set({ isAnimating: value }),
  setIsPanelOpen: (value) => set({ isPanelOpen: value }),

  move: (dx, dy) => {
    const { zoom, centerX, centerY } = get();
    const moveSpeed = 0.1 / zoom;
    set({
      centerX: centerX + dx * moveSpeed,
      centerY: centerY + dy * moveSpeed,
    });
  },

  zoomIn: () => {
    const { zoom } = get();
    set({ zoom: Math.min(zoom * 1.2, 1e14) });
  },

  zoomOut: () => {
    const { zoom } = get();
    set({ zoom: Math.max(zoom / 1.2, 0.1) });
  },

  resetView: () => {
    set({
      centerX: defaultView.centerX,
      centerY: defaultView.centerY,
      zoom: defaultView.zoom,
    });
  },

  loadPreset: (preset) => {
    set({
      cRe: preset.cRe,
      cIm: preset.cIm,
      centerX: preset.centerX,
      centerY: preset.centerY,
      zoom: preset.zoom,
    });
  },
}));
