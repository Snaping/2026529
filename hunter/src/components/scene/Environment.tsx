import { useRef, useMemo, useEffect } from 'react';
import * as THREE from 'three';
import { Sky } from '@react-three/drei';
import { getTerrainHeight, getTerrainColor } from '../../utils/procedural';

export function Environment() {
  const terrainRef = useRef<THREE.Mesh>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const ambientRef = useRef<THREE.AmbientLight>(null);

  const { geometry } = useMemo(() => {
    const size = 100;
    const segments = 64;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    const positions = geo.attributes.position;
    const colorArray = new Float32Array(positions.count * 3);

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const z = positions.getZ(i);
      const height = getTerrainHeight(x, z);
      positions.setY(i, height);

      const color = getTerrainColor(x, z, height);
      colorArray[i * 3] = color[0];
      colorArray[i * 3 + 1] = color[1];
      colorArray[i * 3 + 2] = color[2];
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
    geo.computeVertexNormals();

    return { geometry: geo };
  }, []);

  const terrainMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.9,
      metalness: 0.05,
      flatShading: false,
    });
  }, []);

  useEffect(() => {
    if (sunRef.current) {
      const sunAngle = 0.75;
      const sunHeight = Math.sin(sunAngle * Math.PI) * 50;
      const sunDistance = Math.cos(sunAngle * Math.PI) * 30;
      sunRef.current.position.set(sunDistance, sunHeight, -20);

      const intensity = 1.5 + Math.sin(sunAngle * Math.PI) * 0.5;
      sunRef.current.intensity = intensity;

      sunRef.current.color.setHSL(0.08 + (1 - sunAngle) * 0.1, 0.8, 0.6 + sunAngle * 0.2);
    }

    if (ambientRef.current) {
      ambientRef.current.color.setHSL(0.6, 0.3, 0.3);
    }
  }, []);

  return (
    <>
      <Sky
        distance={450000}
        sunPosition={[30, 25, -20]}
        turbidity={8}
        rayleigh={2}
        mieCoefficient={0.005}
        mieDirectionalG={0.8}
      />

      <ambientLight ref={ambientRef} intensity={0.3} />

      <directionalLight
        ref={sunRef}
        position={[30, 25, -20]}
        intensity={1.5}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={100}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-bias={-0.0001}
      />

      <hemisphereLight
        color="#87CEEB"
        groundColor="#8B7355"
        intensity={0.4}
      />

      <mesh
        ref={terrainRef}
        geometry={geometry}
        material={terrainMaterial}
        receiveShadow
        rotation={[0, 0, 0]}
      />

      <fog
        attach="fog"
        args={['#C4A484', 40, 80]}
      />
    </>
  );
}
