import { create } from "zustand";
import { Viewport, DEFAULT_VIEWPORT, calculateAdaptiveIterations } from "@/utils/mandelbrot";
import { colorSchemes, ColorScheme } from "@/utils/colorSchemes";
import { EasingFunction, easeInOutCubic } from "@/utils/easing";

interface AnimationState {
  isAnimating: boolean;
  startViewport: Viewport | null;
  targetViewport: Viewport | null;
  startTime: number;
  duration: number;
  easing: EasingFunction;
}

interface FractalState {
  viewport: Viewport;
  colorScheme: ColorScheme;
  animation: AnimationState;
  isAutoRoaming: boolean;
  autoRoamSpeed: number;
  isPaused: boolean;
  showCrosshair: boolean;
  fps: number;
  renderQuality: number;
  zoomSpeed: number;
  
  setViewport: (viewport: Partial<Viewport>) => void;
  resetViewport: () => void;
  setColorScheme: (name: string) => void;
  setAutoRoaming: (enabled: boolean) => void;
  setAutoRoamSpeed: (speed: number) => void;
  setPaused: (paused: boolean) => void;
  setShowCrosshair: (show: boolean) => void;
  setFPS: (fps: number) => void;
  setRenderQuality: (quality: number) => void;
  setZoomSpeed: (speed: number) => void;
  
  startAnimation: (
    target: Partial<Viewport>,
    duration?: number,
    easing?: EasingFunction
  ) => void;
  updateAnimation: (currentTime: number) => boolean;
  stopAnimation: () => void;
  
  zoomTo: (screenX: number, screenY: number, width: number, height: number, factor: number) => void;
  panBy: (dx: number, dy: number, width: number, height: number) => void;
}

export const useFractalStore = create<FractalState>((set, get) => ({
  viewport: { ...DEFAULT_VIEWPORT },
  colorScheme: colorSchemes[0],
  animation: {
    isAnimating: false,
    startViewport: null,
    targetViewport: null,
    startTime: 0,
    duration: 2000,
    easing: easeInOutCubic,
  },
  isAutoRoaming: false,
  autoRoamSpeed: 1,
  isPaused: false,
  showCrosshair: true,
  fps: 0,
  renderQuality: 1,
  zoomSpeed: 1.5,

  setViewport: (newViewport) =>
    set((state) => ({
      viewport: { ...state.viewport, ...newViewport },
    })),

  resetViewport: () =>
    set(() => ({
      viewport: { ...DEFAULT_VIEWPORT },
      animation: {
        isAnimating: false,
        startViewport: null,
        targetViewport: null,
        startTime: 0,
        duration: 2000,
        easing: easeInOutCubic,
      },
    })),

  setColorScheme: (name) => {
    const scheme = colorSchemes.find((s) => s.name === name) || colorSchemes[0];
    set({ colorScheme: scheme });
  },

  setAutoRoaming: (enabled) => set({ isAutoRoaming: enabled }),
  setAutoRoamSpeed: (speed) => set({ autoRoamSpeed: speed }),
  setPaused: (paused) => set({ isPaused: paused }),
  setShowCrosshair: (show) => set({ showCrosshair: show }),
  setFPS: (fps) => set({ fps }),
  setRenderQuality: (quality) => set({ renderQuality: quality }),
  setZoomSpeed: (speed) => set({ zoomSpeed: speed }),

  startAnimation: (target, duration = 2000, easing = easeInOutCubic) => {
    const { viewport } = get();
    const targetViewport = { ...viewport, ...target };
    targetViewport.iterationCount = calculateAdaptiveIterations(targetViewport.zoom, 100);

    set({
      animation: {
        isAnimating: true,
        startViewport: { ...viewport },
        targetViewport,
        startTime: performance.now(),
        duration,
        easing,
      },
    });
  },

  updateAnimation: (currentTime: number) => {
    const { animation, viewport } = get();
    if (!animation.isAnimating || !animation.startViewport || !animation.targetViewport) {
      return false;
    }

    const elapsed = currentTime - animation.startTime;
    const progress = Math.min(elapsed / animation.duration, 1);
    const easedProgress = animation.easing(progress);

    const logStartZoom = Math.log(animation.startViewport.zoom);
    const logEndZoom = Math.log(animation.targetViewport.zoom);
    const interpolatedZoom = Math.exp(logStartZoom + (logEndZoom - logStartZoom) * easedProgress);

    const newViewport: Viewport = {
      centerX: animation.startViewport.centerX + (animation.targetViewport.centerX - animation.startViewport.centerX) * easedProgress,
      centerY: animation.startViewport.centerY + (animation.targetViewport.centerY - animation.startViewport.centerY) * easedProgress,
      zoom: interpolatedZoom,
      iterationCount: Math.floor(animation.startViewport.iterationCount + (animation.targetViewport.iterationCount - animation.startViewport.iterationCount) * easedProgress),
    };

    set({ viewport: newViewport });

    if (progress >= 1) {
      set({
        animation: {
          ...animation,
          isAnimating: false,
        },
      });
      return false;
    }

    return true;
  },

  stopAnimation: () =>
    set((state) => ({
      animation: {
        ...state.animation,
        isAnimating: false,
      },
    })),

  zoomTo: (screenX, screenY, width, height, factor) => {
    const { viewport, zoomSpeed } = get();
    const aspectRatio = width / height;
    const scale = 3 / (viewport.zoom * Math.min(aspectRatio, 1));
    const viewWidth = scale * aspectRatio;
    const viewHeight = scale;

    const newCenterX = viewport.centerX + (screenX / width - 0.5) * viewWidth * (1 - 1 / factor);
    const newCenterY = viewport.centerY + (screenY / height - 0.5) * viewHeight * (1 - 1 / factor);
    const newZoom = viewport.zoom * factor;

    set((state) => ({
      viewport: {
        ...state.viewport,
        centerX: newCenterX,
        centerY: newCenterY,
        zoom: newZoom,
        iterationCount: calculateAdaptiveIterations(newZoom, 100),
      },
    }));
  },

  panBy: (dx, dy, width, height) => {
    const { viewport } = get();
    const aspectRatio = width / height;
    const scale = 3 / (viewport.zoom * Math.min(aspectRatio, 1));
    const viewWidth = scale * aspectRatio;
    const viewHeight = scale;

    set((state) => ({
      viewport: {
        ...state.viewport,
        centerX: state.viewport.centerX - (dx / width) * viewWidth,
        centerY: state.viewport.centerY - (dy / height) * viewHeight,
      },
    }));
  },
}));
