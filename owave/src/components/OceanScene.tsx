import { useRef, useMemo, useEffect } from 'react';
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
  onResetRequest: boolean;
  onResetHandled: () => void;
}

function CameraController() {
  const { camera } = useThree();
  const { cameraMode } = useSimulationStore();
  const targetPos = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  useFrame(() => {
    const g = 100;
    let pos: [number, number, number];
    switch (cameraMode) {
      case 'top':
        pos = [0, g * 1.2, 0.01];
        break;
      case 'side':
        pos = [g * 0.9, g * 0.15, 0];
        break;
      default:
        pos = [g * 0.5, g * 0.5, g * 0.6];
        break;
    }
    targetPos.current.set(pos[0], pos[1], pos[2]);
    if (!initialized.current) {
      camera.position.set(pos[0], pos[1], pos[2]);
      initialized.current = true;
    }
    camera.position.lerp(targetPos.current, 0.03);
  });

  return null;
}

function createOceanGeometry(gridSize: number): THREE.BufferGeometry {
  const vertexCount = gridSize * gridSize;
  const vertices = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const indices: number[] = [];
  const halfSize = (gridSize - 1) / 2;

  for (let iy = 0; iy < gridSize; iy++) {
    for (let ix = 0; ix < gridSize; ix++) {
      const idx = iy * gridSize + ix;
      vertices[idx * 3] = ix - halfSize;
      vertices[idx * 3 + 1] = 0;
      vertices[idx * 3 + 2] = iy - halfSize;
      colors[idx * 3] = 0.0;
      colors[idx * 3 + 1] = 0.3;
      colors[idx * 3 + 2] = 0.6;
    }
  }

  for (let iy = 0; iy < gridSize - 1; iy++) {
    for (let ix = 0; ix < gridSize - 1; ix++) {
      const a = iy * gridSize + ix;
      const b = a + 1;
      const c = a + gridSize;
      const d = c + 1;
      indices.push(a, c, b);
      indices.push(b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  return geometry;
}

function OceanSurface({ solver, crustSimulator, gridSize, onResetRequest, onResetHandled }: OceanSurfaceProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const crustDisplacementApplied = useRef(new Float32Array(gridSize * gridSize));

  const {
    isPlaying,
    isPaused,
    showWireframe,
    isEarthquakeActive,
    setMaxWaveHeight,
    setTotalEnergy,
    setEarthquakeProgress,
    setIsEarthquakeActive,
    setSimulationTime,
    earthquakeParams,
    params,
  } = useSimulationStore();

  const heightScale = 8;
  const colorCache = useRef({ low: new THREE.Color(0.0, 0.03, 0.15), mid: new THREE.Color(0.0, 0.3, 0.6), high: new THREE.Color(0.3, 0.65, 0.95), foam: new THREE.Color(0.85, 0.95, 1.0), temp: new THREE.Color() });

  const geometry = useMemo(() => createOceanGeometry(gridSize), [gridSize]);

  useEffect(() => {
    solver.updateParams(params);
  }, [params.gravity, params.damping, params.waterDepth, params.timeScale, solver]);

  useEffect(() => {
    if (isEarthquakeActive) {
      crustSimulator.startEarthquake(earthquakeParams);
      crustDisplacementApplied.current.fill(0);
    }
  }, [isEarthquakeActive, crustSimulator, earthquakeParams]);

  useEffect(() => {
    if (onResetRequest) {
      solver.reset();
      crustSimulator.reset();
      crustDisplacementApplied.current.fill(0);
      const pos = geometry.attributes.position.array as Float32Array;
      const col = geometry.attributes.color.array as Float32Array;
      for (let i = 0; i < gridSize * gridSize; i++) {
        pos[i * 3 + 1] = 0;
        col[i * 3] = 0.0;
        col[i * 3 + 1] = 0.3;
        col[i * 3 + 2] = 0.6;
      }
      geometry.attributes.position.needsUpdate = true;
      geometry.attributes.color.needsUpdate = true;
      geometry.computeVertexNormals();
      onResetHandled();
    }
  }, [onResetRequest, solver, crustSimulator, onResetHandled, gridSize, geometry]);

  useFrame((_, delta) => {
    if (!meshRef.current || !isPlaying || isPaused) return;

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
    } else if (isEarthquakeActive) {
      setIsEarthquakeActive(false);
    }

    solver.step(clampedDelta);

    const positions = geometry.attributes.position.array as Float32Array;
    const colors = geometry.attributes.color.array as Float32Array;
    const heightField = solver.getHeightField();
    const baseDepth = solver.getBaseDepth();

    let maxAbsOffset = 0;
    for (let i = 0; i < gridSize * gridSize; i++) {
      const offset = (heightField[i] - baseDepth) * heightScale;
      positions[i * 3 + 1] = offset;
      const absOffset = Math.abs(offset);
      if (absOffset > maxAbsOffset) maxAbsOffset = absOffset;
    }

    const maxH = Math.max(maxAbsOffset, 0.1);
    const { low: colorLow, mid: colorMid, high: colorHigh, foam: colorFoam, temp: tempColor } = colorCache.current;
    for (let i = 0; i < gridSize * gridSize; i++) {
      const offset = positions[i * 3 + 1];
      const normalizedH = offset / maxH;

      if (normalizedH > 0) {
        const t = Math.min(normalizedH, 1);
        if (t < 0.4) {
          tempColor.copy(colorMid).lerp(colorHigh, t / 0.4);
        } else if (t < 0.8) {
          tempColor.copy(colorHigh).lerp(colorFoam, (t - 0.4) / 0.4);
        } else {
          tempColor.copy(colorFoam);
        }
      } else {
        const t = Math.min(-normalizedH, 1);
        if (t < 0.4) {
          tempColor.copy(colorMid).lerp(colorLow, t / 0.4);
        } else {
          tempColor.copy(colorLow);
        }
      }

      colors[i * 3] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    geometry.attributes.position.needsUpdate = true;
    geometry.attributes.color.needsUpdate = true;
    geometry.computeVertexNormals();

    if (meshRef.current.material instanceof THREE.MeshStandardMaterial) {
      meshRef.current.material.wireframe = showWireframe;
    }

    setMaxWaveHeight(solver.getMaxWaveHeight() * heightScale);
    setTotalEnergy(solver.getTotalEnergy());
    setSimulationTime((prev: number) => prev + clampedDelta);
  });

  return (
    <group>
      <mesh ref={meshRef} geometry={geometry}>
        <meshStandardMaterial
          vertexColors
          transparent
          opacity={0.9}
          side={THREE.DoubleSide}
          metalness={0.2}
          roughness={0.3}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1, 0]}>
        <planeGeometry args={[gridSize * 1.5, gridSize * 1.5]} />
        <meshStandardMaterial color="#0a1628" side={THREE.DoubleSide} />
      </mesh>

      <EarthquakeVisualizer gridSize={gridSize} />
    </group>
  );
}

function EarthquakeVisualizer({ gridSize }: { gridSize: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const { isEarthquakeActive, earthquakeParams, earthquakeProgress } = useSimulationStore();

  useFrame(() => {
    if (!meshRef.current || !ringRef.current) return;
    const material = meshRef.current.material as THREE.MeshBasicMaterial;
    const ringMaterial = ringRef.current.material as THREE.MeshBasicMaterial;
    if (isEarthquakeActive) {
      const pulse = 0.3 + 0.3 * Math.sin(earthquakeProgress * Math.PI * 8);
      material.opacity = pulse;
      ringMaterial.opacity = pulse * 0.5;
      const ringScale = 1 + earthquakeProgress * 3;
      ringRef.current.scale.set(ringScale, ringScale, 1);
    } else {
      material.opacity = 0;
      ringMaterial.opacity = 0;
    }
  });

  const cx = earthquakeParams.epicenterX - gridSize / 2;
  const cz = earthquakeParams.epicenterY - gridSize / 2;

  return (
    <group position={[cx, 0, cz]}>
      <mesh ref={meshRef} position={[0, 1, 0]}>
        <sphereGeometry args={[earthquakeParams.radius * 0.3, 16, 16]} />
        <meshBasicMaterial color="#ff6b35" transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.5, 0]}>
        <ringGeometry args={[0.8, 1.0, 32]} />
        <meshBasicMaterial color="#ff4444" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

interface SceneProps {
  solver: ShallowWaterSolver;
  crustSimulator: CrustMovementSimulator;
  resetRequest: boolean;
  onResetHandled: () => void;
}

function SceneContent({ solver, crustSimulator, resetRequest, onResetHandled }: SceneProps) {
  const gridSize = solver.getGridSize();

  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[50, 80, 30]}
        intensity={1.5}
        color="#ffffff"
      />
      <directionalLight
        position={[-30, 50, -20]}
        intensity={0.5}
        color="#4488cc"
      />
      <pointLight
        position={[0, 40, 0]}
        intensity={0.8}
        color="#00d4ff"
        distance={200}
      />

      <CameraController />

      <OceanSurface
        solver={solver}
        crustSimulator={crustSimulator}
        gridSize={gridSize}
        onResetRequest={resetRequest}
        onResetHandled={onResetHandled}
      />

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={10}
        maxDistance={gridSize * 3}
        target={[0, 0, 0]}
      />
    </>
  );
}

export function OceanScene({ solver, crustSimulator, resetRequest, onResetHandled }: SceneProps) {
  return (
    <Canvas
      camera={{
        position: [50, 50, 60],
        fov: 50,
        near: 0.1,
        far: 2000,
      }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'linear-gradient(to bottom, #0a1628, #1e3a5f)' }}
    >
      <SceneContent
        solver={solver}
        crustSimulator={crustSimulator}
        resetRequest={resetRequest}
        onResetHandled={onResetHandled}
      />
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
