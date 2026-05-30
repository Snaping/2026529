import { ASTRONOMICAL_CONSTANTS, VISUAL_SCALE } from '../data/constants';

export const calculateOrbitalPosition = (
  time: number,
  orbitalPeriod: number,
  orbitRadius: number,
  inclination: number = 0
): { x: number; y: number; z: number } => {
  const angularVelocity = (2 * Math.PI) / orbitalPeriod;
  const angle = time * angularVelocity;
  const inclinationRad = (inclination * Math.PI) / 180;
  
  return {
    x: orbitRadius * Math.cos(angle),
    y: orbitRadius * Math.sin(angle) * Math.cos(inclinationRad),
    z: orbitRadius * Math.sin(angle) * Math.sin(inclinationRad),
  };
};

export const checkTransit = (
  venusX: number,
  venusY: number,
  venusZ: number,
  earthX: number,
  earthY: number,
  sunRadius: number = VISUAL_SCALE.SUN_DISPLAY_RADIUS
): { isTransiting: boolean; shadowX: number; shadowY: number; shadowSize: number } => {
  const dx = venusX - earthX;
  const dy = venusY - earthY;
  const dz = venusZ;
  
  const earthDist = Math.sqrt(earthX * earthX + earthY * earthY);
  const venusDist = Math.sqrt(venusX * venusX + venusY * venusY + venusZ * venusZ);
  
  if (dz > 0 || venusDist >= earthDist) {
    return { isTransiting: false, shadowX: 0, shadowY: 0, shadowSize: 0 };
  }
  
  const t = -earthDist / (venusDist - earthDist);
  const shadowX = earthX + t * dx;
  const shadowY = earthY + t * dy;
  
  const shadowDist = Math.sqrt(shadowX * shadowX + shadowY * shadowY);
  const isTransiting = shadowDist < sunRadius;
  
  const shadowSize = VISUAL_SCALE.VENUS_DISPLAY_RADIUS * 0.8;
  
  return {
    isTransiting,
    shadowX,
    shadowY,
    shadowSize,
  };
};

export const formatDistance = (au: number): string => {
  const km = au * ASTRONOMICAL_CONSTANTS.AU;
  if (km >= 1e8) {
    return `${(km / 1e6).toFixed(0)} 万公里`;
  }
  return `${(km / 1e3).toFixed(0)} 千公里`;
};

export const formatAngle = (radians: number): string => {
  const degrees = (radians * 180) / Math.PI;
  return `${degrees.toFixed(2)}°`;
};

export const generateStars = (
  count: number,
  width: number,
  height: number
) => {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.5,
      brightness: Math.random(),
      twinkleSpeed: Math.random() * 0.02 + 0.01,
    });
  }
  return stars;
};

export const updateStarBrightness = <T extends { brightness: number; twinkleSpeed: number }>(
  stars: T[],
  time: number
): T[] => {
  return stars.map(star => ({
    ...star,
    brightness: 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(time * star.twinkleSpeed)),
  }));
};
