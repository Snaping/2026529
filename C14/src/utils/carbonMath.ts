export const HALF_LIFE_C14 = 5730;

export function calculateRemainingRatio(years: number): number {
  if (years <= 0) return 100;
  return Math.pow(0.5, years / HALF_LIFE_C14) * 100;
}

export function calculateAge(ratio: number): number {
  if (ratio >= 100) return 0;
  if (ratio <= 0) return Infinity;
  return -HALF_LIFE_C14 * Math.log2(ratio / 100);
}

export function calculateHalfLives(years: number): number {
  return years / HALF_LIFE_C14;
}

export function formatNumber(num: number, decimals: number = 2): string {
  return num.toLocaleString('zh-CN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function generateDecayData(maxYears: number, points: number = 100): Array<{ years: number; ratio: number }> {
  const data = [];
  for (let i = 0; i <= points; i++) {
    const years = (maxYears / points) * i;
    data.push({
      years,
      ratio: calculateRemainingRatio(years),
    });
  }
  return data;
}

export const demoSteps = [
  { id: 1, title: '样本采集', description: '从古董中提取有机物质样本', duration: 2000 },
  { id: 2, title: '实验室处理', description: '净化样本，去除污染物质', duration: 2000 },
  { id: 3, title: '碳14检测', description: '使用加速器质谱仪测量碳14比例', duration: 2500 },
  { id: 4, title: '年代计算', description: '根据衰变公式计算样本年代', duration: 2000 },
  { id: 5, title: '结果公布', description: '得出古董的真实年代', duration: 1500 },
];
