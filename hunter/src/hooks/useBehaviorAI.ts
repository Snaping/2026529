import { useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { useSceneStore } from '../store/sceneStore';
import type { CreatureState, CreatureBehavior, HuntPhase } from '../types/scene';
import { getTerrainHeight } from '../utils/procedural';

interface AIState {
  currentBehavior: CreatureBehavior;
  targetPosition: THREE.Vector3 | null;
  lastBehaviorChange: number;
  behaviorTimer: number;
  detectedPredator: string | null;
  detectedPrey: string | null;
  path: THREE.Vector3[];
  currentPathIndex: number;
}

export function useBehaviorAI(creatureId: string) {
  const aiStateRef = useRef<AIState>({
    currentBehavior: 'idle',
    targetPosition: null,
    lastBehaviorChange: 0,
    behaviorTimer: 0,
    detectedPredator: null,
    detectedPrey: null,
    path: [],
    currentPathIndex: 0,
  });

  const positionRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const rotationRef = useRef<THREE.Quaternion>(new THREE.Quaternion());
  const velocityRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const targetRotationRef = useRef<THREE.Quaternion>(new THREE.Quaternion());
  const lastBehaviorRef = useRef<CreatureBehavior>('idle');
  const lastAnimRef = useRef<string>('idle');

  const creature = useSceneStore((state) =>
    state.creatures.find((c) => c.id === creatureId)
  );
  const allCreatures = useSceneStore((state) => state.creatures);
  const updateCreature = useSceneStore((state) => state.updateCreature);
  const isPlaying = useSceneStore((state) => state.isPlaying);
  const timeScale = useSceneStore((state) => state.timeScale);
  const huntPhase = useSceneStore((state) => state.huntPhase);
  const setHuntPhase = useSceneStore((state) => state.setHuntPhase);
  const setHuntSuccess = useSceneStore((state) => state.setHuntSuccess);

  useEffect(() => {
    if (creature) {
      positionRef.current.set(...creature.position);
      rotationRef.current.set(...creature.rotation);
      aiStateRef.current.currentBehavior = creature.behavior;
      lastBehaviorRef.current = creature.behavior;
      lastAnimRef.current = creature.animation.current;
    }
  }, [creature?.id]);

  const getDistance = (a: [number, number, number], b: [number, number, number]): number => {
    const dx = a[0] - b[0];
    const dz = a[2] - b[2];
    return Math.sqrt(dx * dx + dz * dz);
  };

  const findNearestCreature = (
    currentPos: [number, number, number],
    species: string[],
    maxDistance: number
  ): CreatureState | null => {
    let nearest: CreatureState | null = null;
    let nearestDist = Infinity;

    for (const c of allCreatures) {
      if (c.id === creatureId || !species.includes(c.species) || c.health <= 0) continue;
      const dist = getDistance(currentPos, c.position);
      if (dist < maxDistance && dist < nearestDist) {
        nearest = c;
        nearestDist = dist;
      }
    }
    return nearest;
  };

  const lookAtTarget = useCallback((targetX: number, targetZ: number) => {
    const dx = targetX - positionRef.current.x;
    const dz = targetZ - positionRef.current.z;
    const angle = Math.atan2(dx, dz);
    const euler = new THREE.Euler(0, angle, 0);
    targetRotationRef.current.setFromEuler(euler);
  }, []);

  const moveTowards = useCallback((targetX: number, targetZ: number, speed: number, delta: number) => {
    const dx = targetX - positionRef.current.x;
    const dz = targetZ - positionRef.current.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist < 0.1) return true;

    const moveSpeed = speed * delta * timeScale;
    const moveX = (dx / dist) * Math.min(moveSpeed, dist);
    const moveZ = (dz / dist) * Math.min(moveSpeed, dist);

    positionRef.current.x += moveX;
    positionRef.current.z += moveZ;
    positionRef.current.y = getTerrainHeight(positionRef.current.x, positionRef.current.z);

    lookAtTarget(targetX, targetZ);
    return false;
  }, [lookAtTarget, timeScale]);

  const wander = useCallback((delta: number) => {
    const state = aiStateRef.current;
    state.behaviorTimer -= delta;

    if (state.behaviorTimer <= 0 || !state.targetPosition) {
      const wanderRadius = 5;
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * wanderRadius;
      state.targetPosition = new THREE.Vector3(
        positionRef.current.x + Math.cos(angle) * dist,
        0,
        positionRef.current.z + Math.sin(angle) * dist
      );
      state.behaviorTimer = 3 + Math.random() * 4;
    }

    if (state.targetPosition) {
      moveTowards(state.targetPosition.x, state.targetPosition.z, 0.8, delta);
    }
  }, [moveTowards]);

  const stalk = useCallback((targetPos: [number, number, number], delta: number) => {
    const dist = getDistance(
      [positionRef.current.x, positionRef.current.y, positionRef.current.z],
      targetPos
    );

    if (dist < 4) {
      return 'close';
    }

    const approachSpeed = 1.2;
    moveTowards(targetPos[0], targetPos[2], approachSpeed, delta);
    return dist < 8 ? 'near' : 'far';
  }, [moveTowards]);

  const chase = useCallback((targetPos: [number, number, number], delta: number) => {
    const dist = getDistance(
      [positionRef.current.x, positionRef.current.y, positionRef.current.z],
      targetPos
    );

    if (dist < 2.5) {
      return 'caught';
    }
    if (dist > 20) {
      return 'lost';
    }

    const chaseSpeed = 5;
    moveTowards(targetPos[0], targetPos[2], chaseSpeed, delta);
    return 'chasing';
  }, [moveTowards]);

  const flee = useCallback((predatorPos: [number, number, number], delta: number) => {
    const dx = positionRef.current.x - predatorPos[0];
    const dz = positionRef.current.z - predatorPos[2];
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (dist > 30) {
      return 'safe';
    }

    const fleeSpeed = 6;
    const fleeX = positionRef.current.x + (dx / dist) * 10;
    const fleeZ = positionRef.current.z + (dz / dist) * 10;
    moveTowards(fleeX, fleeZ, fleeSpeed, delta);
    return 'fleeing';
  }, [moveTowards]);

  const graze = useCallback((delta: number) => {
    const state = aiStateRef.current;
    state.behaviorTimer -= delta;

    if (state.behaviorTimer <= 0) {
      if (Math.random() < 0.3) {
        state.behaviorTimer = 4 + Math.random() * 4;
      } else {
        const angle = Math.random() * Math.PI * 2;
        state.targetPosition = new THREE.Vector3(
          positionRef.current.x + Math.cos(angle) * 3,
          0,
          positionRef.current.z + Math.sin(angle) * 3
        );
        state.behaviorTimer = 2 + Math.random() * 2;
      }
    }

    if (state.targetPosition && state.behaviorTimer < 3) {
      moveTowards(state.targetPosition.x, state.targetPosition.z, 0.5, delta);
    }
  }, [moveTowards]);

  const update = useCallback((delta: number, globalTime: number) => {
    if (!creature || !isPlaying || creature.health <= 0) return;

    const state = aiStateRef.current;
    const pos: [number, number, number] = [
      positionRef.current.x,
      positionRef.current.y,
      positionRef.current.z,
    ];

    const species = creature.species;
    let newBehavior: CreatureBehavior = state.currentBehavior;
    let animationType = state.currentBehavior;

    if (species === 'smilodon') {
      const preySpecies = ['horse', 'wolf'];
      const prey = findNearestCreature(pos, preySpecies, 25);

      if (huntPhase === 'setup' && prey) {
        setHuntPhase('stalking');
      }

      if (huntPhase === 'stalking' && prey) {
        newBehavior = 'stalk';
        animationType = 'stalk';
        state.detectedPrey = prey.id;

        const stalkResult = stalk(prey.position, delta);

        if (stalkResult === 'close') {
          setHuntPhase('chase');
        }
      } else if (huntPhase === 'chase' && state.detectedPrey) {
        const preyCreature = allCreatures.find((c) => c.id === state.detectedPrey);
        if (preyCreature && preyCreature.health > 0) {
          newBehavior = 'run';
          animationType = 'run';

          const chaseResult = chase(preyCreature.position, delta);

          if (chaseResult === 'caught') {
            setHuntPhase('confrontation');
          } else if (chaseResult === 'lost') {
            state.detectedPrey = null;
            setHuntPhase('conclusion');
            setHuntSuccess(false);
          }
        } else {
          state.detectedPrey = null;
          setHuntPhase('conclusion');
          setHuntSuccess(true);
        }
      } else if (huntPhase === 'confrontation' && state.detectedPrey) {
        const preyCreature = allCreatures.find((c) => c.id === state.detectedPrey);
        if (preyCreature) {
          newBehavior = 'bite';
          animationType = 'bite';

          const damage = 50 * delta * timeScale;
          const newHealth = Math.max(0, preyCreature.health - damage);
          updateCreature(preyCreature.id, { health: newHealth });

          if (newHealth <= 0) {
            updateCreature(preyCreature.id, { behavior: 'death' });
            setHuntPhase('conclusion');
            setHuntSuccess(true);
          }
        }
      } else if (huntPhase === 'conclusion') {
        state.behaviorTimer -= delta;
        if (state.behaviorTimer <= 0) {
          state.behaviorTimer = 5 + Math.random() * 5;
          newBehavior = 'idle';
          animationType = 'idle';
        } else if (state.behaviorTimer > 3) {
          newBehavior = 'idle';
          animationType = 'idle';
        }
      } else {
        newBehavior = 'idle';
        animationType = 'idle';
      }
    } else {
      const predator = findNearestCreature(pos, ['smilodon'], 15);

      if (predator) {
        newBehavior = 'flee';
        animationType = 'flee';
        state.detectedPredator = predator.id;

        const fleeResult = flee(predator.position, delta);

        if (fleeResult === 'safe') {
          state.detectedPredator = null;
        }
      } else {
        state.detectedPredator = null;

        if (species === 'horse' || species === 'mammoth' || species === 'megatherium') {
          newBehavior = 'graze';
          animationType = 'graze';
          graze(delta);
        } else if (species === 'wolf') {
          newBehavior = 'walk';
          animationType = 'walk';
          wander(delta);
        } else {
          newBehavior = 'idle';
          animationType = 'idle';
        }
      }
    }

    rotationRef.current.slerp(targetRotationRef.current, Math.min(1, delta * 5));

    const behaviorChanged = newBehavior !== lastBehaviorRef.current;
    const animChanged = animationType !== lastAnimRef.current;

    if (behaviorChanged || animChanged) {
      lastBehaviorRef.current = newBehavior;
      lastAnimRef.current = animationType;

      updateCreature(creatureId, {
        behavior: newBehavior,
        animation: {
          current: creature.animation.current,
          target: animationType,
          blendWeight: 1,
          speed: timeScale,
        },
      });
    }

    state.currentBehavior = newBehavior;
  }, [creature, isPlaying, huntPhase, allCreatures, stalk, chase, flee, graze, wander, updateCreature, setHuntPhase, setHuntSuccess, timeScale, creatureId]);

  return {
    update,
    position: positionRef,
    rotation: rotationRef,
    aiState: aiStateRef.current,
  };
}
