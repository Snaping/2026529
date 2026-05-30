import { useRef, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAnimation } from '../../hooks/useAnimation';
import { useBehaviorAI } from '../../hooks/useBehaviorAI';
import { useSceneStore } from '../../store/sceneStore';
import {
  attachSmilodonBody,
  attachHorseBody,
  attachMammothBody,
  attachMegatheriumBody,
  attachWolfBody
} from '../../utils/modelUtils';
import type { CreatureSpecies } from '../../types/scene';

interface CreatureProps {
  id: string;
  species: CreatureSpecies;
  position: [number, number, number];
  rotation: [number, number, number, number];
}

export function Creature({ id, species, position, rotation }: CreatureProps) {
  const groupRef = useRef<THREE.Group>(null);
  const skeletonGroupRef = useRef<THREE.Group>(null);
  const { skeleton, initMixer, playAnimation, update: updateAnimation } = useAnimation(species);
  const { update: updateAI, position: aiPosition, rotation: aiRotation } = useBehaviorAI(id);

  const creature = useSceneStore((state) =>
    state.creatures.find((c) => c.id === id)
  );
  const selectCreature = useSceneStore((state) => state.selectCreature);
  const selectedCreature = useSceneStore((state) => state.selectedCreature);
  const isSelected = selectedCreature === id;
  const isPlaying = useSceneStore((state) => state.isPlaying);

  const bodyAttachedRef = useRef(false);
  const lastPlayedAnimRef = useRef<string>('');

  useEffect(() => {
    if (bodyAttachedRef.current) return;

    switch (species) {
      case 'smilodon':
        attachSmilodonBody(skeleton.boneMap);
        break;
      case 'horse':
        attachHorseBody(skeleton.boneMap);
        break;
      case 'mammoth':
        attachMammothBody(skeleton.boneMap);
        break;
      case 'megatherium':
        attachMegatheriumBody(skeleton.boneMap);
        break;
      case 'wolf':
        attachWolfBody(skeleton.boneMap);
        break;
    }
    bodyAttachedRef.current = true;
  }, [species, skeleton.boneMap]);

  useEffect(() => {
    if (groupRef.current && skeletonGroupRef.current) {
      skeletonGroupRef.current.add(skeleton.root);
      initMixer(skeletonGroupRef.current);
    }
  }, [skeleton.root, initMixer]);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.position.set(position[0], position[1], position[2]);
      groupRef.current.quaternion.set(rotation[0], rotation[1], rotation[2], rotation[3]);
    }
  }, []);

  useFrame((state, delta) => {
    if (!groupRef.current || !creature) return;

    if (isPlaying) {
      updateAI(delta, state.clock.elapsedTime);

      groupRef.current.position.copy(aiPosition.current);
      groupRef.current.quaternion.copy(aiRotation.current);

      const currentAnim = creature.animation.current;
      const targetAnim = creature.animation.target;

      if (currentAnim !== targetAnim || lastPlayedAnimRef.current !== targetAnim) {
        playAnimation(targetAnim, {
          blendDuration: 0.3,
          speed: creature.animation.speed
        });
        lastPlayedAnimRef.current = targetAnim;
        
        const updateCreature = useSceneStore.getState().updateCreature;
        updateCreature(id, {
          animation: {
            ...creature.animation,
            current: targetAnim,
          },
        });
      }

      updateAnimation(delta * creature.animation.speed);
    }

    if (creature.health <= 0 && groupRef.current) {
      const deathPhase = Math.min(1, (100 - creature.health) / 100 * 2);
      groupRef.current.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const mat = child.material as THREE.MeshStandardMaterial;
          if (mat.color) {
            mat.color.lerpColors(new THREE.Color(0x8B0000), new THREE.Color(0x4a4a4a), deathPhase);
          }
        }
      });
    }
  });

  const handleClick = (e: any) => {
    e.stopPropagation();
    selectCreature(id);
  };

  if (!creature) return null;

  return (
    <group
      ref={groupRef}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
      }}
    >
      <group ref={skeletonGroupRef} />

      {isSelected && (
        <mesh position={[0, 2.5, 0]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial color="#FFD700" transparent opacity={0.8} />
        </mesh>
      )}

      {creature.health < creature.maxHealth && creature.health > 0 && (
        <group position={[0, 3, 0]}>
          <mesh position={[0, 0, 0]}>
            <planeGeometry args={[1, 0.1]} />
            <meshBasicMaterial color="#333333" side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[-0.5 + (creature.health / creature.maxHealth) * 0.5, 0, 0.01]}>
            <planeGeometry args={[creature.health / creature.maxHealth, 0.08]} />
            <meshBasicMaterial
              color={creature.health > 50 ? '#4CAF50' : creature.health > 25 ? '#FF9800' : '#F44336'}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
