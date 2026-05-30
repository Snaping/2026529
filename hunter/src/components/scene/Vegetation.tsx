import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { generatePoissonDiskSampling, terrainNoise, getTerrainHeight } from '../../utils/procedural';
import { createTree, createShrub, createGrassPatch, createRock, createBone } from '../../utils/modelUtils';

const _dummy = new THREE.Object3D();
const _mat4 = new THREE.Matrix4();

export function Vegetation() {
  const treesRef = useRef<THREE.InstancedMesh>(null);
  const shrubsRef = useRef<THREE.InstancedMesh>(null);
  const grassRef = useRef<THREE.InstancedMesh>(null);
  const rocksRef = useRef<THREE.InstancedMesh>(null);
  const frameCountRef = useRef(0);

  const { treeData, shrubData, grassData, rockData } = useMemo(() => {
    const treePoints = generatePoissonDiskSampling(80, 80, 8, 25, 42);
    const shrubPoints = generatePoissonDiskSampling(80, 80, 3, 60, 84);
    const grassPoints = generatePoissonDiskSampling(80, 80, 1.5, 120, 126);
    const rockPoints = generatePoissonDiskSampling(80, 80, 5, 12, 168);
    const bonePoints = generatePoissonDiskSampling(80, 80, 12, 4, 210);

    const processPoints = (points: [number, number][], centerOffset: number = 40) => {
      return points
        .map(([x, z]) => {
          const worldX = x - centerOffset;
          const worldZ = z - centerOffset;
          const height = getTerrainHeight(worldX, worldZ);
          const moisture = Math.abs(terrainNoise.noise(worldX * 0.015, worldZ * 0.015));
          return { x: worldX, z: worldZ, height, moisture };
        })
        .filter(({ height }) => height > -0.5 && height < 2);
    };

    return {
      treeData: processPoints(treePoints).filter(({ moisture }) => moisture > 0.3),
      shrubData: processPoints(shrubPoints).filter(({ moisture }) => moisture > 0.2),
      grassData: processPoints(grassPoints),
      rockData: [...processPoints(rockPoints), ...processPoints(bonePoints).map(d => ({ ...d, isBone: true }))],
    };
  }, []);

  const treeInstances = useMemo(() => {
    const matrices: number[] = [];
    const colors: number[] = [];

    for (let i = 0; i < treeData.length; i++) {
      const { x, z, height } = treeData[i];
      const scale = 0.8 + Math.random() * 0.8;

      _dummy.position.set(x, height, z);
      _dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      _dummy.scale.set(scale, scale, scale);
      _dummy.updateMatrix();

      matrices.push(..._dummy.matrix.elements);

      const colorVariation = 0.9 + Math.random() * 0.2;
      colors.push(colorVariation, colorVariation, colorVariation);
    }

    return { matrices: new Float32Array(matrices), colors: new Float32Array(colors), count: treeData.length };
  }, [treeData]);

  const shrubInstances = useMemo(() => {
    const matrices: number[] = [];

    for (let i = 0; i < shrubData.length; i++) {
      const { x, z, height } = shrubData[i];
      const scale = 0.6 + Math.random() * 0.8;

      _dummy.position.set(x, height, z);
      _dummy.rotation.set(0, Math.random() * Math.PI * 2, 0);
      _dummy.scale.set(scale, scale * (0.8 + Math.random() * 0.4), scale);
      _dummy.updateMatrix();

      matrices.push(..._dummy.matrix.elements);
    }

    return { matrices: new Float32Array(matrices), count: shrubData.length };
  }, [shrubData]);

  const grassInstances = useMemo(() => {
    const matrices: number[] = [];

    for (let i = 0; i < grassData.length; i++) {
      const { x, z, height } = grassData[i];
      const scale = 0.5 + Math.random() * 1;

      _dummy.position.set(x, height, z);
      _dummy.rotation.set(0, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.3);
      _dummy.scale.set(scale, scale, scale);
      _dummy.updateMatrix();

      matrices.push(..._dummy.matrix.elements);
    }

    return { matrices: new Float32Array(matrices), count: grassData.length };
  }, [grassData]);

  const rockInstances = useMemo(() => {
    const matrices: number[] = [];

    for (let i = 0; i < rockData.length; i++) {
      const { x, z, height, isBone } = rockData[i] as any;
      const scale = isBone ? 1 : 0.5 + Math.random() * 1.5;

      _dummy.position.set(x, height, z);
      _dummy.rotation.set(Math.random() * Math.PI * 2, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3);
      _dummy.scale.set(scale, scale * (0.6 + Math.random() * 0.4), scale);
      _dummy.updateMatrix();

      matrices.push(..._dummy.matrix.elements);
    }

    return { matrices: new Float32Array(matrices), count: rockData.length };
  }, [rockData]);

  const grassOriginalMatrices = useMemo(() => {
    return new Float32Array(grassInstances.matrices);
  }, [grassInstances.matrices]);

  useFrame((state) => {
    frameCountRef.current++;
    const time = state.clock.elapsedTime;

    if (grassRef.current && frameCountRef.current % 3 === 0) {
      const positions = grassRef.current.instanceMatrix;
      const count = grassInstances.count;

      for (let i = 0; i < count; i++) {
        _mat4.fromArray(grassOriginalMatrices, i * 16);
        _mat4.decompose(_dummy.position, _dummy.quaternion, _dummy.scale);

        const windOffset = Math.sin(time * 2 + i * 0.5) * 0.05;
        _dummy.rotation.set(0, _dummy.rotation.y, windOffset);
        _dummy.updateMatrix();

        positions.set(_dummy.matrix.elements, i * 16);
      }
      positions.needsUpdate = true;
    }
  });

  const treeGeo = useMemo(() => {
    const group = createTree(1);
    const merged = mergeGroupGeometry(group);
    return merged;
  }, []);

  const shrubGeo = useMemo(() => {
    const group = createShrub(1);
    const merged = mergeGroupGeometry(group);
    return merged;
  }, []);

  const grassGeo = useMemo(() => {
    const group = createGrassPatch(1);
    const merged = mergeGroupGeometry(group);
    return merged;
  }, []);

  const rockGeo = useMemo(() => {
    const group = createRock(1);
    const merged = mergeGroupGeometry(group);
    return merged;
  }, []);

  return (
    <>
      <instancedMesh
        ref={treesRef}
        args={[treeGeo, undefined, treeInstances.count]}
        castShadow
        receiveShadow
        instanceMatrix={new THREE.InstancedBufferAttribute(treeInstances.matrices, 16)}
      >
        <meshStandardMaterial
          color="#4A7C24"
          roughness={0.85}
          metalness={0.05}
        />
      </instancedMesh>

      <instancedMesh
        ref={shrubsRef}
        args={[shrubGeo, undefined, shrubInstances.count]}
        castShadow
        receiveShadow
        instanceMatrix={new THREE.InstancedBufferAttribute(shrubInstances.matrices, 16)}
      >
        <meshStandardMaterial
          color="#558B2F"
          roughness={0.85}
          metalness={0.05}
        />
      </instancedMesh>

      <instancedMesh
        ref={grassRef}
        args={[grassGeo, undefined, grassInstances.count]}
        receiveShadow
        instanceMatrix={new THREE.InstancedBufferAttribute(grassInstances.matrices, 16)}
      >
        <meshStandardMaterial
          color="#6B8E23"
          roughness={0.9}
          metalness={0}
        />
      </instancedMesh>

      <instancedMesh
        ref={rocksRef}
        args={[rockGeo, undefined, rockInstances.count]}
        castShadow
        receiveShadow
        instanceMatrix={new THREE.InstancedBufferAttribute(rockInstances.matrices, 16)}
      >
        <meshStandardMaterial
          color="#808080"
          roughness={0.9}
          metalness={0.1}
        />
      </instancedMesh>
    </>
  );
}

