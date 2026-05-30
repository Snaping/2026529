export type WallMaterial = 
  | 'concrete'
  | 'brick'
  | 'wood'
  | 'carpet'
  | 'foam'
  | 'curtain';

export interface RoomParams {
  roomSize: number;
  wallMaterial: WallMaterial;
  decayTime: number;
  wetDryMix: number;
  preDelay: number;
  diffusion: number;
}

export interface MaterialProperties {
  name: string;
  nameZh: string;
  absorption: { [key: string]: number };
  reflection: number;
  color: string;
  description: string;
}

export interface Reflection {
  time: number;
  amplitude: number;
  angle: number;
  order: number;
}

export interface FrequencyBand {
  freq: number;
  label: string;
}

export interface SpectrumData {
  dry: Float32Array;
  wet: Float32Array;
  frequencies: number[];
}

export interface SoundWave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  amplitude: number;
}

export interface ReflectionRay {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  opacity: number;
  color: string;
  progress: number;
}

export interface AudioState {
  isPlaying: boolean;
  impulseResponse: Float32Array | null;
  sampleRate: number;
}

export const FREQUENCY_BANDS: FrequencyBand[] = [
  { freq: 31.25, label: '31Hz' },
  { freq: 62.5, label: '63Hz' },
  { freq: 125, label: '125Hz' },
  { freq: 250, label: '250Hz' },
  { freq: 500, label: '500Hz' },
  { freq: 1000, label: '1kHz' },
  { freq: 2000, label: '2kHz' },
  { freq: 4000, label: '4kHz' },
  { freq: 8000, label: '8kHz' },
  { freq: 16000, label: '16kHz' },
];
