import { useMemo } from 'react';
import * as THREE from 'three';
import type { Obstacle } from '@/types/fluid';
import { obstacleVertexShader, obstacleFragmentShader } from '@/shaders/fluidShader';

interface ObstaclesProps {
  obstacles: Obstacle[];
}

export const Obstacles = ({ obstacles }: ObstaclesProps) => {
  const obstacleData = useMemo(() => {
    return obstacles.map((obstacle, index) => {
      let geometry: THREE.BufferGeometry;
      
      switch (obstacle.type) {
        case 'sphere':
          geometry = new THREE.SphereGeometry(obstacle.size.x / 2, 32, 32);
          break;
        case 'cylinder':
          geometry = new THREE.CylinderGeometry(
            obstacle.size.x / 2,
            obstacle.size.z / 2,
            obstacle.size.y,
            32
          );
          break;
        case 'box':
        default:
          geometry = new THREE.BoxGeometry(
            obstacle.size.x,
            obstacle.size.y,
            obstacle.size.z
          );
          break;
      }

      const material = new THREE.ShaderMaterial({
        vertexShader: obstacleVertexShader,
        fragmentShader: obstacleFragmentShader,
        uniforms: {
          uColor: { value: new THREE.Color(0.3, 0.35, 0.45) },
          uRoughness: { value: 0.3 },
          uMetalness: { value: 0.7 },
        },
        transparent: true,
      });

      return {
        geometry,
        material,
        position: obstacle.position,
        rotation: obstacle.rotation || { x: 0, y: 0, z: 0 },
      };
    });
  }, [obstacles]);

  return (
    <group>
      {obstacleData.map((data, index) => (
        <mesh
          key={index}
          geometry={data.geometry}
          material={data.material}
          position={[data.position.x, data.position.y, data.position.z]}
          rotation={[data.rotation.x, data.rotation.y, data.rotation.z]}
          castShadow
          receiveShadow
        />
      ))}
    </group>
  );
};
