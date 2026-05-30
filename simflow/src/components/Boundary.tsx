import { useMemo } from 'react';
import * as THREE from 'three';
import type { Vector3 } from '@/types/fluid';
import { boundaryVertexShader, boundaryFragmentShader } from '@/shaders/fluidShader';

interface BoundaryProps {
  size: Vector3;
}

export const Boundary = ({ size }: BoundaryProps) => {
  const geometry = useMemo(() => {
    return new THREE.BoxGeometry(size.x, size.y, size.z);
  }, [size]);

  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: boundaryVertexShader,
      fragmentShader: boundaryFragmentShader,
      uniforms: {
        uSize: { value: new THREE.Vector3(size.x, size.y, size.z) },
      },
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
    });
  }, [size]);

  const floorGeometry = useMemo(() => {
    return new THREE.PlaneGeometry(size.x * 1.2, size.z * 1.2);
  }, [size]);

  const floorMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: 0x0a0a1a,
      roughness: 0.8,
      metalness: 0.2,
      transparent: true,
      opacity: 0.6,
    });
  }, []);

  const gridHelper = useMemo(() => {
    return new THREE.GridHelper(Math.max(size.x, size.z) * 1.2, 20, 0x1e3a5f, 0x1e3a5f);
  }, [size]);

  return (
    <group>
      <mesh geometry={geometry} material={material} />
      
      <mesh
        geometry={floorGeometry}
        material={floorMaterial}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -size.y / 2 - 0.01, 0]}
        receiveShadow
      />
      
      <primitive
        object={gridHelper}
        position={[0, -size.y / 2 + 0.01, 0]}
      />
    </group>
  );
};
