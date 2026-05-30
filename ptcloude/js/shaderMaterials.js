import * as THREE from 'three';

const vertexShader = `
  attribute float aAlpha;
  attribute vec3 aColor;

  varying float vAlpha;
  varying vec3 vColor;

  uniform float uPointSize;
  uniform float uPixelRatio;

  void main() {
    vAlpha = aAlpha;
    vColor = aColor;

    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uPointSize * uPixelRatio * (300.0 / -mvPosition.z);
    gl_PointSize = max(gl_PointSize, 1.0);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  varying float vAlpha;
  varying vec3 vColor;

  void main() {
    vec2 center = gl_PointCoord - 0.5;
    float dist = length(center);

    if (dist > 0.5) discard;

    float glow = exp(-dist * dist * 8.0);
    float core = exp(-dist * dist * 32.0);

    float alpha = (glow * 0.4 + core * 0.6) * vAlpha;

    vec3 color = vColor * (glow * 0.7 + core * 0.3) + vec3(1.0) * core * 0.2;

    gl_FragColor = vec4(color, alpha);
  }
`;

export function createCloudMaterial(options = {}) {
  const { pointSize = 2.0, pixelRatio = 1.0 } = options;

  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uPointSize: { value: pointSize },
      uPixelRatio: { value: pixelRatio },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

export function updateMaterialUniforms(material, { pointSize, pixelRatio } = {}) {
  if (!material || !material.uniforms) return;
  if (pointSize !== undefined) material.uniforms.uPointSize.value = pointSize;
  if (pixelRatio !== undefined) material.uniforms.uPixelRatio.value = pixelRatio;
}

export function createNucleusSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.15, 'rgba(200, 220, 255, 0.9)');
  gradient.addColorStop(0.4, 'rgba(100, 160, 255, 0.3)');
  gradient.addColorStop(1, 'rgba(50, 100, 255, 0)');

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 64, 64);

  const texture = new THREE.CanvasTexture(canvas);

  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const sprite = new THREE.Sprite(material);
  sprite.scale.set(0.5, 0.5, 1);
  return sprite;
}

export function createAxisHelper(size) {
  const group = new THREE.Group();
  const axisLength = size || 5;

  const colors = [0xff4444, 0x44ff44, 0x4488ff];
  const directions = [
    new THREE.Vector3(axisLength, 0, 0),
    new THREE.Vector3(0, axisLength, 0),
    new THREE.Vector3(0, 0, axisLength),
  ];

  directions.forEach((dir, i) => {
    const geometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      dir,
    ]);
    const material = new THREE.LineBasicMaterial({
      color: colors[i],
      transparent: true,
      opacity: 0.25,
    });
    group.add(new THREE.Line(geometry, material));
  });

  return group;
}
