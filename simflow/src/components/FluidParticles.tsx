import { useRef, useMemo, useEffect, MutableRefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { fluidVertexShader, fluidFragmentShader } from '@/shaders/fluidShader';
import { SPHSolver } from '@/physics/SPHSolver';
import type { VisualizationMode } from '@/types/fluid';

interface FluidParticlesProps {
  solverRef: MutableRefObject<SPHSolver | null>;
  particleCount: number;
  visualizationMode: VisualizationMode;
}

export const FluidParticles = ({
  solverRef,
  particleCount,
  visualizationMode,
}: FluidParticlesProps) => {
  const pointsRef = useRef<THREE.Points>(null);
  const geometryRef = useRef<THREE.BufferGeometry>(null);
  const prevCountRef = useRef(particleCount);

  const positionAttribute = useMemo(() => {
    return new THREE.BufferAttribute(new Float32Array(particleCount * 3), 3);
  }, [particleCount]);

  const colorAttribute = useMemo(() => {
    return new THREE.BufferAttribute(new Float32Array(particleCount * 3), 3);
  }, [particleCount]);

  const sizeAttribute = useMemo(() => {
    const attr = new THREE.BufferAttribute(new Float32Array(particleCount), 1);
    for (let i = 0; i < particleCount; i++) {
      attr.setX(i, 1.2 + Math.random() * 0.6);
    }
    return attr;
  }, [particleCount]);

  const velocityAttribute = useMemo(() => {
    return new THREE.BufferAttribute(new Float32Array(particleCount), 1);
  }, [particleCount]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: fluidVertexShader,
      fragmentShader: fluidFragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uParticleSize: { value: 0.12 },
        uGlowIntensity: { value: 0.8 },
      },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
  }, []);

  useEffect(() => {
    if (geometryRef.current) {
      geometryRef.current.setAttribute('position', positionAttribute);
      geometryRef.current.setAttribute('customColor', colorAttribute);
      geometryRef.current.setAttribute('size', sizeAttribute);
      geometryRef.current.setAttribute('velocity', velocityAttribute);
      geometryRef.current.computeBoundingSphere();
    }
  }, [positionAttribute, colorAttribute, sizeAttribute, velocityAttribute]);

  useFrame((state) => {
    const solver = solverRef.current;
    if (!solver || !pointsRef.current) return;

    material.uniforms.uTime.value = state.clock.elapsedTime;

    const positions = solver.getPositions();
    const colors = solver.getColors();
    const velocities = solver.getVelocities();
    const count = Math.min(positions.length / 3, particleCount);

    const posArray = positionAttribute.array as Float32Array;
    const colorArray = colorAttribute.array as Float32Array;
    const velArray = velocityAttribute.array as Float32Array;

    for (let i = 0; i < count; i++) {
      posArray[i * 3] = positions[i * 3];
      posArray[i * 3 + 1] = positions[i * 3 + 1];
      posArray[i * 3 + 2] = positions[i * 3 + 2];

      if (visualizationMode === 'velocity' || visualizationMode === 'pressure') {
        colorArray[i * 3] = colors[i * 3];
        colorArray[i * 3 + 1] = colors[i * 3 + 1];
        colorArray[i * 3 + 2] = colors[i * 3 + 2];
      } else {
        const speed = Math.sqrt(
          velocities[i * 3] ** 2 +
          velocities[i * 3 + 1] ** 2 +
          velocities[i * 3 + 2] ** 2
        );
        const t = Math.min(speed * 0.5, 1.0);
        colorArray[i * 3] = 0.05 + t * 0.1;
        colorArray[i * 3 + 1] = 0.45 + t * 0.3;
        colorArray[i * 3 + 2] = 0.85 + t * 0.15;
      }

      const vx = velocities[i * 3] || 0;
      const vy = velocities[i * 3 + 1] || 0;
      const vz = velocities[i * 3 + 2] || 0;
      velArray[i] = Math.sqrt(vx * vx + vy * vy + vz * vz);
    }

    positionAttribute.needsUpdate = true;
    colorAttribute.needsUpdate = true;
    velocityAttribute.needsUpdate = true;

    if (geometryRef.current) {
      geometryRef.current.computeBoundingSphere();
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry ref={geometryRef} />
      <primitive object={material} attach="material" />
    </points>
  );
};
