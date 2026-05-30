export interface ColorMap {
  name: string;
  colors: [number, number, number][];
}

export const colorMaps: ColorMap[] = [
  {
    name: '霓虹渐变',
    colors: [
      [0, 0, 0],
      [0, 255, 255],
      [255, 0, 255],
      [255, 215, 0],
      [255, 0, 0],
      [255, 255, 255],
    ],
  },
  {
    name: '火焰',
    colors: [
      [0, 0, 0],
      [32, 0, 0],
      [128, 0, 0],
      [255, 64, 0],
      [255, 192, 0],
      [255, 255, 255],
    ],
  },
  {
    name: '海洋',
    colors: [
      [0, 0, 32],
      [0, 32, 128],
      [0, 128, 255],
      [0, 255, 255],
      [128, 255, 255],
      [255, 255, 255],
    ],
  },
  {
    name: '森林',
    colors: [
      [0, 16, 0],
      [0, 64, 0],
      [0, 160, 0],
      [64, 255, 64],
      [192, 255, 128],
      [255, 255, 255],
    ],
  },
  {
    name: '紫晶',
    colors: [
      [0, 0, 0],
      [64, 0, 128],
      [128, 0, 255],
      [192, 64, 255],
      [255, 128, 255],
      [255, 255, 255],
    ],
  },
  {
    name: '灰度',
    colors: [
      [0, 0, 0],
      [64, 64, 64],
      [128, 128, 128],
      [192, 192, 192],
      [224, 224, 224],
      [255, 255, 255],
    ],
  },
];

export function getColorFromMap(
  iteration: number,
  maxIterations: number,
  colorMap: ColorMap,
  smooth: boolean = true
): [number, number, number] {
  if (!isFinite(iteration) || iteration < 0 || iteration >= maxIterations) {
    return [0, 0, 0];
  }

  const t = Math.max(0, Math.min(1, iteration / maxIterations));
  const colors = colorMap.colors;
  const numColors = colors.length;

  const scaledT = t * (numColors - 1);
  const index = Math.min(Math.floor(scaledT), numColors - 2);
  const fraction = scaledT - Math.floor(scaledT);

  const color1 = colors[index];
  const color2 = colors[index + 1];

  if (smooth) {
    return [
      Math.round(color1[0] + (color2[0] - color1[0]) * fraction),
      Math.round(color1[1] + (color2[1] - color1[1]) * fraction),
      Math.round(color1[2] + (color2[2] - color1[2]) * fraction),
    ];
  }

  return color1;
}
