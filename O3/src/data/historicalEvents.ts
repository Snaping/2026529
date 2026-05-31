import { HistoricalEvent } from '@/types/ozone';

export const historicalEvents: HistoricalEvent[] = [
  { year: 1979, event: '卫星观测开始记录南极臭氧数据', type: 'scientific' },
  { year: 1985, event: '法曼等人发现南极臭氧洞', type: 'scientific' },
  { year: 1987, event: '蒙特利尔议定书签署', type: 'policy' },
  { year: 1989, event: '蒙特利尔议定书生效', type: 'policy' },
  { year: 1993, event: '臭氧洞面积达到历史峰值之一', type: 'milestone' },
  { year: 1995, event: 'CFC生产在发达国家停止', type: 'policy' },
  { year: 2000, event: '记录到最大臭氧洞面积 (~29.9百万km²)', type: 'milestone' },
  { year: 2006, event: '臭氧洞面积第二大记录', type: 'milestone' },
  { year: 2010, event: '发展中国家CFC淘汰完成', type: 'policy' },
  { year: 2016, event: '科学家确认臭氧层开始恢复', type: 'scientific' },
  { year: 2020, event: '异常小的臭氧洞（气象条件影响）', type: 'milestone' },
  { year: 2023, event: '持续观察到臭氧洞缓慢恢复趋势', type: 'scientific' },
];
