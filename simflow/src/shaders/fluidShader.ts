export const fluidVertexShader = `
  attribute vec3 customColor;
  attribute float size;
  attribute float velocity;
  
  varying vec3 vColor;
  varying float vAlpha;
  varying float vVelocity;
  
  uniform float uTime;
  uniform float uParticleSize;
  
  void main() {
    vColor = customColor;
    vVelocity = velocity;
    
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    
    float distanceFactor = 300.0 / -mvPosition.z;
    gl_PointSize = uParticleSize * size * distanceFactor;
    gl_PointSize = clamp(gl_PointSize, 1.0, 64.0);
    
    float speed = clamp(velocity * 0.5, 0.0, 1.0);
    vAlpha = 0.6 + speed * 0.4;
    
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const fluidFragmentShader = `
  varying vec3 vColor;
  varying float vAlpha;
  varying float vVelocity;
  
  uniform float uGlowIntensity;
  
  void main() {
    vec2 center = gl_PointCoord - vec2(0.5);
    float dist = length(center);
    
    if (dist > 0.5) {
      discard;
    }
    
    float smoothEdge = 1.0 - smoothstep(0.2, 0.5, dist);
    float core = exp(-dist * 6.0);
    float glow = exp(-dist * 2.5) * uGlowIntensity;
    
    vec3 coreColor = vColor * 1.5;
    vec3 glowColor = vColor * 0.8;
    vec3 finalColor = mix(glowColor, coreColor, core) + glow * vColor * 0.3;
    
    float speed = clamp(vVelocity * 0.5, 0.0, 1.0);
    finalColor += vec3(speed * 0.2, speed * 0.1, 0.0);
    
    float alpha = smoothEdge * vAlpha;
    
    gl_FragColor = vec4(finalColor, alpha);
  }
`;

export const obstacleVertexShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewPosition;
  
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vPosition = position;
    
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const obstacleFragmentShader = `
  varying vec3 vNormal;
  varying vec3 vPosition;
  varying vec3 vViewPosition;
  
  uniform vec3 uColor;
  uniform float uRoughness;
  uniform float uMetalness;
  
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    
    vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
    vec3 halfDir = normalize(lightDir + viewDir);
    
    float NdotL = max(dot(normal, lightDir), 0.0);
    float NdotH = max(dot(normal, halfDir), 0.0);
    
    float fresnel = pow(1.0 - max(dot(normal, viewDir), 0.0), 3.0);
    
    vec3 diffuse = uColor * NdotL * 0.6;
    vec3 specular = vec3(1.0) * pow(NdotH, 32.0) * (1.0 - uRoughness) * 0.8;
    
    vec3 ambient = uColor * 0.15;
    
    vec3 finalColor = ambient + diffuse + specular + fresnel * 0.3;
    
    gl_FragColor = vec4(finalColor, 0.9);
  }
`;

export const boundaryVertexShader = `
  varying vec3 vPosition;
  
  void main() {
    vPosition = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const boundaryFragmentShader = `
  varying vec3 vPosition;
  
  uniform vec3 uSize;
  
  void main() {
    vec3 grid = abs(vPosition) / (uSize * 0.5);
    float edgeX = smoothstep(0.98, 1.0, grid.x);
    float edgeY = smoothstep(0.98, 1.0, grid.y);
    float edgeZ = smoothstep(0.98, 1.0, grid.z);
    
    float edge = max(max(edgeX, edgeY), edgeZ);
    
    if (edge < 0.1) {
      discard;
    }
    
    vec3 color = vec3(0.2, 0.4, 0.8) * edge;
    gl_FragColor = vec4(color, edge * 0.3);
  }
`;
