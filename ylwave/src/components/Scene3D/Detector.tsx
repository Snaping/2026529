
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '@/store/simulationStore';
import { calculateBlackHolePositions } from '@/utils/physics';

export function Detector() {
  const groupRef = useRef<THREE.Group>(null);
  const arm1Ref = useRef<THREE.Mesh>(null);
  const arm2Ref = useRef<THREE.Mesh>(null);
  const signalLightRef = useRef<THREE.Mesh>(null);
  const wavePathRef = useRef<THREE.Line>(null);

  const {
    time,
    showDetector,
    detectorDistance,
    blackHoleMass1,
    blackHoleMass2,
    separation,
    currentStrain
  } = useSimulationStore();

  const detectorPos = useMemo(
    () => [detectorDistance, 5, detectorDistance * 0.5] as [number, number, number],
    [detectorDistance]
  );

  const wavePoints = useMemo(() => {
    const points: THREE.Vector3[] = [];
    for (let i = 0; i <= 50; i++) {
      const t = i / 50;
      points.push(new THREE.Vector3(
        t * detectorPos[0],
        t * detectorPos[1] + Math.sin(t * Math.PI) * 5,
        t * detectorPos[2]
      ));
    }
    return points;
  }, [detectorPos]);

  useFrame(() => {
    if (!showDetector) return;

    const bhPositions = calculateBlackHolePositions(
      time,
      blackHoleMass1,
      blackHoleMass2,
      separation
    );

    const centerX = (bhPositions.bh1[0] + bhPositions.bh2[0]) / 2;
    const centerY = (bhPositions.bh1[1] + bhPositions.bh2[1]) / 2;

    if (wavePathRef.current) {
      const positions = wavePathRef.current.geometry.attributes.position.array as Float32Array;
      for (let i = 0; i <= 50; i++) {
        const t = i / 50;
        const wavePhase = (t * detectorDistance / 10 - time * 2) * Math.PI * 2;
        const waveAmplitude = Math.sin(wavePhase) * 2 * Math.exp(-t * 0.5);
        positions[i * 3] = centerX + t * (detectorPos[0] - centerX);
        positions[i * 3 + 1] = t * detectorPos[1] + waveAmplitude;
        positions[i * 3 + 2] = centerY + t * (detectorPos[2] - centerY);
      }
      wavePathRef.current.geometry.attributes.position.needsUpdate = true;
    }

    if (arm1Ref.current && arm2Ref.current) {
      const strainEffect = currentStrain * 10;
      arm1Ref.current.scale.x = 1 + strainEffect;
      arm2Ref.current.scale.z = 1 - strainEffect;
    }

    if (signalLightRef.current) {
      const material = signalLightRef.current.material as THREE.MeshBasicMaterial;
      const intensity = Math.abs(currentStrain) * 50 + 0.2;
      material.opacity = Math.min(intensity, 1);
    }
  });

  if (!showDetector) return null;

  return (
    <group ref={groupRef}>
      <primitive object={new THREE.Line()} ref={wavePathRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={wavePoints.length}
            array={new Float32Array(wavePoints.length * 3)}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00ffff" transparent opacity={0.5} linewidth={2} />
      </primitive>

      <group position={detectorPos}>
        <mesh ref={arm1Ref}>
          <boxGeometry args={[8, 0.2, 0.2]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.5} />
        </mesh>

        <mesh ref={arm2Ref}>
          <boxGeometry args={[0.2, 0.2, 8]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.5} />
        </mesh>

        <mesh ref={signalLightRef} position={[0, 1, 0]}>
          <sphereGeometry args={[0.5, 16, 16]} />
          <meshBasicMaterial color="#22c55e" transparent opacity={0.3} />
        </mesh>

        <pointLight color="#22c55e" intensity={1} distance={10} />

        <mesh position={[0, -0.5, 0]}>
          <cylinderGeometry args={[1, 1.5, 1, 8]} />
          <meshStandardMaterial color="#374151" />
        </mesh>
      </group>
    </group>
  );
}
