
import { useRef, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { BlackHoles } from './BlackHoles';
import { GravityWaveGrid, WaveRings } from './GravityWaveGrid';
import { StarField, Nebula } from './StarField';
import { Detector } from './Detector';
import { useSimulationStore } from '@/store/simulationStore';
import { calculateStrain, calculateGravitationalWaveFrequency, calculateWaveAmplitude } from '@/utils/physics';

function CameraController() {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(60, 50, 60);
    camera.lookAt(0, 0, 0);
  }, [camera]);

  return null;
}

function SimulationUpdater() {
  const lastTime = useRef(0);
  const strainUpdateCounter = useRef(0);

  const {
    updateTime,
    setCurrentStrain,
    addStrainToHistory,
    time,
    blackHoleMass1,
    blackHoleMass2,
    separation,
    detectorDistance,
    isPlaying
  } = useSimulationStore();

  useFrame((_, delta) => {
    if (!isPlaying) return;

    updateTime(delta);

    strainUpdateCounter.current += delta;
    if (strainUpdateCounter.current >= 0.016) {
      strainUpdateCounter.current = 0;
      const frequency = calculateGravitationalWaveFrequency(blackHoleMass1, blackHoleMass2, separation);
      const amplitude = calculateWaveAmplitude(blackHoleMass1, blackHoleMass2, separation, detectorDistance / 100);
      const strain = calculateStrain(time, amplitude * 1e20, frequency * 1e-5);
      setCurrentStrain(strain);
      addStrainToHistory(strain);
    }
  });

  return null;
}

function SceneContent() {
  return (
    <>
      <ambientLight intensity={0.1} />
      <pointLight position={[50, 50, 50]} intensity={0.5} />

      <CameraController />
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={20}
        maxDistance={200}
        autoRotate={false}
      />

      <StarField count={8000} radius={400} />
      <Nebula />

      <GravityWaveGrid gridSize={200} gridSegments={100} waveHeight={4} />
      <WaveRings />

      <BlackHoles visualScale={0.5} />

      <Detector />

      <EffectComposer>
        <Bloom
          intensity={1.5}
          luminanceThreshold={0.2}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
        <Vignette offset={0.5} darkness={0.5} />
      </EffectComposer>
    </>
  );
}

export function Scene3D() {
  return (
    <Canvas
      camera={{ position: [60, 50, 60], fov: 60 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'linear-gradient(to bottom, #0a0a1a, #050510)' }}
    >
      <SimulationUpdater />
      <SceneContent />
    </Canvas>
  );
}
