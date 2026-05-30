const SQRT = Math.sqrt;
const EXP = Math.exp;
const COS = Math.cos;
const SIN = Math.sin;
const PI = Math.PI;

export function radialWaveFunction(n, l, r) {
  if (n === 1 && l === 0) {
    return 2 * EXP(-r);
  }
  if (n === 2 && l === 0) {
    return (1 / (2 * SQRT(2))) * (2 - r) * EXP(-r / 2);
  }
  if (n === 2 && l === 1) {
    return (1 / (2 * SQRT(6))) * r * EXP(-r / 2);
  }
  if (n === 3 && l === 0) {
    return (2 / (81 * SQRT(3))) * (27 - 18 * r + 2 * r * r) * EXP(-r / 3);
  }
  if (n === 3 && l === 1) {
    return (4 / (81 * SQRT(6))) * (6 - r) * r * EXP(-r / 3);
  }
  if (n === 3 && l === 2) {
    return (4 / (81 * SQRT(30))) * r * r * EXP(-r / 3);
  }
  return 0;
}

export function realSphericalHarmonic(l, m, theta, phi) {
  if (l === 0 && m === 0) {
    return 1 / (2 * SQRT(PI));
  }

  if (l === 1) {
    if (m === 0) return SQRT(3 / (4 * PI)) * COS(theta);
    if (m === 1) return SQRT(3 / (4 * PI)) * SIN(theta) * COS(phi);
    if (m === -1) return SQRT(3 / (4 * PI)) * SIN(theta) * SIN(phi);
  }

  if (l === 2) {
    if (m === 0) return SQRT(5 / (16 * PI)) * (3 * COS(theta) * COS(theta) - 1);
    if (m === 1) return SQRT(15 / (4 * PI)) * SIN(theta) * COS(theta) * COS(phi);
    if (m === -1) return SQRT(15 / (4 * PI)) * SIN(theta) * COS(theta) * SIN(phi);
    if (m === 2) return SQRT(15 / (16 * PI)) * SIN(theta) * SIN(theta) * COS(2 * phi);
    if (m === -2) return SQRT(15 / (16 * PI)) * SIN(theta) * SIN(theta) * SIN(2 * phi);
  }

  return 0;
}

export function waveFunction(n, l, m, r, theta, phi) {
  const R = radialWaveFunction(n, l, r);
  const Y = realSphericalHarmonic(l, m, theta, phi);
  return R * Y;
}

export function probabilityDensity(n, l, m, r, theta, phi) {
  const psi = waveFunction(n, l, m, r, theta, phi);
  return psi * psi;
}

export const ORBITALS = {
  '1s':    { n: 1, l: 0, m: 0,  name: '1s',    label: '1s' },
  '2s':    { n: 2, l: 0, m: 0,  name: '2s',    label: '2s' },
  '2pz':   { n: 2, l: 1, m: 0,  name: '2p_z',  label: '2p_z' },
  '2px':   { n: 2, l: 1, m: 1,  name: '2p_x',  label: '2p_x' },
  '2py':   { n: 2, l: 1, m: -1, name: '2p_y',  label: '2p_y' },
  '3s':    { n: 3, l: 0, m: 0,  name: '3s',    label: '3s' },
  '3pz':   { n: 3, l: 1, m: 0,  name: '3p_z',  label: '3p_z' },
  '3dz2':  { n: 3, l: 2, m: 0,  name: '3d_z²', label: '3d_z²' },
  '3dxz':  { n: 3, l: 2, m: 1,  name: '3d_xz', label: '3d_xz' },
  '3dyz':  { n: 3, l: 2, m: -1, name: '3d_yz', label: '3d_yz' },
  '3dx2y2':{ n: 3, l: 2, m: 2,  name: '3d_x²-y²', label: '3d_x²-y²' },
  '3dxy':  { n: 3, l: 2, m: -2, name: '3d_xy', label: '3d_xy' },
};

export function getOrbital(key) {
  return ORBITALS[key] || ORBITALS['1s'];
}

export function getSamplingRadius(n) {
  return n * n * 5;
}
