import * as THREE from 'three';
import type { AnimationType } from '../types/animation';

export function createBone(
  name: string,
  parent: THREE.Bone | null,
  position: [number, number, number],
  rotation: [number, number, number] = [0, 0, 0]
): THREE.Bone {
  const bone = new THREE.Bone();
  bone.name = name;
  bone.position.set(position[0], position[1], position[2]);
  bone.rotation.set(rotation[0], rotation[1], rotation[2], 'XYZ');
  bone.quaternion.setFromEuler(bone.rotation);
  bone.updateMatrix();
  
  if (parent) {
    parent.add(bone);
  }
  
  return bone;
}

export function createQuadrupedSkeleton(): {
  root: THREE.Bone;
  bones: THREE.Bone[];
  boneMap: Map<string, THREE.Bone>;
} {
  const bones: THREE.Bone[] = [];
  const boneMap = new Map<string, THREE.Bone>();

  const root = createBone('root', null, [0, 1, 0]);
  bones.push(root);
  boneMap.set('root', root);

  const spine1 = createBone('spine1', root, [0.3, 0, 0]);
  bones.push(spine1);
  boneMap.set('spine1', spine1);

  const spine2 = createBone('spine2', spine1, [0.3, 0, 0]);
  bones.push(spine2);
  boneMap.set('spine2', spine2);

  const spine3 = createBone('spine3', spine2, [0.3, 0, 0]);
  bones.push(spine3);
  boneMap.set('spine3', spine3);

  const neck = createBone('neck', spine3, [0.4, 0.2, 0], [0, 0, 0.3]);
  bones.push(neck);
  boneMap.set('neck', neck);

  const head = createBone('head', neck, [0.35, 0, 0]);
  bones.push(head);
  boneMap.set('head', head);

  const jaw = createBone('jaw', head, [0.2, -0.1, 0], [0, 0, 0.1]);
  bones.push(jaw);
  boneMap.set('jaw', jaw);

  const tail1 = createBone('tail1', root, [-0.4, 0.1, 0], [0, 0, -0.2]);
  bones.push(tail1);
  boneMap.set('tail1', tail1);

  const tail2 = createBone('tail2', tail1, [-0.3, 0, 0], [0, 0, -0.3]);
  bones.push(tail2);
  boneMap.set('tail2', tail2);

  const tail3 = createBone('tail3', tail2, [-0.25, 0, 0], [0, 0, -0.3]);
  bones.push(tail3);
  boneMap.set('tail3', tail3);

  const shoulderL = createBone('shoulderL', spine3, [0.1, 0.1, 0.4]);
  bones.push(shoulderL);
  boneMap.set('shoulderL', shoulderL);

  const upperArmL = createBone('upperArmL', shoulderL, [0, -0.35, 0]);
  bones.push(upperArmL);
  boneMap.set('upperArmL', upperArmL);

  const lowerArmL = createBone('lowerArmL', upperArmL, [0, -0.35, 0]);
  bones.push(lowerArmL);
  boneMap.set('lowerArmL', lowerArmL);

  const pawL = createBone('pawL', lowerArmL, [0, -0.15, 0]);
  bones.push(pawL);
  boneMap.set('pawL', pawL);

  const shoulderR = createBone('shoulderR', spine3, [0.1, 0.1, -0.4]);
  bones.push(shoulderR);
  boneMap.set('shoulderR', shoulderR);

  const upperArmR = createBone('upperArmR', shoulderR, [0, -0.35, 0]);
  bones.push(upperArmR);
  boneMap.set('upperArmR', upperArmR);

  const lowerArmR = createBone('lowerArmR', upperArmR, [0, -0.35, 0]);
  bones.push(lowerArmR);
  boneMap.set('lowerArmR', lowerArmR);

  const pawR = createBone('pawR', lowerArmR, [0, -0.15, 0]);
  bones.push(pawR);
  boneMap.set('pawR', pawR);

  const hipL = createBone('hipL', root, [-0.1, 0.1, 0.4]);
  bones.push(hipL);
  boneMap.set('hipL', hipL);

  const upperLegL = createBone('upperLegL', hipL, [0, -0.4, 0]);
  bones.push(upperLegL);
  boneMap.set('upperLegL', upperLegL);

  const lowerLegL = createBone('lowerLegL', upperLegL, [0, -0.35, 0]);
  bones.push(lowerLegL);
  boneMap.set('lowerLegL', lowerLegL);

  const footL = createBone('footL', lowerLegL, [0, -0.15, 0]);
  bones.push(footL);
  boneMap.set('footL', footL);

  const hipR = createBone('hipR', root, [-0.1, 0.1, -0.4]);
  bones.push(hipR);
  boneMap.set('hipR', hipR);

  const upperLegR = createBone('upperLegR', hipR, [0, -0.4, 0]);
  bones.push(upperLegR);
  boneMap.set('upperLegR', upperLegR);

  const lowerLegR = createBone('lowerLegR', upperLegR, [0, -0.35, 0]);
  bones.push(lowerLegR);
  boneMap.set('lowerLegR', lowerLegR);

  const footR = createBone('footR', lowerLegR, [0, -0.15, 0]);
  bones.push(footR);
  boneMap.set('footR', footR);

  return { root, bones, boneMap };
}

