export interface JuliaPreset {
  name: string;
  description: string;
  cRe: number;
  cIm: number;
  zoom: number;
  centerX: number;
  centerY: number;
}

export const juliaPresets: JuliaPreset[] = [
  {
    name: '经典海兔',
    description: '最著名的Julia集形态',
    cRe: -0.70176,
    cIm: -0.3842,
    zoom: 1,
    centerX: 0,
    centerY: 0,
  },
  {
    name: '螺旋星系',
    description: '美丽的螺旋结构',
    cRe: -0.835,
    cIm: -0.2321,
    zoom: 1,
    centerX: 0,
    centerY: 0,
  },
  {
    name: '闪电',
    description: '分叉的闪电图案',
    cRe: -0.8,
    cIm: 0.156,
    zoom: 1,
    centerX: 0,
    centerY: 0,
  },
  {
    name: '凤凰',
    description: '对称的羽状图案',
    cRe: -0.7269,
    cIm: 0.1889,
    zoom: 1,
    centerX: 0,
    centerY: 0,
  },
  {
    name: '雪花',
    description: '分形雪花结构',
    cRe: 0.355,
    cIm: 0.355,
    zoom: 1,
    centerX: 0,
    centerY: 0,
  },
  {
    name: '龙鳞',
    description: '鳞片纹理',
    cRe: -0.194,
    cIm: 0.6557,
    zoom: 1,
    centerX: 0,
    centerY: 0,
  },
  {
    name: '宇宙尘埃',
    description: '扩散的星云形态',
    cRe: -0.162,
    cIm: 1.037,
    zoom: 1,
    centerX: 0,
    centerY: 0,
  },
  {
    name: '心脏',
    description: '心形图案',
    cRe: -0.123,
    cIm: 0.745,
    zoom: 1,
    centerX: 0,
    centerY: 0,
  },
];

export const defaultView = {
  centerX: 0,
  centerY: 0,
  zoom: 1,
};
