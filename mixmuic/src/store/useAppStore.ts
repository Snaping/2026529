import { create } from 'zustand';
import { RoomParams, WallMaterial, FREQUENCY_BANDS } from '@/types/audio';
import { generateImpulseResponse, calculateFrequencyResponse, generateTestSignal, calculateSpectrum, simulateConvolution } from '@/utils/reverbAlgorithms';

interface AppState {
  roomParams: RoomParams;
  sampleRate: number;
  impulseResponse: Float32Array | null;
  drySpectrum: Float32Array | null;
  wetSpectrum: Float32Array | null;
  frequencyResponse: { freq: number; db: number }[];
  frequencies: number[];
  isPlaying: boolean;
  animationTime: number;
  showDirectSound: boolean;
  showEarlyReflections: boolean;
  showLateReverb: boolean;
  _updateTimeout: number | null;
  
  setRoomSize: (value: number) => void;
  setWallMaterial: (value: WallMaterial) => void;
  setDecayTime: (value: number) => void;
  setWetDryMix: (value: number) => void;
  setPreDelay: (value: number) => void;
  setDiffusion: (value: number) => void;
  togglePlay: () => void;
  setAnimationTime: (time: number) => void;
  _triggerUpdate: () => void;
  updateImpulseResponse: () => void;
  toggleDirectSound: () => void;
  toggleEarlyReflections: () => void;
  toggleLateReverb: () => void;
  resetAnimation: () => void;
}

const defaultParams: RoomParams = {
  roomSize: 5,
  wallMaterial: 'brick',
  decayTime: 2.0,
  wetDryMix: 50,
  preDelay: 20,
  diffusion: 70,
};

const SAMPLE_RATE = 44100;
const UPDATE_DEBOUNCE = 100;

export const useAppStore = create<AppState>((set, get) => {
  const initialFrequencies = FREQUENCY_BANDS.map(b => b.freq);
  
  return {
    roomParams: defaultParams,
    sampleRate: SAMPLE_RATE,
    impulseResponse: null,
    drySpectrum: null,
    wetSpectrum: null,
    frequencyResponse: [],
    frequencies: initialFrequencies,
    isPlaying: false,
    animationTime: 0,
    showDirectSound: true,
    showEarlyReflections: true,
    showLateReverb: true,
    _updateTimeout: null,
    
    _triggerUpdate: () => {
      const state = get();
      if (state._updateTimeout) {
        window.clearTimeout(state._updateTimeout);
      }
      const timeout = window.setTimeout(() => {
        get().updateImpulseResponse();
      }, UPDATE_DEBOUNCE);
      set({ _updateTimeout: timeout });
    },
    
    setRoomSize: (value: number) => {
      set(state => ({
        roomParams: { ...state.roomParams, roomSize: value }
      }));
      get()._triggerUpdate();
    },
    
    setWallMaterial: (value: WallMaterial) => {
      set(state => ({
        roomParams: { ...state.roomParams, wallMaterial: value }
      }));
      get()._triggerUpdate();
    },
    
    setDecayTime: (value: number) => {
      set(state => ({
        roomParams: { ...state.roomParams, decayTime: value }
      }));
      get()._triggerUpdate();
    },
    
    setWetDryMix: (value: number) => {
      set(state => ({
        roomParams: { ...state.roomParams, wetDryMix: value }
      }));
    },
    
    setPreDelay: (value: number) => {
      set(state => ({
        roomParams: { ...state.roomParams, preDelay: value }
      }));
      get()._triggerUpdate();
    },
    
    setDiffusion: (value: number) => {
      set(state => ({
        roomParams: { ...state.roomParams, diffusion: value }
      }));
      get()._triggerUpdate();
    },
    
    togglePlay: () => {
      set(state => ({ isPlaying: !state.isPlaying }));
    },
    
    setAnimationTime: (time: number) => {
      set({ animationTime: time });
    },
    
    resetAnimation: () => {
      set({ animationTime: 0 });
    },
    
    updateImpulseResponse: () => {
      const { roomParams, sampleRate, frequencies } = get();
      
      const maxIrLength = Math.min(3 * sampleRate, Math.floor(roomParams.decayTime * sampleRate * 1.2));
      const ir = generateImpulseResponse(roomParams, sampleRate);
      const trimmedIr = ir.slice(0, Math.min(ir.length, maxIrLength));
      
      const testSignal = generateTestSignal('sawtooth', 220, 0.3, sampleRate);
      const { magnitudes: drySpec } = calculateSpectrum(testSignal, 1024, sampleRate);
      
      const wetSignal = simulateConvolution(testSignal, trimmedIr, sampleRate);
      const { magnitudes: wetSpec } = calculateSpectrum(wetSignal, 1024, sampleRate);
      
      const freqResp = calculateFrequencyResponse(trimmedIr, frequencies, sampleRate);
      
      set({
        impulseResponse: trimmedIr,
        drySpectrum: drySpec,
        wetSpectrum: wetSpec,
        frequencyResponse: freqResp,
      });
    },
    
    toggleDirectSound: () => {
      set(state => ({ showDirectSound: !state.showDirectSound }));
    },
    
    toggleEarlyReflections: () => {
      set(state => ({ showEarlyReflections: !state.showEarlyReflections }));
    },
    
    toggleLateReverb: () => {
      set(state => ({ showLateReverb: !state.showLateReverb }));
    },
  };
});