export function createAnimationClip(
  type: AnimationType,
  boneMap: Map<string, THREE.Bone>,
  duration: number
): THREE.AnimationClip {
  const tracks: THREE.KeyframeTrack[] = [];
  const numKeyframes = Math.ceil(duration * 30);
  const times: number[] = [];
  
  for (let i = 0; i < numKeyframes; i++) {
    times.push((i / (numKeyframes - 1)) * duration);
  }

  const createTrack = (boneName: string, property: 'position' | 'rotation' | 'scale', values: number[][]) => {
    const flatValues: number[] = [];
    
    for (const val of values) {
      flatValues.push(...val);
    }

    const trackProperty = property === 'rotation' ? 'quaternion' : property;
    const trackClass = property === 'position' || property === 'scale' ? THREE.VectorKeyframeTrack :
                      THREE.QuaternionKeyframeTrack;
    
    tracks.push(new trackClass(`${boneName}.${trackProperty}`, times, flatValues));
  };

  const generateIdleAnimation = () => {
    const headRotation: number[][] = [];
    const spineRotation: number[][] = [];
    const tailRotation: number[][] = [];
    const breathOffset: number[][] = [];

    for (let i = 0; i < numKeyframes; i++) {
      const t = times[i] / duration;
      const phase = t * Math.PI * 2;
      
      headRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(
          Math.sin(phase * 1.5) * 0.1,
          Math.cos(phase * 1.2) * 0.1,
          Math.sin(phase * 0.8) * 0.05
        )).toArray());
      
      spineRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(
          Math.sin(phase * 2) * 0.03,
          0,
          Math.sin(phase * 2) * 0.02
        )).toArray());
      
      tailRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(
          0,
          Math.sin(phase * 3) * 0.2,
          Math.sin(phase * 1.5) * 0.1
        )).toArray());
      
      breathOffset.push([0, Math.sin(phase * 2) * 0.02, 0]);
    }

    createTrack('head', 'rotation', headRotation);
    createTrack('spine2', 'rotation', spineRotation);
    createTrack('tail1', 'rotation', tailRotation);
    createTrack('root', 'position', breathOffset);
  };

  const generateWalkAnimation = () => {
    const legData: { [key: string]: number[][] } = {};
    const legs = ['upperArmL', 'lowerArmL', 'pawL', 'upperArmR', 'lowerArmR', 'pawR',
                  'upperLegL', 'lowerLegL', 'footL', 'upperLegR', 'lowerLegR', 'footR'];
    
    const phaseOffsets: { [key: string]: number } = {
      upperArmL: 0, lowerArmL: 0, pawL: 0,
      upperArmR: Math.PI, lowerArmR: Math.PI, pawR: Math.PI,
      upperLegL: Math.PI, lowerLegL: Math.PI, footL: Math.PI,
      upperLegR: 0, lowerLegR: 0, footR: 0,
    };

    for (const leg of legs) {
      legData[leg] = [];
    }

    const spineRotation: number[][] = [];
    const rootOffset: number[][] = [];
    const headRotation: number[][] = [];

    for (let i = 0; i < numKeyframes; i++) {
      const t = times[i] / duration;
      const phase = t * Math.PI * 2;

      for (const leg of legs) {
        const offset = phaseOffsets[leg];
        const legPhase = phase + offset;
        const isFront = leg.includes('Arm') || leg.includes('paw');
        const isLower = leg.includes('lower') || leg.includes('paw') || leg.includes('foot');
        
        let angle = 0;
        if (isLower) {
          angle = Math.max(0, Math.sin(legPhase)) * 0.8;
        } else {
          angle = Math.sin(legPhase) * 0.6;
        }
        
        const rot = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(0, 0, angle)).toArray();
        legData[leg].push(rot);
      }

      const spineY = Math.sin(phase * 2) * 0.08;
      rootOffset.push([0, spineY, 0]);

      spineRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0, Math.sin(phase) * 0.1, 0)).toArray());

      headRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(
          -Math.sin(phase * 2) * 0.05,
          -Math.sin(phase) * 0.05,
          0
        )).toArray());
    }

    for (const leg of legs) {
      createTrack(leg, 'rotation', legData[leg]);
    }
    createTrack('root', 'position', rootOffset);
    createTrack('spine3', 'rotation', spineRotation);
    createTrack('head', 'rotation', headRotation);
  };

  const generateRunAnimation = () => {
    const legData: { [key: string]: number[][] } = {};
    const legs = ['upperArmL', 'lowerArmL', 'pawL', 'upperArmR', 'lowerArmR', 'pawR',
                  'upperLegL', 'lowerLegL', 'footL', 'upperLegR', 'lowerLegR', 'footR'];
    
    const phaseOffsets: { [key: string]: number } = {
      upperArmL: 0, lowerArmL: 0, pawL: 0,
      upperArmR: Math.PI * 1.2, lowerArmR: Math.PI * 1.2, pawR: Math.PI * 1.2,
      upperLegL: Math.PI * 1.2, lowerLegL: Math.PI * 1.2, footL: Math.PI * 1.2,
      upperLegR: 0, lowerLegR: 0, footR: 0,
    };

    for (const leg of legs) {
      legData[leg] = [];
    }

    const spineRotation: number[][] = [];
    const rootOffset: number[][] = [];
    const tailRotation: number[][] = [];

    for (let i = 0; i < numKeyframes; i++) {
      const t = times[i] / duration;
      const phase = t * Math.PI * 2;

      for (const leg of legs) {
        const offset = phaseOffsets[leg];
        const legPhase = phase + offset;
        const isLower = leg.includes('lower') || leg.includes('paw') || leg.includes('foot');
        
        let angle = 0;
        if (isLower) {
          angle = Math.max(0, Math.sin(legPhase)) * 1.2;
        } else {
          angle = Math.sin(legPhase) * 0.9;
        }
        
        const rot = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(0, 0, angle)).toArray();
        legData[leg].push(rot);
      }

      const spineY = Math.sin(phase * 2) * 0.15;
      rootOffset.push([0, spineY, 0]);

      spineRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(Math.sin(phase) * 0.15, Math.sin(phase) * 0.2, 0)).toArray());

      tailRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(
          0,
          Math.sin(phase * 2) * 0.3,
          -Math.abs(Math.sin(phase)) * 0.3
        )).toArray());
    }

    for (const leg of legs) {
      createTrack(leg, 'rotation', legData[leg]);
    }
    createTrack('root', 'position', rootOffset);
    createTrack('spine3', 'rotation', spineRotation);
    createTrack('tail1', 'rotation', tailRotation);
  };

  const generateStalkAnimation = () => {
    const legData: { [key: string]: number[][] } = {};
    const legs = ['upperArmL', 'lowerArmL', 'pawL', 'upperArmR', 'lowerArmR', 'pawR',
                  'upperLegL', 'lowerLegL', 'footL', 'upperLegR', 'lowerLegR', 'footR'];
    
    const phaseOffsets: { [key: string]: number } = {
      upperArmL: 0, lowerArmL: 0, pawL: 0,
      upperArmR: Math.PI, lowerArmR: Math.PI, pawR: Math.PI,
      upperLegL: Math.PI, lowerLegL: Math.PI, footL: Math.PI,
      upperLegR: 0, lowerLegR: 0, footR: 0,
    };

    for (const leg of legs) {
      legData[leg] = [];
    }

    const headRotation: number[][] = [];
    const rootOffset: number[][] = [];

    for (let i = 0; i < numKeyframes; i++) {
      const t = times[i] / duration;
      const phase = t * Math.PI * 2;

      for (const leg of legs) {
        const offset = phaseOffsets[leg];
        const legPhase = phase + offset;
        const isLower = leg.includes('lower') || leg.includes('paw') || leg.includes('foot');
        
        let angle = 0;
        if (isLower) {
          angle = Math.max(0, Math.sin(legPhase)) * 0.4;
        } else {
          angle = Math.sin(legPhase) * 0.3;
        }
        
        const rot = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(0, 0, angle)).toArray();
        legData[leg].push(rot);
      }

      rootOffset.push([0, -0.1 + Math.sin(phase * 2) * 0.02, 0]);

      headRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0.1, 0, 0)).toArray());
    }

    for (const leg of legs) {
      createTrack(leg, 'rotation', legData[leg]);
    }
    createTrack('root', 'position', rootOffset);
    createTrack('head', 'rotation', headRotation);
  };

  const generatePounceAnimation = () => {
    const legData: { [key: string]: number[][] } = {};
    const legs = ['upperArmL', 'lowerArmL', 'pawL', 'upperArmR', 'lowerArmR', 'pawR',
                  'upperLegL', 'lowerLegL', 'footL', 'upperLegR', 'lowerLegR', 'footR'];

    for (const leg of legs) {
      legData[leg] = [];
    }

    const bodyPosition: number[][] = [];
    const bodyRotation: number[][] = [];
    const headRotation: number[][] = [];
    const mouthRotation: number[][] = [];
    const tailRotation: number[][] = [];

    for (let i = 0; i < numKeyframes; i++) {
      const t = times[i] / duration;
      
      const jumpPhase = t < 0.3 ? t / 0.3 : (t < 0.7 ? 1 : (1 - t) / 0.3);
      const jumpHeight = Math.sin(jumpPhase * Math.PI) * 2;
      const forward = t * 4;
      
      bodyPosition.push([forward, jumpHeight, 0]);

      const bodyAngle = t < 0.3 ? -0.3 * (t / 0.3) : (t < 0.7 ? -0.3 + (t - 0.3) / 0.4 * 0.6 : 0.3 - (t - 0.7) / 0.3 * 0.3);
      bodyRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0, 0, bodyAngle)).toArray());

      for (const leg of legs) {
        const isFront = leg.includes('Arm') || leg.includes('paw');
        const isLower = leg.includes('lower') || leg.includes('paw') || leg.includes('foot');
        
        let angle = 0;
        if (t < 0.2) {
          angle = isFront ? 0.5 * (t / 0.2) : -0.8 * (t / 0.2);
        } else if (t < 0.5) {
          angle = isFront ? -1.0 + (t - 0.2) / 0.3 * 2 : 0.5 - (t - 0.2) / 0.3 * 1.5;
        } else if (t < 0.8) {
          angle = isFront ? 1.0 - (t - 0.5) / 0.3 * 1.5 : -1.0 + (t - 0.5) / 0.3 * 1.5;
        } else {
          angle = isFront ? -0.5 + (t - 0.8) / 0.2 * 0.5 : 0.5 - (t - 0.8) / 0.2 * 0.5;
        }
        
        if (isLower) angle = Math.max(0, angle);
        
        const rot = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(0, 0, angle)).toArray();
        legData[leg].push(rot);
      }

      headRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0.3 * jumpPhase, 0, 0)).toArray());

      mouthRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0, 0, Math.max(0, (t - 0.3) / 0.4) * 0.5)).toArray());

      tailRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0, 0, -0.5 + jumpPhase * 0.8)).toArray());
    }

    for (const leg of legs) {
      createTrack(leg, 'rotation', legData[leg]);
    }
    createTrack('root', 'position', bodyPosition);
    createTrack('root', 'rotation', bodyRotation);
    createTrack('head', 'rotation', headRotation);
    createTrack('jaw', 'rotation', mouthRotation);
    createTrack('tail1', 'rotation', tailRotation);
  };

  const generateBiteAnimation = () => {
    const headRotation: number[][] = [];
    const mouthRotation: number[][] = [];
    const bodyRotation: number[][] = [];

    for (let i = 0; i < numKeyframes; i++) {
      const t = times[i] / duration;
      
      const bitePhase = t < 0.3 ? t / 0.3 : (1 - (t - 0.3) / 0.7);
      
      headRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(bitePhase * 0.5, 0, 0)).toArray());
      
      mouthRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0, 0, bitePhase * 0.8)).toArray());

      bodyRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(0, 0, bitePhase * 0.2)).toArray());
    }

    createTrack('head', 'rotation', headRotation);
    createTrack('jaw', 'rotation', mouthRotation);
    createTrack('spine3', 'rotation', bodyRotation);
  };

  const generateDeathAnimation = () => {
    const bodyRotation: number[][] = [];
    const bodyPosition: number[][] = [];
    const headRotation: number[][] = [];
    const legRotation: { [key: string]: number[][] } = {};
    const legs = ['upperArmL', 'lowerArmL', 'upperArmR', 'lowerArmR',
                  'upperLegL', 'lowerLegL', 'upperLegR', 'lowerLegR'];
    
    for (const leg of legs) {
      legRotation[leg] = [];
    }

    for (let i = 0; i < numKeyframes; i++) {
      const t = times[i] / duration;
      const fallT = Math.min(1, t * 2);
      const settleT = Math.max(0, t - 0.5) * 2;

      bodyRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(
          Math.sin(t * Math.PI * 4) * 0.1 * (1 - t),
          0,
          fallT * Math.PI / 2.5
        )).toArray());

      bodyPosition.push([0, 1 - fallT * 0.8 + Math.sin(t * Math.PI * 8) * 0.05 * (1 - t), 0]);

      headRotation.push(new THREE.Quaternion()
        .setFromEuler(new THREE.Euler(
          -settleT * 0.3,
          0,
          settleT * 0.2 + Math.sin(t * Math.PI * 6) * 0.1 * (1 - t)
        )).toArray());

      for (const leg of legs) {
        const rot = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(
            0,
            0,
            Math.sin(t * Math.PI * 3) * 0.3 * (1 - t) + settleT * 0.5
          )).toArray();
        legRotation[leg].push(rot);
      }
    }

    createTrack('root', 'rotation', bodyRotation);
    createTrack('root', 'position', bodyPosition);
    createTrack('head', 'rotation', headRotation);
    for (const leg of legs) {
      createTrack(leg, 'rotation', legRotation[leg]);
    }
  };

  switch (type) {
    case 'idle':
      generateIdleAnimation();
      break;
    case 'walk':
    case 'graze':
      generateWalkAnimation();
      break;
    case 'run':
    case 'flee':
      generateRunAnimation();
      break;
    case 'stalk':
      generateStalkAnimation();
      break;
    case 'pounce':
      generatePounceAnimation();
      break;
    case 'bite':
      generateBiteAnimation();
      break;
    case 'death':
      generateDeathAnimation();
      break;
    default:
      generateIdleAnimation();
  }

  return new THREE.AnimationClip(type, duration, tracks);
}

export function slerp(q1: THREE.Quaternion, q2: THREE.Quaternion, t: number): THREE.Quaternion {
  return q1.clone().slerp(q2, t);
}

export function nlerp(v1: THREE.Vector3, v2: THREE.Vector3, t: number): THREE.Vector3 {
  return v1.clone().lerp(v2, t);
}
