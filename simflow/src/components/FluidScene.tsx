import { useRef, useCallback, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing';
import * as THREE from 'three';
import { FluidParticles } from './FluidParticles';
import { Obstacles } from './Obstacles';
import { Boundary } from './Boundary';
import { Lighting } from './Lighting';
import { SPHSolver } from '@/physics/SPHSolver';
import { useSimulationStore } from '@/store/useSimulationStore';
import { computeAnalysisData } from '@/utils/analysis';
import type { SimulationParams, MouseInteraction } from '@/types/fluid';

const SceneContent = () => {
  const {
    params,
    currentScene,
    isRunning,
    visualizationMode,
    mouseInteraction,
    setMouseInteraction,
    setFps,
    setAnalysisData,
  } = useSimulationStore();

  const solverRef = useRef<SPHSolver | null>(null);
  const sceneIdRef = useRef<string>(currentScene.id);
  const frameCountRef = useRef(0);
  const lastTimeRef = useRef(performance.now());
  const { camera, gl } = useThree();
  const raycasterRef = useRef(new THREE.Raycaster());
  const mouseVecRef = useRef(new THREE.Vector2());
  const mouseInteractionRef = useRef<MouseInteraction>(mouseInteraction);

  useEffect(() => {
    mouseInteractionRef.current = mouseInteraction;
  }, [mouseInteraction]);

  useEffect(() => {
    solverRef.current = new SPHSolver(params);
    if (currentScene.initialVelocity) {
      solverRef.current.reset(currentScene.initialVelocity);
    }
    sceneIdRef.current = currentScene.id;
    setAnalysisData(null);
    frameCountRef.current = 0;
    lastTimeRef.current = performance.now();
  }, []);

  useEffect(() => {
    if (currentScene.id !== sceneIdRef.current) {
      sceneIdRef.current = currentScene.id;
      const newParams = { ...params };
      solverRef.current = new SPHSolver(newParams);
      if (currentScene.initialVelocity) {
        solverRef.current.reset(currentScene.initialVelocity);
      }
      setAnalysisData(null);
      frameCountRef.current = 0;
      lastTimeRef.current = performance.now();
    }
  }, [currentScene, params]);

  useEffect(() => {
    if (solverRef.current) {
      solverRef.current.setParams(params);
    }
  }, [params]);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    const rect = gl.domElement.getBoundingClientRect();
    mouseVecRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouseVecRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycasterRef.current.setFromCamera(mouseVecRef.current, camera);

    const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const intersection = new THREE.Vector3();
    raycasterRef.current.ray.intersectPlane(plane, intersection);

    if (intersection) {
      setMouseInteraction({ position: { x: intersection.x, y: intersection.y, z: intersection.z } });
    }
  }, [camera, gl, setMouseInteraction]);

  const handleMouseDown = useCallback(() => {
    setMouseInteraction({ active: true });
  }, [setMouseInteraction]);

  const handleMouseUp = useCallback(() => {
    setMouseInteraction({ active: false });
  }, [setMouseInteraction]);

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mousedown', handleMouseDown);
    canvas.addEventListener('mouseup', handleMouseUp);
    canvas.addEventListener('mouseleave', handleMouseUp);

    return () => {
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mousedown', handleMouseDown);
      canvas.removeEventListener('mouseup', handleMouseUp);
      canvas.removeEventListener('mouseleave', handleMouseUp);
    };
  }, [gl, handleMouseMove, handleMouseDown, handleMouseUp]);

  useFrame(() => {
    const solver = solverRef.current;
    if (!solver || !isRunning) return;

    solver.step(currentScene.obstacles, mouseInteractionRef.current);

    if (visualizationMode === 'velocity') {
      solver.setParticleColorsByVelocity();
    } else if (visualizationMode === 'pressure') {
      solver.setParticleColorsByPressure();
    }

    frameCountRef.current++;
    const now = performance.now();
    if (now - lastTimeRef.current >= 1000) {
      const fps = Math.round((frameCountRef.current * 1000) / (now - lastTimeRef.current));
      setFps(fps);
      frameCountRef.current = 0;
      lastTimeRef.current = now;
    }

    if (frameCountRef.current % 30 === 0) {
      const particles = solver.getParticles();
      const solverParams = solver.getParams();
      const analysis = computeAnalysisData(particles, solverParams);
      setAnalysisData(analysis);
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <fog attach="fog" args={['#0a0a1a', 10, 30]} />

      <Lighting />
      <Boundary size={params.boundarySize} />
      <Obstacles obstacles={currentScene.obstacles} />

      <FluidParticles
        solverRef={solverRef}
        particleCount={params.particleCount}
        visualizationMode={visualizationMode}
      />

      {mouseInteraction.active && (
        <mesh position={[mouseInteraction.position.x, mouseInteraction.position.y, mouseInteraction.position.z]}>
          <sphereGeometry args={[mouseInteraction.radius, 16, 16]} />
          <meshBasicMaterial color="#00ffff" transparent opacity={0.2} wireframe />
        </mesh>
      )}

      <OrbitControls
        enableDamping
        dampingFactor={0.05}
        minDistance={5}
        maxDistance={30}
        maxPolarAngle={Math.PI / 2.1}
      />

      <EffectComposer>
        <Bloom
          intensity={1.2}
          luminanceThreshold={0.1}
          luminanceSmoothing={0.9}
          mipmapBlur
        />
        <ChromaticAberration
          offset={new THREE.Vector2(0.002, 0.002)}
          radialModulation={false}
          modulationOffset={0}
        />
      </EffectComposer>
    </>
  );
};

export const FluidScene = () => {
  return (
    <Canvas
      camera={{ position: [8, 6, 8], fov: 60 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
      dpr={[1, 2]}
      style={{ background: 'linear-gradient(to bottom, #0a0a1a, #1a1a2e)' }}
      shadows
    >
      <SceneContent />
    </Canvas>
  );
};
