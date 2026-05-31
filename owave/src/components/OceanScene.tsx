import { useRef, useMemo, useEffect, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { ShallowWaterSolver } from '../physics/ShallowWaterSolver';
import { CrustMovementSimulator } from '../physics/CrustMovement';
import { useSimulationStore } from '../store/simulationStore';

interface OceanSurfaceProps {
  solver: ShallowWaterSolver;
  crustSimulator: CrustMovementSimulator;
  gridSize: number;
  scale: number;
}

function OceanSurface({ solver, crustSimulator, gridSize, scale }: OceanSurfaceProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const geometryRef = useRef<THREE.PlaneGeometry>(null);
  const [earthquakeTriggered, setEarthquakeTriggered] = useState(false);
  const crustDisplacementApplied = useRef(new Float32Array(gridSize * gridSize));

  const {
    isPlaying,
    isPaused,
    showWireframe,
    showEnergyOverlay,
    params,
    earthquakeParams,
    isEarthquakeActive,
    setMaxWaveHeight,
    setTotalEnergy,
    setEarthquakeProgress,
    setIsEarthquakeActive,
    setSimulationTime,
  } = useSimulationStore();

  useEffect(() => {
    solver.updateParams(params);
  }, [params, solver]);

  useEffect(() => {
    if (isEarthquakeActive && !earthquakeTriggered) {
      crustSimulator.startEarthquake(earthquakeParams);
      setEarthquakeTriggered(true);
      crustDisplacementApplied.current.fill(0);
    }
    if (!isEarthquakeActive) {
      setEarthquakeTriggered(false);
    }
  }, [isEarthquakeActive, earthquakeParams, crustSimulator, earthquakeTriggered]);

  useFrame((_, delta) => {
    if (!meshRef.current || !geometryRef.current || !isPlaying || isPaused) return;

    const clampedDelta = Math.min(delta, 0.05);

    if (crustSimulator.isEarthquakeActive()) {
      const displacement = crustSimulator.update(clampedDelta);
      const deltaDisplacement = new Float32Array(displacement.length);
      
      for (let i = 0; i < displacement.length; i++) {
        deltaDisplacement[i] = displacement[i] - crustDisplacementApplied.current[i];
        crustDisplacementApplied.current[i] = displacement[i];
      }
      
      solver.applyEarthquakeDisplacement(deltaDisplacement);
      setEarthquakeProgress(crustSimulator.getProgress());
    } else if (earthquakeTriggered) {
      setIsEarthquakeActive(false);
    }

    solver.step(clampedDelta);

    const positions = geometryRef.current.attributes.position.array as Float32Array;
    const heightField = solver.getHeightField();
    const baseDepth = solver.getBaseDepth();

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const idx = y * gridSize + x;
        const posIdx = idx * 3;
        positions[posIdx + 2] = (heightField[idx] - baseDepth) * scale;
      }
    }

    geometryRef.current.attributes.position.needsUpdate = true;
    geometryRef.current.computeVertexNormals();

    setMaxWaveHeight(solver.getMaxWaveHeight() * scale);
    setTotalEnergy(solver.getTotalEnergy());
    setSimulationTime((prev: number) => prev + clampedDelta);

    if (meshRef.current.material instanceof THREE.MeshStandardMaterial) {
      const material = meshRef.current.material;
      material.wireframe = showWireframe;
    }
  });

  const energyTexture = useMemo(() => {
    const texture = new THREE.DataTexture(
      new Uint8Array(gridSize * gridSize * 4),
      gridSize,
      gridSize,
      THREE.RGBAFormat
    );
    texture.needsUpdate = true;
    return texture;
  }, [gridSize]);

  useFrame(() => {
    if (!showEnergyOverlay) return;

    const energyField = solver.getEnergyField();
    const data = energyTexture.image.data as unknown as Uint8Array;
    let maxEnergy = 0;

    for (let i = 0; i < energyField.length; i++) {
      maxEnergy = Math.max(maxEnergy, energyField[i]);
    }

    for (let y = 0; y < gridSize; y++) {
      for (let x = 0; x < gridSize; x++) {
        const idx = y * gridSize + x;
        const pixelIdx = idx * 4;
        const normalizedEnergy = maxEnergy > 0 ? Math.min(energyField[idx] / maxEnergy, 1) : 0;

        data[pixelIdx] = Math.floor(normalizedEnergy * 255);
        data[pixelIdx + 1] = Math.floor((1 - Math.abs(normalizedEnergy - 0.5) * 2) * 200);
        data[pixelIdx + 2] = Math.floor((1 - normalizedEnergy) * 255);
        data[pixelIdx + 3] = Math.floor(normalizedEnergy * 180);
      }
    }

    energyTexture.needsUpdate = true;
  });

  const planeSize = gridSize - 1;

  return (
    <group>
      <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry
          ref={geometryRef}
          args={[planeSize, planeSize, gridSize - 1, gridSize - 1]}
        />
        <meshStandardMaterial
          color="#0088cc"
          transparent
          opacity={showEnergyOverlay ? 0.5 : 0.8}
          side={THREE.DoubleSide}
          metalness={0.1}
          roughness={0.3}
        />
      </mesh>

      {showEnergyOverlay && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[planeSize, planeSize]} />
          <meshBasicMaterial map={energyTexture} transparent opacity={0.6} depthWrite={false} />
        </mesh>
      )}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
        <planeGeometry args={[planeSize + 10, planeSize + 10]} />
        <meshStandardMaterial color="#1a3a4a" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

interface SceneProps {
  solver: ShallowWaterSolver;
  crustSimulator: CrustMovementSimulator;
}

function CameraController() {
  const { cameraMode } = useSimulationStore();
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);

  useEffect(() => {
    const gridSize = 128;
    switch (cameraMode) {
      case 'top':
        camera.position.set(0, gridSize * 0.8, 0.1);
        break;
      case 'side':
        camera.position.set(gridSize * 0.7, gridSize * 0.25, 0);
        break;
      default:
        camera.position.set(gridSize * 0.4, gridSize * 0.35, gridSize * 0.5);
    }
    if (controlsRef.current) {
      controlsRef.current.target.set(0, 0, 0);
      controlsRef.current.update();
    }
  }, [cameraMode, camera]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.05}
      minDistance={20}
      maxDistance={200}
      target={[0, 0, 0]}
    />
  );
}

export function OceanScene({ solver, crustSimulator }: SceneProps) {
  const gridSize = solver.getGridSize();
  const scale = 3;

  return (
    <Canvas
      camera={{ position: [gridSize * 0.4, gridSize * 0.35, gridSize * 0.5], fov: 50, near: 0.1, far: 1000 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'linear-gradient(to bottom, #0a1628, #1e3a5f)' }}
    >
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[gridSize * 0.5, gridSize, gridSize * 0.5]}
        intensity={1.0}
        castShadow
      />
      <pointLight position={[-gridSize * 0.3, gridSize * 0.5, gridSize * 0.3]} intensity={0.6} color="#00d4ff" />

      <fog attach="fog" args={['#0a1628', gridSize * 0.4, gridSize * 1.5]} />

      <OceanSurface
        solver={solver}
        crustSimulator={crustSimulator}
        gridSize={gridSize}
        scale={scale}
      />

      <CameraController />
    </Canvas>
  );
}

export function useSimulationEngine() {
  const { params } = useSimulationStore();
  
  const solver = useMemo(() => {
    return new ShallowWaterSolver(params);
  }, []);

  const crustSimulator = useMemo(() => {
    return new CrustMovementSimulator(params.gridSize);
  }, [params.gridSize]);

  return { solver, crustSimulator };
}