function mergeGroupGeometry(group: THREE.Group): THREE.BufferGeometry {
  const geometries: THREE.BufferGeometry[] = [];

  group.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry) {
      const cloned = child.geometry.clone();
      cloned.applyMatrix4(child.matrixWorld);
      geometries.push(cloned);
    }
  });

  if (geometries.length === 0) {
    return new THREE.BufferGeometry();
  }

  const merged = mergeBufferGeometries(geometries);
  return merged;
}

function mergeBufferGeometries(geometries: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const result = new THREE.BufferGeometry();

  let vertexCount = 0;
  const attributes: { [key: string]: number[] } = {};
  const indices: number[] = [];

  for (const geo of geometries) {
    const geoAttributes = geo.attributes;
    const geoIndex = geo.index;

    for (const name in geoAttributes) {
      if (!attributes[name]) {
        attributes[name] = [];
      }

      const attr = geoAttributes[name] as THREE.BufferAttribute;
      const itemSize = attr.itemSize;

      for (let i = 0; i < attr.count; i++) {
        for (let j = 0; j < itemSize; j++) {
          attributes[name].push(attr.getComponent(i, j));
        }
      }
    }

    if (geoIndex) {
      for (let i = 0; i < geoIndex.count; i++) {
        indices.push(geoIndex.getX(i) + vertexCount);
      }
    } else {
      for (let i = 0; i < (geo.attributes.position?.count || 0); i++) {
        indices.push(i + vertexCount);
      }
    }

    vertexCount += geo.attributes.position?.count || 0;
  }

  for (const name in attributes) {
    const itemSize = geometries[0].attributes[name]?.itemSize || 3;
    result.setAttribute(name, new THREE.Float32BufferAttribute(attributes[name], itemSize));
  }

  if (indices.length > 0) {
    result.setIndex(indices);
  }

  return result;
}
