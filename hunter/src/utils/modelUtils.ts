import * as THREE from 'three';

export function createBodyMesh(
  geometry: THREE.BufferGeometry,
  color: number,
  roughness: number = 0.8,
  metalness: number = 0
): THREE.Mesh {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function attachSmilodonBody(boneMap: Map<string, THREE.Bone>): void {
  const furColor = 0x8B7355;
  const darkFur = 0x5C4033;
  const creamColor = 0xF5DEB3;

  const root = boneMap.get('root')!;
  const spine3 = boneMap.get('spine3')!;
  const head = boneMap.get('head')!;
  const jaw = boneMap.get('jaw')!;
  const tail1 = boneMap.get('tail1')!;

  const torsoGeo = new THREE.CapsuleGeometry(0.5, 1.2, 4, 8);
  const torso = createBodyMesh(torsoGeo, furColor, 0.85);
  torso.rotation.z = Math.PI / 2;
  torso.position.set(0.3, 0, 0);
  root.add(torso);

  const chestGeo = new THREE.SphereGeometry(0.55, 8, 6);
  chestGeo.scale(1.1, 0.9, 1);
  const chest = createBodyMesh(chestGeo, furColor, 0.85);
  chest.position.set(0.4, 0.05, 0);
  spine3.add(chest);

  const bellyGeo = new THREE.SphereGeometry(0.45, 8, 6);
  bellyGeo.scale(1.2, 0.7, 0.9);
  const belly = createBodyMesh(bellyGeo, creamColor, 0.8);
  belly.position.set(-0.2, -0.2, 0);
  root.add(belly);

  const skullGeo = new THREE.SphereGeometry(0.4, 8, 8);
  skullGeo.scale(1.4, 1.1, 1);
  const skull = createBodyMesh(skullGeo, furColor, 0.85);
  skull.position.set(0.15, 0.05, 0);
  head.add(skull);

  const muzzleGeo = new THREE.SphereGeometry(0.25, 8, 8);
  muzzleGeo.scale(1.5, 0.8, 0.8);
  const muzzle = createBodyMesh(muzzleGeo, creamColor, 0.8);
  muzzle.position.set(0.55, 0, 0);
  head.add(muzzle);

  const noseGeo = new THREE.SphereGeometry(0.08, 6, 6);
  const nose = createBodyMesh(noseGeo, 0x1a1a1a, 0.3);
  nose.position.set(0.85, 0.03, 0);
  head.add(nose);

  const upperJawGeo = new THREE.BoxGeometry(0.4, 0.15, 0.25);
  const upperJaw = createBodyMesh(upperJawGeo, creamColor, 0.8);
  upperJaw.position.set(0.45, -0.1, 0);
  head.add(upperJaw);

  const lowerJawGeo = new THREE.BoxGeometry(0.35, 0.12, 0.22);
  const lowerJaw = createBodyMesh(lowerJawGeo, creamColor, 0.8);
  lowerJaw.position.set(0.1, -0.05, 0);
  jaw.add(lowerJaw);

  const saberGeo = new THREE.ConeGeometry(0.04, 0.28, 6);
  const saberL = createBodyMesh(saberGeo, 0xFFFFF0, 0.2);
  saberL.rotation.x = Math.PI;
  saberL.position.set(0.55, -0.15, 0.12);
  head.add(saberL);

  const saberR = createBodyMesh(saberGeo, 0xFFFFF0, 0.2);
  saberR.rotation.x = Math.PI;
  saberR.position.set(0.55, -0.15, -0.12);
  head.add(saberR);

  const earGeo = new THREE.ConeGeometry(0.12, 0.15, 6);
  const earL = createBodyMesh(earGeo, furColor, 0.85);
  earL.rotation.z = -Math.PI / 6;
  earL.position.set(-0.05, 0.35, 0.3);
  head.add(earL);

  const earR = createBodyMesh(earGeo, furColor, 0.85);
  earR.rotation.z = Math.PI / 6;
  earR.position.set(-0.05, 0.35, -0.3);
  head.add(earR);

  const eyeGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const eyeL = createBodyMesh(eyeGeo, 0x8B4513, 0.1);
  eyeL.position.set(0.3, 0.12, 0.2);
  head.add(eyeL);

  const eyeR = createBodyMesh(eyeGeo, 0x8B4513, 0.1);
  eyeR.position.set(0.3, 0.12, -0.2);
  head.add(eyeR);

  const pupilGeo = new THREE.SphereGeometry(0.03, 6, 6);
  const pupilL = createBodyMesh(pupilGeo, 0x000000, 0);
  pupilL.position.set(0.34, 0.12, 0.2);
  head.add(pupilL);

  const pupilR = createBodyMesh(pupilGeo, 0x000000, 0);
  pupilR.position.set(0.34, 0.12, -0.2);
  head.add(pupilR);

  const tailGeo = new THREE.ConeGeometry(0.15, 0.8, 6);
  const tail = createBodyMesh(tailGeo, furColor, 0.85);
  tail.rotation.z = -Math.PI / 3;
  tail.position.set(-0.3, 0, 0);
  tail1.add(tail);

  const tuftGeo = new THREE.SphereGeometry(0.12, 6, 6);
  const tuft = createBodyMesh(tuftGeo, darkFur, 0.85);
  tuft.position.set(-0.6, -0.3, 0);
  tail1.add(tuft);

  const legParts: { boneName: string; isPaw: boolean; size: [number, number]; offset: [number, number, number] }[] = [
    { boneName: 'upperArmL', isPaw: false, size: [0.18, 0.35], offset: [0, -0.15, 0] },
    { boneName: 'lowerArmL', isPaw: false, size: [0.14, 0.3], offset: [0, -0.15, 0] },
    { boneName: 'pawL', isPaw: true, size: [0.16, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperArmR', isPaw: false, size: [0.18, 0.35], offset: [0, -0.15, 0] },
    { boneName: 'lowerArmR', isPaw: false, size: [0.14, 0.3], offset: [0, -0.15, 0] },
    { boneName: 'pawR', isPaw: true, size: [0.16, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperLegL', isPaw: false, size: [0.2, 0.4], offset: [0, -0.2, 0] },
    { boneName: 'lowerLegL', isPaw: false, size: [0.15, 0.3], offset: [0, -0.15, 0] },
    { boneName: 'footL', isPaw: true, size: [0.18, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperLegR', isPaw: false, size: [0.2, 0.4], offset: [0, -0.2, 0] },
    { boneName: 'lowerLegR', isPaw: false, size: [0.15, 0.3], offset: [0, -0.15, 0] },
    { boneName: 'footR', isPaw: true, size: [0.18, 0.1], offset: [0, -0.05, 0] },
  ];

  for (const part of legParts) {
    const bone = boneMap.get(part.boneName);
    if (!bone) continue;
    const geo = part.isPaw
      ? new THREE.BoxGeometry(part.size[0] * 1.5, part.size[1], part.size[0] * 1.2)
      : new THREE.CapsuleGeometry(part.size[0], part.size[1], 4, 6);
    const color = part.isPaw ? darkFur : furColor;
    const mesh = createBodyMesh(geo, color, 0.85);
    mesh.position.set(part.offset[0], part.offset[1], part.offset[2]);
    bone.add(mesh);
  }

  const stripeGeo = new THREE.BoxGeometry(0.02, 0.3, 0.8);
  for (let i = 0; i < 5; i++) {
    const stripe = createBodyMesh(stripeGeo, darkFur, 0.85);
    stripe.position.set(0.3 - i * 0.2, 0.3 + Math.sin(i) * 0.05, 0);
    stripe.rotation.y = Math.sin(i * 0.5) * 0.2;
    root.add(stripe);
  }
}

export function attachHorseBody(boneMap: Map<string, THREE.Bone>): void {
  const furColor = 0xA0522D;
  const maneColor = 0x2F1810;
  const creamColor = 0xDEB887;

  const root = boneMap.get('root')!;
  const spine3 = boneMap.get('spine3')!;
  const head = boneMap.get('head')!;
  const tail1 = boneMap.get('tail1')!;

  const torsoGeo = new THREE.CapsuleGeometry(0.4, 1.5, 4, 8);
  const torso = createBodyMesh(torsoGeo, furColor, 0.85);
  torso.rotation.z = Math.PI / 2;
  torso.position.set(0.3, 0.2, 0);
  root.add(torso);

  const headGeo = new THREE.SphereGeometry(0.28, 8, 8);
  headGeo.scale(1.3, 1, 0.8);
  const headMesh = createBodyMesh(headGeo, furColor, 0.85);
  headMesh.position.set(0.1, 0.05, 0);
  head.add(headMesh);

  const muzzleGeo = new THREE.BoxGeometry(0.35, 0.2, 0.2);
  const muzzle = createBodyMesh(muzzleGeo, creamColor, 0.8);
  muzzle.position.set(0.4, -0.03, 0);
  head.add(muzzle);

  const maneGeo = new THREE.BoxGeometry(0.4, 0.08, 0.2);
  const mane = createBodyMesh(maneGeo, maneColor, 0.85);
  mane.rotation.z = -Math.PI / 6;
  mane.position.set(-0.1, 0.3, 0);
  head.add(mane);

  const tailGeo = new THREE.CylinderGeometry(0.05, 0.12, 0.8, 6);
  const tail = createBodyMesh(tailGeo, maneColor, 0.85);
  tail.rotation.z = Math.PI / 6;
  tail.position.set(-0.2, 0, 0);
  tail1.add(tail);

  const legParts: { boneName: string; size: [number, number]; offset: [number, number, number]; color: number }[] = [
    { boneName: 'upperArmL', size: [0.1, 0.3], offset: [0, -0.12, 0], color: furColor },
    { boneName: 'lowerArmL', size: [0.08, 0.3], offset: [0, -0.12, 0], color: creamColor },
    { boneName: 'pawL', size: [0.1, 0.06], offset: [0, -0.03, 0], color: 0x1a1a1a },
    { boneName: 'upperArmR', size: [0.1, 0.3], offset: [0, -0.12, 0], color: furColor },
    { boneName: 'lowerArmR', size: [0.08, 0.3], offset: [0, -0.12, 0], color: creamColor },
    { boneName: 'pawR', size: [0.1, 0.06], offset: [0, -0.03, 0], color: 0x1a1a1a },
    { boneName: 'upperLegL', size: [0.12, 0.35], offset: [0, -0.15, 0], color: furColor },
    { boneName: 'lowerLegL', size: [0.09, 0.3], offset: [0, -0.12, 0], color: creamColor },
    { boneName: 'footL', size: [0.1, 0.06], offset: [0, -0.03, 0], color: 0x1a1a1a },
    { boneName: 'upperLegR', size: [0.12, 0.35], offset: [0, -0.15, 0], color: furColor },
    { boneName: 'lowerLegR', size: [0.09, 0.3], offset: [0, -0.12, 0], color: creamColor },
    { boneName: 'footR', size: [0.1, 0.06], offset: [0, -0.03, 0], color: 0x1a1a1a },
  ];

  for (const part of legParts) {
    const bone = boneMap.get(part.boneName);
    if (!bone) continue;
    const geo = part.size[1] > 0.08
      ? new THREE.CapsuleGeometry(part.size[0], part.size[1], 4, 6)
      : new THREE.BoxGeometry(part.size[0] * 1.5, part.size[1], part.size[0] * 1.2);
    const mesh = createBodyMesh(geo, part.color, 0.85);
    mesh.position.set(part.offset[0], part.offset[1], part.offset[2]);
    bone.add(mesh);
  }
}

export function attachMammothBody(boneMap: Map<string, THREE.Bone>): void {
  const furColor = 0x8B4513;
  const darkFur = 0x5D3A1A;
  const ivoryColor = 0xFFFFF0;

  const root = boneMap.get('root')!;
  const head = boneMap.get('head')!;
  const tail1 = boneMap.get('tail1')!;

  const bodyGeo = new THREE.SphereGeometry(1.5, 12, 10);
  bodyGeo.scale(1.5, 1, 1.2);
  const body = createBodyMesh(bodyGeo, furColor, 0.9);
  body.position.set(0.3, 1.5, 0);
  root.add(body);

  const humpGeo = new THREE.SphereGeometry(0.8, 8, 8);
  humpGeo.scale(1, 0.7, 1);
  const hump = createBodyMesh(humpGeo, darkFur, 0.9);
  hump.position.set(0.6, 2.2, 0);
  root.add(hump);

  const headGeo = new THREE.SphereGeometry(0.9, 10, 10);
  headGeo.scale(1, 1.1, 1);
  const headMesh = createBodyMesh(headGeo, furColor, 0.9);
  headMesh.position.set(0.2, 0.2, 0);
  head.add(headMesh);

  const trunkGeo = new THREE.CapsuleGeometry(0.2, 1.2, 6, 8);
  const trunk = createBodyMesh(trunkGeo, furColor, 0.85);
  trunk.rotation.z = Math.PI / 3;
  trunk.position.set(0.6, -0.3, 0);
  head.add(trunk);

  const tuskGeo = new THREE.CylinderGeometry(0.08, 0.15, 1.8, 8);
  const tuskL = createBodyMesh(tuskGeo, ivoryColor, 0.3);
  tuskL.rotation.z = -Math.PI / 4;
  tuskL.rotation.y = -Math.PI / 6;
  tuskL.position.set(0.3, -0.1, 0.4);
  head.add(tuskL);

  const tuskR = createBodyMesh(tuskGeo, ivoryColor, 0.3);
  tuskR.rotation.z = -Math.PI / 4;
  tuskR.rotation.y = Math.PI / 6;
  tuskR.position.set(0.3, -0.1, -0.4);
  head.add(tuskR);

  const earGeo = new THREE.CircleGeometry(0.5, 8);
  const earL = createBodyMesh(earGeo, furColor, 0.9);
  earL.rotation.y = Math.PI / 2;
  earL.position.set(-0.1, 0.2, 0.85);
  head.add(earL);

  const earR = createBodyMesh(earGeo, furColor, 0.9);
  earR.rotation.y = -Math.PI / 2;
  earR.position.set(-0.1, 0.2, -0.85);
  head.add(earR);

  const legParts: { boneName: string; size: [number, number]; offset: [number, number, number] }[] = [
    { boneName: 'upperArmL', size: [0.35, 0.8], offset: [0, -0.35, 0] },
    { boneName: 'lowerArmL', size: [0.3, 0.8], offset: [0, -0.35, 0] },
    { boneName: 'pawL', size: [0.3, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperArmR', size: [0.35, 0.8], offset: [0, -0.35, 0] },
    { boneName: 'lowerArmR', size: [0.3, 0.8], offset: [0, -0.35, 0] },
    { boneName: 'pawR', size: [0.3, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperLegL', size: [0.35, 0.9], offset: [0, -0.4, 0] },
    { boneName: 'lowerLegL', size: [0.3, 0.8], offset: [0, -0.35, 0] },
    { boneName: 'footL', size: [0.3, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperLegR', size: [0.35, 0.9], offset: [0, -0.4, 0] },
    { boneName: 'lowerLegR', size: [0.3, 0.8], offset: [0, -0.35, 0] },
    { boneName: 'footR', size: [0.3, 0.1], offset: [0, -0.05, 0] },
  ];

  for (const part of legParts) {
    const bone = boneMap.get(part.boneName);
    if (!bone) continue;
    const geo = part.size[1] > 0.15
      ? new THREE.CapsuleGeometry(part.size[0], part.size[1], 4, 6)
      : new THREE.BoxGeometry(part.size[0] * 1.5, part.size[1], part.size[0] * 1.2);
    const mesh = createBodyMesh(geo, furColor, 0.9);
    mesh.position.set(part.offset[0], part.offset[1], part.offset[2]);
    bone.add(mesh);
  }

  const tailGeo = new THREE.ConeGeometry(0.2, 0.8, 6);
  const tail = createBodyMesh(tailGeo, darkFur, 0.9);
  tail.rotation.z = Math.PI / 2;
  tail.position.set(-0.3, 0, 0);
  tail1.add(tail);
}

export function attachMegatheriumBody(boneMap: Map<string, THREE.Bone>): void {
  const furColor = 0x6B4423;
  const darkFur = 0x4A2F1A;

  const root = boneMap.get('root')!;
  const head = boneMap.get('head')!;

  const bodyGeo = new THREE.CapsuleGeometry(0.8, 1.8, 6, 10);
  const body = createBodyMesh(bodyGeo, furColor, 0.9);
  body.rotation.z = Math.PI / 2;
  body.position.set(0.2, 1, 0);
  root.add(body);

  const headGeo = new THREE.SphereGeometry(0.45, 8, 8);
  const headMesh = createBodyMesh(headGeo, furColor, 0.9);
  headMesh.position.set(0.15, 0.1, 0);
  head.add(headMesh);

  const snoutGeo = new THREE.BoxGeometry(0.3, 0.25, 0.3);
  const snout = createBodyMesh(snoutGeo, darkFur, 0.85);
  snout.position.set(0.45, 0, 0);
  head.add(snout);

  const legParts: { boneName: string; size: [number, number]; offset: [number, number, number] }[] = [
    { boneName: 'upperArmL', size: [0.25, 0.5], offset: [0, -0.2, 0] },
    { boneName: 'lowerArmL', size: [0.2, 0.4], offset: [0, -0.15, 0] },
    { boneName: 'pawL', size: [0.3, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperArmR', size: [0.25, 0.5], offset: [0, -0.2, 0] },
    { boneName: 'lowerArmR', size: [0.2, 0.4], offset: [0, -0.15, 0] },
    { boneName: 'pawR', size: [0.3, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperLegL', size: [0.3, 0.6], offset: [0, -0.25, 0] },
    { boneName: 'lowerLegL', size: [0.25, 0.5], offset: [0, -0.2, 0] },
    { boneName: 'footL', size: [0.35, 0.1], offset: [0, -0.05, 0] },
    { boneName: 'upperLegR', size: [0.3, 0.6], offset: [0, -0.25, 0] },
    { boneName: 'lowerLegR', size: [0.25, 0.5], offset: [0, -0.2, 0] },
    { boneName: 'footR', size: [0.35, 0.1], offset: [0, -0.05, 0] },
  ];

  for (const part of legParts) {
    const bone = boneMap.get(part.boneName);
    if (!bone) continue;
    const geo = part.size[1] > 0.15
      ? new THREE.CapsuleGeometry(part.size[0], part.size[1], 4, 6)
      : new THREE.BoxGeometry(part.size[0] * 1.5, part.size[1], part.size[0] * 1.2);
    const mesh = createBodyMesh(geo, furColor, 0.9);
    mesh.position.set(part.offset[0], part.offset[1], part.offset[2]);
    bone.add(mesh);
  }
}

export function attachWolfBody(boneMap: Map<string, THREE.Bone>): void {
  const furColor = 0x4A4A4A;
  const lightFur = 0x8B8B8B;
  const darkFur = 0x2D2D2D;

  const root = boneMap.get('root')!;
  const head = boneMap.get('head')!;
  const tail1 = boneMap.get('tail1')!;

  const torsoGeo = new THREE.CapsuleGeometry(0.25, 0.9, 4, 8);
  const torso = createBodyMesh(torsoGeo, furColor, 0.85);
  torso.rotation.z = Math.PI / 2;
  torso.position.set(0.2, -0.3, 0);
  root.add(torso);

  const headGeo = new THREE.SphereGeometry(0.2, 8, 8);
  headGeo.scale(1.2, 1, 0.9);
  const headMesh = createBodyMesh(headGeo, furColor, 0.85);
  headMesh.position.set(0.1, 0.05, 0);
  head.add(headMesh);

  const muzzleGeo = new THREE.BoxGeometry(0.25, 0.12, 0.15);
  const muzzle = createBodyMesh(muzzleGeo, lightFur, 0.8);
  muzzle.position.set(0.3, -0.03, 0);
  head.add(muzzle);

  const earGeo = new THREE.ConeGeometry(0.08, 0.15, 6);
  const earL = createBodyMesh(earGeo, furColor, 0.85);
  earL.rotation.z = -Math.PI / 8;
  earL.position.set(-0.05, 0.2, 0.15);
  head.add(earL);

  const earR = createBodyMesh(earGeo, furColor, 0.85);
  earR.rotation.z = Math.PI / 8;
  earR.position.set(-0.05, 0.2, -0.15);
  head.add(earR);

  const tailGeo = new THREE.CylinderGeometry(0.04, 0.08, 0.6, 6);
  const tail = createBodyMesh(tailGeo, furColor, 0.85);
  tail.rotation.z = -Math.PI / 3;
  tail.position.set(-0.2, 0, 0);
  tail1.add(tail);

  const legParts: { boneName: string; size: [number, number]; offset: [number, number, number]; color: number }[] = [
    { boneName: 'upperArmL', size: [0.06, 0.25], offset: [0, -0.1, 0], color: furColor },
    { boneName: 'lowerArmL', size: [0.05, 0.25], offset: [0, -0.1, 0], color: furColor },
    { boneName: 'pawL', size: [0.06, 0.04], offset: [0, -0.02, 0], color: darkFur },
    { boneName: 'upperArmR', size: [0.06, 0.25], offset: [0, -0.1, 0], color: furColor },
    { boneName: 'lowerArmR', size: [0.05, 0.25], offset: [0, -0.1, 0], color: furColor },
    { boneName: 'pawR', size: [0.06, 0.04], offset: [0, -0.02, 0], color: darkFur },
    { boneName: 'upperLegL', size: [0.07, 0.3], offset: [0, -0.12, 0], color: furColor },
    { boneName: 'lowerLegL', size: [0.06, 0.25], offset: [0, -0.1, 0], color: furColor },
    { boneName: 'footL', size: [0.07, 0.04], offset: [0, -0.02, 0], color: darkFur },
    { boneName: 'upperLegR', size: [0.07, 0.3], offset: [0, -0.12, 0], color: furColor },
    { boneName: 'lowerLegR', size: [0.06, 0.25], offset: [0, -0.1, 0], color: furColor },
    { boneName: 'footR', size: [0.07, 0.04], offset: [0, -0.02, 0], color: darkFur },
  ];

  for (const part of legParts) {
    const bone = boneMap.get(part.boneName);
    if (!bone) continue;
    const geo = part.size[1] > 0.06
      ? new THREE.CapsuleGeometry(part.size[0], part.size[1], 4, 6)
      : new THREE.BoxGeometry(part.size[0] * 1.5, part.size[1], part.size[0] * 1.2);
    const mesh = createBodyMesh(geo, part.color, 0.85);
    mesh.position.set(part.offset[0], part.offset[1], part.offset[2]);
    bone.add(mesh);
  }
}

export function createTree(scale: number = 1): THREE.Group {
  const group = new THREE.Group();
  const trunkGeo = new THREE.CylinderGeometry(0.3 * scale, 0.4 * scale, 4 * scale, 6);
  const trunk = createBodyMesh(trunkGeo, 0x4A3728, 0.95);
  trunk.position.y = 2 * scale;
  group.add(trunk);

  const foliageColors = [0x2D5016, 0x3D6B1E, 0x4A7C24];
  for (let i = 0; i < 3; i++) {
    const foliageGeo = new THREE.ConeGeometry((1.8 - i * 0.4) * scale, (2.5 - i * 0.5) * scale, 6);
    const foliage = createBodyMesh(foliageGeo, foliageColors[i], 0.85);
    foliage.position.y = (3 + i * 1.2) * scale;
    group.add(foliage);
  }

  return group;
}

export function createShrub(scale: number = 1): THREE.Group {
  const group = new THREE.Group();
  const colors = [0x4A7C24, 0x5A8C34, 0x3D6B1E];
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    const radius = 0.3 * scale;
    const sphereGeo = new THREE.SphereGeometry(0.4 * scale, 6, 6);
    const sphere = createBodyMesh(sphereGeo, colors[i % 3], 0.85);
    sphere.position.set(Math.cos(angle) * radius, 0.3 * scale, Math.sin(angle) * radius);
    sphere.scale.y = 0.8;
    group.add(sphere);
  }
  return group;
}

export function createGrassPatch(scale: number = 1): THREE.Group {
  const group = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const bladeGeo = new THREE.ConeGeometry(0.02 * scale, 0.3 * scale, 4);
    const blade = createBodyMesh(bladeGeo, 0x558B2F, 0.9);
    blade.position.set((Math.random() - 0.5) * 0.5 * scale, 0.15 * scale, (Math.random() - 0.5) * 0.5 * scale);
    blade.rotation.z = (Math.random() - 0.5) * 0.5;
    group.add(blade);
  }
  return group;
}

export function createRock(scale: number = 1): THREE.Group {
  const group = new THREE.Group();
  const rockGeo = new THREE.DodecahedronGeometry(0.5 * scale, 0);
  const rock = createBodyMesh(rockGeo, 0x808080, 0.9);
  rock.scale.set(1, 0.6, 0.9);
  rock.position.y = 0.2 * scale;
  rock.rotation.y = Math.random() * Math.PI;
  group.add(rock);
  return group;
}

export function createBone(): THREE.Group {
  const group = new THREE.Group();
  const shaftGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.4, 6);
  const shaft = createBodyMesh(shaftGeo, 0xE8E8E8, 0.7);
  shaft.rotation.z = Math.PI / 2;
  group.add(shaft);
  const endGeo = new THREE.SphereGeometry(0.06, 6, 6);
  const end1 = createBodyMesh(endGeo, 0xE8E8E8, 0.7);
  end1.position.x = 0.2;
  group.add(end1);
  const end2 = createBodyMesh(endGeo, 0xE8E8E8, 0.7);
  end2.position.x = -0.2;
  group.add(end2);
  return group;
}
