export const ASTRONOMICAL_CONSTANTS = {
  SUN_RADIUS: 695700,
  VENUS_RADIUS: 6051.8,
  EARTH_RADIUS: 6371,
  VENUS_ORBIT_RADIUS: 108200000,
  EARTH_ORBIT_RADIUS: 149600000,
  VENUS_ORBITAL_PERIOD: 224.7,
  EARTH_ORBITAL_PERIOD: 365.25,
  VENUS_ORBIT_INCLINATION: 3.39471,
  AU: 149597870.7,
} as const;

export const VISUAL_SCALE = {
  SUN_DISPLAY_RADIUS: 80,
  VENUS_DISPLAY_RADIUS: 6,
  EARTH_DISPLAY_RADIUS: 8,
  VENUS_ORBIT_SCALE: 180,
  EARTH_ORBIT_SCALE: 280,
} as const;

export const COLORS = {
  space: '#0a0e27',
  spaceGradient: ['#0a0e27', '#1a1f3a', '#0d1330'],
  sun: '#ffd700',
  sunCore: '#fff8dc',
  sunCorona: '#ff8c00',
  venus: '#e6a64b',
  venusAtmosphere: '#d4a574',
  earth: '#4a90d9',
  earthLand: '#2d8f4e',
  orbit: 'rgba(255, 255, 255, 0.15)',
  trajectory: '#4fc3f7',
  trajectoryGlow: 'rgba(79, 195, 247, 0.3)',
  shadow: 'rgba(0, 0, 0, 0.85)',
  card: 'rgba(255, 255, 255, 0.08)',
  cardBorder: 'rgba(255, 255, 255, 0.12)',
  cardGlow: 'rgba(255, 215, 0, 0.1)',
  textPrimary: '#f5f5f5',
  textSecondary: '#a0aec0',
  accentGold: '#ffd700',
  accentBlue: '#4fc3f7',
  accentOrange: '#e6a64b',
  mathCategory: '#f472b6',
  physicsCategory: '#60a5fa',
  astronomyCategory: '#34d399',
} as const;

export const ANIMATION_CONFIG = {
  baseSpeed: 0.002,
  minSpeed: 0.1,
  maxSpeed: 5,
  defaultSpeed: 1,
  defaultViewScale: 1,
  minViewScale: 0.5,
  maxViewScale: 2,
  starCount: 200,
  twinkleIntensity: 0.4,
} as const;
