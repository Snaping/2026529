
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '@/store/simulationStore';
import { calculateBlackHolePositions, calculateEventHorizon } from '@/utils/physics';

interface BlackHolesProps {
  visualScale?: number;
}

export function BlackHoles({ visualScale = 0.3 }: BlackHolesProps) {
  const groupRef = useRef<THREE.Group>(null);
  const bh1Ref = useRef<THREE.Group>(null);
  const bh2Ref = useRef<THREE.Group>(null);
  const accretion1Ref = useRef<THREE.Mesh>(null);
  const accretion2Ref = useRef<THREE.Mesh>(null);

  const { time, blackHoleMass1, blackHoleMass2, separation, showOrbit } =
    useSimulationStore();

  const eventHorizon1 = useMemo(
    () => Math.max(calculateEventHorizon(blackHoleMass1) * visualScale * 1000, 0.5),
    [blackHoleMass1, visualScale]
  );

  const eventHorizon2 = useMemo(
    () => Math.max(calculateEventHorizon(blackHoleMass2) * visualScale * 1000, 0.5),
    [blackHoleMass2, visualScale]
  );

  const orbitRadius = useMemo(() => {
    const totalMass = blackHoleMass1 + blackHoleMass2;
    return {
      r1: (separation * blackHoleMass2) / totalMass,
      r2: (separation * blackHoleMass1) / totalMass
    };
  }, [blackHoleMass1, blackHoleMass2, separation]);

  useFrame(() => {
    const positions = calculateBlackHolePositions(
      time,
      blackHoleMass1,
      blackHoleMass2,
      separation
    );

    if (bh1Ref.current) {
      bh1Ref.current.position.set(
        positions.bh1[0],
        positions.bh1[1],
        positions.bh1[2]
      );
    }
    if (bh2Ref.current) {
      bh2Ref.current.position.set(
        positions.bh2[0],
        positions.bh2[1],
        positions.bh2[2]
      );
    }

    if (accretion1Ref.current) {
      const material = accretion1Ref.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.3 + 0.2 * Math.sin(time * 2);
    }
    if (accretion2Ref.current) {
      const material = accretion2Ref.current.material as THREE.MeshBasicMaterial;
      material.opacity = 0.3 + 0.2 * Math.sin(time * 2 + Math.PI);
    }
  });

  return (
    <group ref={groupRef}>
      {showOrbit && (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[orbitRadius.r1 - 0.05, orbitRadius.r1 + 0.05, 64]} />
            <meshBasicMaterial color="#4a1a6b" transparent opacity={0.3} side={THREE.DoubleSide} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[orbitRadius.r2 - 0.05, orbitRadius.r2 + 0.05, 64]} />
            <meshBasicMaterial color="#1a4a6b" transparent opacity={0.3} side={THREE.DoubleSide} />
          </mesh>
        </>
      )}

      <group ref={bh1Ref}>
        <mesh>
          <sphereGeometry args={[eventHorizon1, 32, 32]} />
          <meshBasicMaterial color="#000000" />
        </mesh>
        <mesh ref={accretion1Ref} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[eventHorizon1 * 1.2, eventHorizon1 * 2.5, 32]} />
          <meshBasicMaterial color="#8b5cf6" transparent opacity={0.4} side={THREE.DoubleSide} />
        </mesh>
        <pointLight color="#8b5cf6" intensity={2} distance={eventHorizon1 * 5} decay={2} />
      </group>

      <group ref={bh2Ref}>
        <mesh>
          <sphereGeometry args={[eventHorizon2, 32, 32]} />
          <meshBasicMaterial color="#000000" />
        </mesh>
        <mesh ref={accretion2Ref} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[eventHorizon2 * 1.2, eventHorizon2 * 2.5, 32]} />
          <meshBasicMaterial color="#06b6d4" transparent opacity={0.4} side={THREE.DoubleSide} />
        </mesh>
        <pointLight color="#06b6d4" intensity={2} distance={eventHorizon2 * 5} decay={2} />
      </group>
    </group>
  );
}
