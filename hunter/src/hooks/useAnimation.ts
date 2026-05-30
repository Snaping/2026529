import { useRef, useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createQuadrupedSkeleton, createAnimationClip } from '../utils/animationUtils';
import type { AnimationType } from '../types/animation';
import { ANIMATION_CLIPS } from '../types/animation';

export function useAnimation(species: string, initialAnimation: AnimationType = 'idle') {
  const mixerRef = useRef<THREE.AnimationMixer | null>(null);
  const skeletonRef = useRef<{
    root: THREE.Bone;
    bones: THREE.Bone[];
    boneMap: Map<string, THREE.Bone>;
  } | null>(null);
  const actionsRef = useRef<Map<string, THREE.AnimationAction>>(new Map());
  const currentActionRef = useRef<THREE.AnimationAction | null>(null);

  const skeleton = useMemo(() => {
    if (!skeletonRef.current) {
      skeletonRef.current = createQuadrupedSkeleton();
    }
    return skeletonRef.current;
  }, []);

  const clips = useMemo(() => {
    const clipList: THREE.AnimationClip[] = [];
    const types: AnimationType[] = ['idle', 'walk', 'run', 'stalk', 'pounce', 'bite', 'flee', 'graze', 'death'];
    
    for (const type of types) {
      const clipInfo = ANIMATION_CLIPS[type];
      const clip = createAnimationClip(type, skeleton.boneMap, clipInfo.duration);
      clipList.push(clip);
    }
    
    return clipList;
  }, [skeleton]);

  const initMixer = (rootObject: THREE.Object3D) => {
    if (!mixerRef.current) {
      mixerRef.current = new THREE.AnimationMixer(rootObject);
      
      for (const clip of clips) {
        const action = mixerRef.current.clipAction(clip);
        actionsRef.current.set(clip.name, action);
        
        if (clip.name === 'pounce' || clip.name === 'bite' || clip.name === 'death') {
          action.setLoop(THREE.LoopOnce, 1);
          action.clampWhenFinished = true;
        } else {
          action.setLoop(THREE.LoopRepeat, Infinity);
        }
      }

      const initialAction = actionsRef.current.get(initialAnimation);
      if (initialAction) {
        initialAction.play();
        currentActionRef.current = initialAction;
      }
    }
    return mixerRef.current;
  };

  const playAnimation = (
    animationName: string,
    options: {
      blendDuration?: number;
      speed?: number;
      loop?: boolean;
    } = {}
  ) => {
    const { blendDuration = 0.3, speed = 1 } = options;
    const targetAction = actionsRef.current.get(animationName);
    
    if (!targetAction || !mixerRef.current) return;

    if (targetAction === currentActionRef.current) {
      targetAction.setEffectiveTimeScale(speed);
      return;
    }

    if (currentActionRef.current) {
      targetAction.reset();
      targetAction.setEffectiveTimeScale(speed);
      targetAction.setEffectiveWeight(1);
      targetAction.crossFadeFrom(currentActionRef.current, blendDuration, true);
      targetAction.play();
    } else {
      targetAction.play();
    }

    currentActionRef.current = targetAction;
  };

  const stopAnimation = () => {
    if (currentActionRef.current) {
      currentActionRef.current.stop();
      currentActionRef.current = null;
    }
  };

  const update = (delta: number) => {
    if (mixerRef.current) {
      mixerRef.current.update(delta);
    }
  };

  useEffect(() => {
    return () => {
      if (mixerRef.current) {
        mixerRef.current.stopAllAction();
        mixerRef.current = null;
      }
      actionsRef.current.clear();
    };
  }, []);

  return {
    skeleton,
    clips,
    initMixer,
    playAnimation,
    stopAnimation,
    update,
    mixer: mixerRef.current,
  };
}
