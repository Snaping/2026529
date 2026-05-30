import { useMemo } from 'react';
import * as THREE from 'three';

export const Lighting = () => {
  const lights = useMemo(() => {
    return [
      {
        type: 'directional',
        position: [5, 10, 5] as [number, number, number],
        intensity: 1.2,
        color: 0xffffff,
        castShadow: true,
        shadowMapSize: 2048,
      },
      {
        type: 'directional',
        position: [-5, 3, -5] as [number, number, number],
        intensity: 0.4,
        color: 0x88ccff,
        castShadow: false,
      },
      {
        type: 'point',
        position: [0, 5, 0] as [number, number, number],
        intensity: 0.5,
        color: 0x00aaff,
        distance: 20,
        decay: 2,
      },
      {
        type: 'ambient',
        intensity: 0.3,
        color: 0x404060,
      },
    ];
  }, []);

  return (
    <group>
      {lights.map((light, index) => {
        if (light.type === 'directional') {
          return (
            <directionalLight
              key={index}
              position={light.position}
              intensity={light.intensity}
              color={light.color}
              castShadow={light.castShadow}
              shadow-mapSize-width={light.shadowMapSize}
              shadow-mapSize-height={light.shadowMapSize}
              shadow-camera-far={50}
              shadow-camera-left={-20}
              shadow-camera-right={20}
              shadow-camera-top={20}
              shadow-camera-bottom={-20}
            />
          );
        } else if (light.type === 'point') {
          return (
            <pointLight
              key={index}
              position={light.position}
              intensity={light.intensity}
              color={light.color}
              distance={light.distance}
              decay={light.decay}
            />
          );
        } else {
          return (
            <ambientLight
              key={index}
              intensity={light.intensity}
              color={light.color}
            />
          );
        }
      })}
    </group>
  );
};
