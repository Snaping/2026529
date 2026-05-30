import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '@/store/simulationStore';

function WindParticles() {
  const count = 800;
  const windSpeed = useSimulationStore((s) => s.windSpeed);
  const isRunning = useSimulationStore((s) => s.isRunning);

  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const particleData = useMemo(() => {
    const data = [];
    for (let i = 0; i < count; i++) {
      data.push({
        x: (Math.random() - 0.5) * 120,
        y: Math.random() * 60 + 5,
        z: (Math.random() - 0.5) * 80,
        speed: 0.5 + Math.random() * 0.5,
        size: 0.15 + Math.random() * 0.25,
      });
    }
    return data;
  }, [count]);

  useFrame((_, delta) => {
    if (!meshRef.current || !isRunning) return;
    const speed = windSpeed * 0.6;
    for (let i = 0; i < count; i++) {
      const p = particleData[i];
      p.x += speed * p.speed * delta;
      if (p.x > 60) {
        p.x = -60;
        p.y = Math.random() * 60 + 5;
        p.z = (Math.random() - 0.5) * 80;
      }
      dummy.position.set(p.x, p.y, p.z);
      dummy.scale.setScalar(p.size);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial color="#00E5CC" transparent opacity={0.3} />
    </instancedMesh>
  );
}

function Blade({ rotation, bladeCount, index, rotorRadius, hubRadius }: {
  rotation: number;
  bladeCount: number;
  index: number;
  rotorRadius: number;
  hubRadius: number;
}) {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const chordScale = 0.4;
    s.moveTo(0, 0);
    s.lineTo(chordScale * 0.3, rotorRadius - hubRadius);
    s.lineTo(chordScale * 0.05, rotorRadius - hubRadius);
    s.lineTo(0, 0);
    return s;
  }, [rotorRadius, hubRadius]);

  const angleOffset = (2 * Math.PI * index) / bladeCount;

  return (
    <group rotation={[0, 0, angleOffset]}>
      <mesh position={[0.15, (rotorRadius - hubRadius) / 2 + hubRadius * 0.3, 0]}>
        <extrudeGeometry args={[shape, { depth: 0.8, bevelEnabled: true, bevelThickness: 0.15, bevelSize: 0.1, bevelSegments: 3 }]} />
        <meshStandardMaterial color="#8899aa" metalness={0.8} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Tower({ height }: { height: number }) {
  return (
    <group>
      <mesh position={[0, height / 2, 0]}>
        <cylinderGeometry args={[1.2, 2.2, height, 12]} />
        <meshStandardMaterial color="#556677" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, height + 1.5, 0]}>
        <cylinderGeometry args={[2.5, 3, 3, 12]} />
        <meshStandardMaterial color="#667788" metalness={0.7} roughness={0.2} />
      </mesh>
    </group>
  );
}

function Nacelle() {
  return (
    <mesh position={[1.5, 0, 0]}>
      <boxGeometry args={[5, 3, 3]} />
      <meshStandardMaterial color="#778899" metalness={0.7} roughness={0.2} />
    </mesh>
  );
}

function Ground() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]}>
      <planeGeometry args={[200, 200]} />
      <meshStandardMaterial color="#0a1628" transparent opacity={0.8} />
    </mesh>
  );
}

function GridFloor() {
  const gridRef = useRef<THREE.GridHelper>(null);
  return (
    <gridHelper ref={gridRef} args={[200, 40, '#1a3050', '#0d1f35']} position={[0, 0, 0]} />
  );
}

function HighlightSection({ radialPos, hubRadius, rotorRadius }: { radialPos: number; hubRadius: number; rotorRadius: number }) {
  const r = radialPos;
  const ringInner = r - 0.8;
  const ringOuter = r + 0.8;
  return (
    <mesh position={[0, hubRadius + (r / rotorRadius) * (rotorRadius - hubRadius), 0.6]} rotation={[0, 0, 0]}>
      <ringGeometry args={[ringInner, ringOuter, 32]} />
      <meshBasicMaterial color="#00E5CC" transparent opacity={0.4} side={THREE.DoubleSide} />
    </mesh>
  );
}

export default function WindTurbineScene() {
  const groupRef = useRef<THREE.Group>(null);
  const bladeRotation = useSimulationStore((s) => s.bladeRotation);
  const isRunning = useSimulationStore((s) => s.isRunning);
  const bladeCount = useSimulationStore((s) => s.bladeCount);
  const rotorRadius = useSimulationStore((s) => s.rotorRadius);
  const hubRadius = useSimulationStore((s) => s.hubRadius);
  const windSpeed = useSimulationStore((s) => s.windSpeed);
  const rotationalSpeed = useSimulationStore((s) => s.rotationalSpeed);
  const selectedSection = useSimulationStore((s) => s.selectedSection);
  const bladeSections = useSimulationStore((s) => s.bladeSections);
  const advanceRotation = useSimulationStore((s) => s.advanceRotation);
  const towerHeight = 60;

  useFrame((_, delta) => {
    if (isRunning) {
      advanceRotation(delta);
    }
  });

  const rotRad = (bladeRotation * Math.PI) / 180;
  const sectionRadialPos = bladeSections[selectedSection]?.radialPosition ?? 20;

  return (
    <group>
      <ambientLight intensity={0.3} color="#4488cc" />
      <directionalLight position={[30, 50, 20]} intensity={0.8} color="#ffeedd" />
      <directionalLight position={[-20, 30, -10]} intensity={0.3} color="#6699cc" />
      <pointLight position={[0, towerHeight + 5, 5]} intensity={0.5} color="#00E5CC" />

      <Ground />
      <GridFloor />
      <WindParticles />

      <group position={[0, towerHeight + 2, 0]}>
        <Tower height={towerHeight} />
        <Nacelle />

        <group ref={groupRef} rotation={[0, 0, rotRad]}>
          {Array.from({ length: bladeCount }, (_, i) => (
            <Blade
              key={i}
              rotation={bladeRotation}
              bladeCount={bladeCount}
              index={i}
              rotorRadius={rotorRadius}
              hubRadius={hubRadius}
            />
          ))}
          <mesh rotation={[0, 0, 0]}>
            <cylinderGeometry args={[hubRadius * 0.6, hubRadius * 0.8, 2, 16]} />
            <meshStandardMaterial color="#889999" metalness={0.9} roughness={0.1} />
          </mesh>
          <HighlightSection radialPos={sectionRadialPos} hubRadius={hubRadius} rotorRadius={rotorRadius} />
        </group>
      </group>

      <fog attach="fog" args={['#0a1628', 60, 150]} />
    </group>
  );
}
