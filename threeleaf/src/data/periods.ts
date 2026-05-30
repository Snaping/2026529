import { GeologicPeriod } from '@/types';

export const GEOLOGIC_PERIODS: GeologicPeriod[] = [
  {
    id: 'cambrian',
    name: 'Cambrian',
    nameCN: '寒武纪',
    startYear: 541,
    endYear: 485,
    color: '#7CA982',
    description: '生命大爆发时期，三叶虫首次出现并迅速多样化'
  },
  {
    id: 'ordovician',
    name: 'Ordovician',
    nameCN: '奥陶纪',
    startYear: 485,
    endYear: 443,
    color: '#5B8C5A',
    description: '海洋生物进一步繁盛，三叶虫体型增大'
  },
  {
    id: 'silurian',
    name: 'Silurian',
    nameCN: '志留纪',
    startYear: 443,
    endYear: 419,
    color: '#4A6C6F',
    description: '生物复苏，三叶虫演化出复杂防御结构'
  },
  {
    id: 'devonian',
    name: 'Devonian',
    nameCN: '泥盆纪',
    startYear: 419,
    endYear: 359,
    color: '#AF3E4D',
    description: '鱼类时代，三叶虫形态多样化达到顶峰'
  },
  {
    id: 'carboniferous',
    name: 'Carboniferous',
    nameCN: '石炭纪',
    startYear: 359,
    endYear: 299,
    color: '#654236',
    description: '巨型昆虫时代，三叶虫逐渐衰退'
  },
  {
    id: 'permian',
    name: 'Permian',
    nameCN: '二叠纪',
    startYear: 299,
    endYear: 252,
    color: '#F0A202',
    description: '古生代末期，大灭绝前三叶虫最后的形态'
  }
];

export const TOTAL_DURATION = GEOLOGIC_PERIODS[0].startYear - GEOLOGIC_PERIODS[GEOLOGIC_PERIODS.length - 1].endYear;

export const getPeriodByYear = (year: number): GeologicPeriod | undefined => {
  return GEOLOGIC_PERIODS.find(period => year <= period.startYear && year >= period.endYear);
};

export const getYearProgress = (year: number): number => {
  const startYear = GEOLOGIC_PERIODS[0].startYear;
  const endYear = GEOLOGIC_PERIODS[GEOLOGIC_PERIODS.length - 1].endYear;
  return (startYear - year) / (startYear - endYear);
};
