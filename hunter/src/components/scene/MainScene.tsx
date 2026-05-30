import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSceneStore } from '../../store/sceneStore';
import { Environment } from './Environment';
import { Vegetation } from './Vegetation';
import { Creature } from './Creature';
import { CameraRig } from '../controls/CameraRig';
import { PostProcessing } from './PostProcessing';

function SceneUpdater() {
  const updateTime = useSceneStore((state) => state.updateTime);
  const isPlaying = useSceneStore((state) => state.isPlaying);
  const timeScale = useSceneStore((state) => state.timeScale);

  useFrame((_, delta) => {
    if (isPlaying) {
      updateTime(delta * timeScale);
    }
  });

  return null;
}

function CreatureManager() {
  const creatures = useSceneStore((state) => state.creatures);

  return (
    <>
      {creatures.map((creature) => (
        <Creature
          key={creature.id}
          id={creature.id}
          species={creature.species}
          position={creature.position}
          rotation={creature.rotation}
        />
      ))}
    </>
  );
}

export function MainScene() {
  const isPlaying = useSceneStore((state) => state.isPlaying);
  const togglePlay = useSceneStore((state) => state.togglePlay);

  const handleCanvasClick = () => {
    if (!isPlaying) {
      togglePlay();
    }
  };

  return (
    <div 
      className="w-full h-full bg-gradient-to-b from-amber-950/20 to-gray-950"
      onClick={handleCanvasClick}
    >
      <Canvas
        shadows
        camera={{ position: [15, 8, 15], fov: 55, near: 0.1, far: 1000 }}
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.2,
          powerPreference: 'high-performance',
        }}
        dpr={[1, 1.5]}
      >
        <color attach="background" args={['#8B7355']} />
        
        <Environment />
        <Vegetation />
        <CreatureManager />
        <SceneUpdater />
        <CameraRig />
        <PostProcessing />
      </Canvas>
    </div>
  );
}
