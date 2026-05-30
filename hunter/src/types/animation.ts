export interface MotionTrack {
  nodeName: string;
  property: 'position' | 'rotation' | 'scale';
  times: number[];
  values: number[];
}

export interface MotionClip {
  name: string;
  duration: number;
  tracks: MotionTrack[];
  loop: boolean;
}

export interface AnimationBlend {
  fromClip: string;
  toClip: string;
  duration: number;
  startTime: number;
}

export type AnimationType = 
  | 'idle'
  | 'walk'
  | 'run'
  | 'stalk'
  | 'pounce'
  | 'bite'
  | 'flee'
  | 'graze'
  | 'death'
  | 'turn_left'
  | 'turn_right';

export const ANIMATION_CLIPS: Record<AnimationType, { duration: number; speed: number }> = {
  idle: { duration: 3.0, speed: 1.0 },
  walk: { duration: 1.5, speed: 1.0 },
  run: { duration: 0.8, speed: 1.2 },
  stalk: { duration: 2.0, speed: 0.8 },
  pounce: { duration: 1.0, speed: 1.5 },
  bite: { duration: 0.6, speed: 1.2 },
  flee: { duration: 0.7, speed: 1.3 },
  graze: { duration: 4.0, speed: 0.8 },
  death: { duration: 2.0, speed: 0.6 },
  turn_left: { duration: 0.8, speed: 1.0 },
  turn_right: { duration: 0.8, speed: 1.0 },
};

export interface SkeletonBone {
  name: string;
  parent: string | null;
  position: [number, number, number];
  rotation: [number, number, number, number];
  length: number;
}

export interface CreatureSkeleton {
  bones: SkeletonBone[];
  root: string;
}
