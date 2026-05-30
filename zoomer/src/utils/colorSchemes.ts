export interface ColorScheme {
  name: string;
  colors: [number, number, number][];
  speed: number;
}

export const colorSchemes: ColorScheme[] = [
  {
    name: "霓虹科幻",
    colors: [
      [0, 0, 0],
      [0, 7, 100],
      [32, 107, 203],
      [237, 255, 255],
      [255, 170, 0],
      [0, 2, 0],
    ],
    speed: 0.5,
  },
  {
    name: "复古朋克",
    colors: [
      [0, 0, 0],
      [125, 0, 0],
      [255, 50, 0],
      [255, 150, 0],
      [255, 100, 150],
      [255, 50, 200],
    ],
    speed: 0.6,
  },
  {
    name: "灰度艺术",
    colors: [
      [0, 0, 0],
      [30, 30, 30],
      [80, 80, 80],
      [140, 140, 140],
      [200, 200, 200],
      [255, 255, 255],
    ],
    speed: 0.4,
  },
  {
    name: "彩虹光谱",
    colors: [
      [0, 0, 0],
      [255, 0, 0],
      [255, 127, 0],
      [255, 255, 0],
      [0, 255, 0],
      [0, 0, 255],
      [148, 0, 211],
    ],
    speed: 0.7,
  },
  {
    name: "火焰炽热",
    colors: [
      [0, 0, 0],
      [50, 0, 0],
      [150, 20, 0],
      [255, 100, 0],
      [255, 200, 50],
      [255, 255, 200],
    ],
    speed: 0.55,
  },
  {
    name: "深海幽蓝",
    colors: [
      [0, 0, 0],
      [0, 20, 50],
      [0, 50, 100],
      [0, 100, 150],
      [50, 180, 200],
      [150, 220, 255],
    ],
    speed: 0.45,
  },
  {
    name: "极光之夜",
    colors: [
      [0, 0, 0],
      [0, 30, 60],
      [0, 80, 80],
      [0, 150, 100],
      [50, 200, 150],
      [150, 255, 200],
    ],
    speed: 0.5,
  },
  {
    name: "宇宙星云",
    colors: [
      [0, 0, 0],
      [50, 0, 80],
      [100, 20, 120],
      [150, 50, 150],
      [200, 100, 180],
      [255, 150, 200],
    ],
    speed: 0.5,
  },
];

export function interpolateColor(
  colors: [number, number, number][],
  t: number,
  speed: number,
  timeOffset: number
): [number, number, number] {
  const adjustedT = (t * speed + timeOffset) % 1;
  const numColors = colors.length;

  if (numColors === 0) return [0, 0, 0];
  if (numColors === 1) return colors[0];

  const scaledT = adjustedT * (numColors - 1);
  const index = Math.floor(scaledT);
  const frac = scaledT - index;

  const color1 = colors[Math.min(index, numColors - 1)];
  const color2 = colors[Math.min(index + 1, numColors - 1)];

  return [
    Math.round(color1[0] + (color2[0] - color1[0]) * frac),
    Math.round(color1[1] + (color2[1] - color1[1]) * frac),
    Math.round(color1[2] + (color2[2] - color1[2]) * frac),
  ];
}

export function getColorScheme(name: string): ColorScheme {
  return (
    colorSchemes.find((s) => s.name === name) || colorSchemes[0]
  );
}
