
import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '@/store/simulationStore';
import { calculateBlackHolePositions } from '@/utils/physics';

interface GravityWaveGridProps {
  gridSize?: number;
  gridSegments?: number;
  waveHeight?: number;
}

export function GravityWaveGrid({
  gridSize = 200,
  gridSegments = 128,
  waveHeight = 3
}: GravityWaveGridProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometryRef = useRef<THREE.PlaneGeometry>(null);

  const { time, blackHoleMass1, blackHoleMass2, separation, showGrid, waveAmplitude } =
    useSimulationStore();

  const positions = useMemo(() => {
    const geo = new THREE.PlaneGeometry(gridSize, gridSize, gridSegments, gridSegments);
    return geo.attributes.position.array as Float32Array;
  }, [gridSize, gridSegments]);

  useFrame(() => {
    if (!meshRef.current || !geometryRef.current || !showGrid) return;

    const bhPositions = calculateBlackHolePositions(
      time,
      blackHoleMass1,
      blackHoleMass2,
      separation
    );

    const positions = geometryRef.current.attributes.position.array as Float32Array;
    const centerX = (bhPositions.bh1[0] + bhPositions.bh2[0]) / 2;
    const centerZ = (bhPositions.bh1[1] + bhPositions.bh2[1]) / 2;

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i];
      const z = positions[i + 1];

      const dist1 = Math.sqrt(
        Math.pow(x - bhPositions.bh1[0], 2) +
        Math.pow(z - bhPositions.bh1[1], 2)
      );
      const dist2 = Math.sqrt(
        Math.pow(x - bhPositions.bh2[0], 2) +
        Math.pow(z - bhPositions.bh2[1], 2)
      );

      const distFromCenter = Math.sqrt(
        Math.pow(x - centerX, 2) + Math.pow(z - centerZ, 2)
      );

      const waveSpeed = 20;
      const wavelength = 15;
      const decayFactor = Math.exp(-distFromCenter / 60);

      const wave1 = Math.sin((dist1 / wavelength) * Math.PI * 2 - time * waveSpeed);
      const wave2 = Math.sin((dist2 / wavelength) * Math.PI * 2 - time * waveSpeed + Math.PI);

      const combinedWave = (wave1 + wave2) * decayFactor * waveAmplitude * waveHeight;

      const minDist = Math.min(dist1, dist2);
      const wellDepth = -3 * Math.exp(-minDist / 8);

      positions[i + 2] = combinedWave + wellDepth;
    }

    geometryRef.current.attributes.position.needsUpdate = true;
    geometryRef.current.computeVertexNormals();
  });

  if (!showGrid) return null;

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry ref={geometryRef} args={[gridSize, gridSize, gridSegments, gridSegments]} />
      <meshStandardMaterial
        color="#1a1a3e"
        transparent
        opacity={0.8}
        wireframe={false}
        side={THREE.DoubleSide}
        emissive="#0066ff"
        emissiveIntensity={0.1}
      />
    </mesh>
  );
}

export function WaveRings() {
  const groupRef = useRef<THREE.Group>(null);
  const ringsRef = useRef<THREE.Mesh[]>([]);

  const { time, blackHoleMass1, blackHoleMass2, separation, showGrid, waveAmplitude } =
    useSimulationStore();

  const ringCount = 12;

  useFrame(() => {
    if (!groupRef.current) return;

    const bhPositions = calculateBlackHolePositions(
      time,
      blackHoleMass1,
      blackHoleMass2,
      separation
    );

    const centerX = (bhPositions.bh1[0] + bhPositions.bh2[0]) / 2;
    const centerZ = (bhPositions.bh1[1] + bhPositions.bh2[1]) / 2;

    ringsRef.current.forEach((ring, i) => {
      if (!ring) return;
      const phase = (time * 15 + i * (1 / ringCount)) % 1;
      const radius = 5 + phase * 80;
      const scale = radius / 5;
      const opacity = (1 - phase) * 0.4 * waveAmplitude;

      ring.scale.setScalar(scale);
      ring.position.set(centerX, 0.1, centerZ);
      (ring.material as THREE.MeshBasicMaterial).opacity = opacity;
    });
  });

  if (!showGrid) return null;

  return (
    <group ref={groupRef}>
      {Array.from({ length: ringCount }).map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            if (el) ringsRef.current[i] = el;
          }}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <ringGeometry args={[0.95, 1, 64]} />
          <meshBasicMaterial
            color={`hsl(${180 + i * 5}, 80%, 60%)`}
            transparent
            opacity={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}
