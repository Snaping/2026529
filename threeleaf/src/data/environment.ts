import { EnvironmentData } from '@/types';

export const ENVIRONMENT_DATA: EnvironmentData[] = [
  { year: 541, oxygenLevel: 13, temperature: 22, seaLevel: 60, co2Level: 4500 },
  { year: 520, oxygenLevel: 14, temperature: 23, seaLevel: 80, co2Level: 4200 },
  { year: 500, oxygenLevel: 15, temperature: 24, seaLevel: 100, co2Level: 4000 },
  { year: 485, oxygenLevel: 16, temperature: 22, seaLevel: 120, co2Level: 3800 },
  { year: 470, oxygenLevel: 17, temperature: 20, seaLevel: 140, co2Level: 3500 },
  { year: 450, oxygenLevel: 18, temperature: 18, seaLevel: 180, co2Level: 3200 },
  { year: 443, oxygenLevel: 15, temperature: 15, seaLevel: 100, co2Level: 3000 },
  { year: 430, oxygenLevel: 16, temperature: 17, seaLevel: 120, co2Level: 2800 },
  { year: 419, oxygenLevel: 17, temperature: 19, seaLevel: 140, co2Level: 2500 },
  { year: 400, oxygenLevel: 19, temperature: 21, seaLevel: 160, co2Level: 2200 },
  { year: 380, oxygenLevel: 22, temperature: 23, seaLevel: 200, co2Level: 1800 },
  { year: 359, oxygenLevel: 20, temperature: 20, seaLevel: 120, co2Level: 1500 },
  { year: 340, oxygenLevel: 25, temperature: 18, seaLevel: 80, co2Level: 1200 },
  { year: 320, oxygenLevel: 30, temperature: 16, seaLevel: 40, co2Level: 900 },
  { year: 299, oxygenLevel: 28, temperature: 18, seaLevel: 60, co2Level: 700 },
  { year: 280, oxygenLevel: 25, temperature: 20, seaLevel: 80, co2Level: 600 },
  { year: 260, oxygenLevel: 23, temperature: 22, seaLevel: 100, co2Level: 500 },
  { year: 252, oxygenLevel: 16, temperature: 25, seaLevel: 20, co2Level: 2000 }
];

export const getEnvironmentAtYear = (year: number): EnvironmentData => {
  let before = ENVIRONMENT_DATA[0];
  let after = ENVIRONMENT_DATA[ENVIRONMENT_DATA.length - 1];

  for (let i = 0; i < ENVIRONMENT_DATA.length - 1; i++) {
    if (year <= ENVIRONMENT_DATA[i].year && year >= ENVIRONMENT_DATA[i + 1].year) {
      before = ENVIRONMENT_DATA[i];
      after = ENVIRONMENT_DATA[i + 1];
      break;
    }
  }

  const range = before.year - after.year;
  const progress = range === 0 ? 0 : (before.year - year) / range;

  return {
    year,
    oxygenLevel: before.oxygenLevel + (after.oxygenLevel - before.oxygenLevel) * progress,
    temperature: before.temperature + (after.temperature - before.temperature) * progress,
    seaLevel: before.seaLevel + (after.seaLevel - before.seaLevel) * progress,
    co2Level: before.co2Level + (after.co2Level - before.co2Level) * progress
  };
};

export const EVOLUTION_ANALYSIS = [
  {
    period: '寒武纪',
    factor: '寒武纪生命大爆发',
    impact: '三叶虫出现并迅速多样化，原始形态为主',
    correlation: '极高'
  },
  {
    period: '奥陶纪',
    factor: '氧气含量上升、海平面升高',
    impact: '体型增大，尾甲发达，游泳能力提升',
    correlation: '高'
  },
  {
    period: '志留纪',
    factor: '奥陶纪末大灭绝后复苏',
    impact: '演化出卷曲防御能力，适应捕食压力',
    correlation: '高'
  },
  {
    period: '泥盆纪',
    factor: '鱼类时代，捕食压力剧增',
    impact: '视力大幅提升，尾甲更发达便于快速逃跑',
    correlation: '极高'
  },
  {
    period: '石炭纪',
    factor: '海洋环境变化、竞争加剧',
    impact: '小型化趋势，转向底栖生活，眼睛退化',
    correlation: '中'
  },
  {
    period: '二叠纪',
    factor: '环境恶化、海洋缺氧',
    impact: '体型进一步缩小，眼睛极度退化，适应深水低氧环境',
    correlation: '高'
  }
];
