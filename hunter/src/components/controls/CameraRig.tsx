import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { useSceneStore } from '../../store/sceneStore';
import { damp, lerp } from '../../utils/procedural';

export function CameraRig() {
  const { camera } = useThree();
  const controlsRef = useRef<any>(null);
  
  const cameraMode = useSceneStore((state) => state.cameraMode);
  const creatures = useSceneStore((state) => state.creatures);
  const huntPhase = useSceneStore((state) => state.huntPhase);
  const isPlaying = useSceneStore((state) => state.isPlaying);
  const timeScale = useSceneStore((state) => state.timeScale);

  const cinematicTargetRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 2, 0));
  const cinematicPositionRef = useRef<THREE.Vector3>(new THREE.Vector3(15, 8, 15));
  const lastCameraModeRef = useRef(cameraMode);

  const smilodon = creatures.find((c) => c.species === 'smilodon');
  const targetPrey = creatures.find((c) => c.id === smilodon?.targetId);

  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.enabled = cameraMode === 'free';
    }
  }, [cameraMode]);

  useEffect(() => {
    if (cameraMode !== lastCameraModeRef.current) {
      lastCameraModeRef.current = cameraMode;
      
      if (cameraMode === 'cinematic') {
        camera.position.set(15, 8, 15);
        camera.lookAt(0, 2, 0);
      } else if (cameraMode === 'follow' && smilodon) {
        const pos = smilodon.position;
        camera.position.set(pos[0] - 10, pos[1] + 5, pos[2] + 10);
        camera.lookAt(pos[0], pos[1] + 1.5, pos[2]);
      } else if (cameraMode === 'closeup' && smilodon) {
        const pos = smilodon.position;
        camera.position.set(pos[0] + 3, pos[1] + 1.5, pos[2] + 3);
        camera.lookAt(pos[0], pos[1] + 1, pos[2]);
      }
    }
  }, [cameraMode, smilodon, camera]);

  useFrame((state, delta) => {
    if (!isPlaying && cameraMode !== 'free') return;
    
    const scaledDelta = delta * timeScale;

    if (cameraMode === 'cinematic') {
      const time = state.clock.elapsedTime * 0.2;
      
      let targetLookAt = new THREE.Vector3(0, 2, 0);
      let targetPosition = new THREE.Vector3();

      if (huntPhase === 'setup') {
        const angle = time * 0.5;
        const radius = 35;
        targetPosition.set(
          Math.cos(angle) * radius,
          12 + Math.sin(time * 0.3) * 3,
          Math.sin(angle) * radius
        );
        targetLookAt.set(0, 3, 0);
      } else if (huntPhase === 'stalking' && smilodon) {
        const predatorPos = new THREE.Vector3(...smilodon.position);
        const offset = new THREE.Vector3(8, 5, 8);
        offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), time * 0.3);
        targetPosition.copy(predatorPos).add(offset);
        targetLookAt.copy(predatorPos).add(new THREE.Vector3(0, 1.5, 0));
      } else if (huntPhase === 'chase' && smilodon && targetPrey) {
        const predatorPos = new THREE.Vector3(...smilodon.position);
        const preyPos = new THREE.Vector3(...targetPrey.position);
        const midPoint = predatorPos.clone().lerp(preyPos, 0.5);
        
        const angle = Math.atan2(
          preyPos.z - predatorPos.z,
          preyPos.x - predatorPos.x
        );
        
        const sideOffset = new THREE.Vector3(
          -Math.sin(angle) * 10,
          4,
          Math.cos(angle) * 10
        );
        
        targetPosition.copy(midPoint).add(sideOffset);
        targetLookAt.copy(midPoint).add(new THREE.Vector3(0, 2, 0));
      } else if (huntPhase === 'confrontation' && smilodon) {
        const predatorPos = new THREE.Vector3(...smilodon.position);
        const offset = new THREE.Vector3(
          Math.sin(time * 2) * 2,
          2 + Math.sin(time * 1.5) * 0.5,
          Math.cos(time * 2) * 3
        );
        targetPosition.copy(predatorPos).add(offset);
        targetLookAt.copy(predatorPos).add(new THREE.Vector3(0, 1.2, 0));
      } else if (huntPhase === 'conclusion' && smilodon) {
        const predatorPos = new THREE.Vector3(...smilodon.position);
        const angle = time * 0.4;
        const offset = new THREE.Vector3(
          Math.cos(angle) * 8,
          4 + Math.sin(time * 0.5) * 2,
          Math.sin(angle) * 8
        );
        targetPosition.copy(predatorPos).add(offset);
        targetLookAt.copy(predatorPos).add(new THREE.Vector3(0, 1.5, 0));
      } else if (smilodon) {
        const predatorPos = new THREE.Vector3(...smilodon.position);
        const angle = time * 0.3;
        const offset = new THREE.Vector3(
          Math.cos(angle) * 15,
          8,
          Math.sin(angle) * 15
        );
        targetPosition.copy(predatorPos).add(offset);
        targetLookAt.copy(predatorPos).add(new THREE.Vector3(0, 2, 0));
      }

      cinematicPositionRef.current.lerp(targetPosition, Math.min(1, scaledDelta * 0.5));
      cinematicTargetRef.current.lerp(targetLookAt, Math.min(1, scaledDelta * 0.5));

      camera.position.copy(cinematicPositionRef.current);
      camera.lookAt(cinematicTargetRef.current);
    } else if (cameraMode === 'follow' && smilodon) {
      const predatorPos = new THREE.Vector3(...smilodon.position);
      const predatorRot = smilodon.rotation;
      
      const euler = new THREE.Euler(predatorRot[0], predatorRot[1], predatorRot[2]);
      const forward = new THREE.Vector3(1, 0, 0);
      forward.applyEuler(euler);
      
      const cameraOffset = forward.clone().multiplyScalar(-8);
      cameraOffset.y = 5;
      
      const targetPos = predatorPos.clone().add(cameraOffset);
      const targetLook = predatorPos.clone().add(new THREE.Vector3(0, 1.5, 0));
      
      camera.position.lerp(targetPos, Math.min(1, scaledDelta * 2));
      camera.lookAt(targetLook);
    } else if (cameraMode === 'closeup' && smilodon) {
      const predatorPos = new THREE.Vector3(...smilodon.position);
      const predatorRot = smilodon.rotation;
      
      const euler = new THREE.Euler(predatorRot[0], predatorRot[1], predatorRot[2]);
      const forward = new THREE.Vector3(1, 0, 0);
      forward.applyEuler(euler);
      
      const right = new THREE.Vector3(0, 0, 1);
      right.applyEuler(euler);
      
      const cameraOffset = forward.clone().multiplyScalar(2)
        .add(right.clone().multiplyScalar(2))
        .add(new THREE.Vector3(0, 1.2, 0));
      
      const targetPos = predatorPos.clone().add(cameraOffset);
      const targetLook = predatorPos.clone().add(forward.clone().multiplyScalar(1)).add(new THREE.Vector3(0, 1, 0));
      
      camera.position.lerp(targetPos, Math.min(1, scaledDelta * 3));
      camera.lookAt(targetLook);
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enablePan={true}
      enableZoom={true}
      enableRotate={true}
      minDistance={2}
      maxDistance={80}
      maxPolarAngle={Math.PI / 2 - 0.1}
      dampingFactor={0.05}
      enableDamping
    />
  );
}
