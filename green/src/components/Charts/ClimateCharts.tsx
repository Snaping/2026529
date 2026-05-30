import { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import { climateZones } from '../../data/climateZones';

export const TemperatureChart = () => {
  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(12, 25, 41, 0.9)',
      borderColor: 'rgba(255, 255, 255, 0.2)',
      textStyle: { color: '#fff' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: climateZones.map(z => z.name.replace('带', '')),
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 11, rotate: 30 }
    },
    yAxis: {
      type: 'value',
      name: '温度 (°C)',
      nameTextStyle: { color: 'rgba(255, 255, 255, 0.6)' },
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }
    },
    series: [
      {
        name: '最低温度',
        type: 'bar',
        stack: 'temp',
        data: climateZones.map(z => z.avgTemperature.min),
        itemStyle: { color: '#7dd3fc' },
        barWidth: '40%'
      },
      {
        name: '温度范围',
        type: 'bar',
        stack: 'temp',
        data: climateZones.map(z => z.avgTemperature.max - z.avgTemperature.min),
        itemStyle: { 
          color: (params: any) => climateZones[params.dataIndex].color 
        }
      }
    ]
  }), []);

  return (
    <div className="glass-panel p-4">
      <h3 className="text-lg font-semibold text-white mb-4">各气候带温度对比</h3>
      <ReactECharts option={option} style={{ height: '280px' }} />
    </div>
  );
};

export const PrecipitationChart = () => {
  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(12, 25, 41, 0.9)',
      borderColor: 'rgba(255, 255, 255, 0.2)',
      textStyle: { color: '#fff' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'category',
      data: climateZones.map(z => z.name.replace('带', '')),
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 11, rotate: 30 }
    },
    yAxis: {
      type: 'value',
      name: '降水量 (mm/年)',
      nameTextStyle: { color: 'rgba(255, 255, 255, 0.6)' },
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }
    },
    series: [
      {
        name: '年降水量',
        type: 'bar',
        data: climateZones.map(z => (z.avgPrecipitation.min + z.avgPrecipitation.max) / 2),
        itemStyle: {
          color: (params: any) => ({
            type: 'linear',
            x: 0, y: 0, x2: 0, y2: 1,
            colorStops: [
              { offset: 0, color: climateZones[params.dataIndex].color },
              { offset: 1, color: climateZones[params.dataIndex].color + '60' }
            ]
          }),
          borderRadius: [4, 4, 0, 0]
        },
        barWidth: '50%'
      }
    ]
  }), []);

  return (
    <div className="glass-panel p-4">
      <h3 className="text-lg font-semibold text-white mb-4">各气候带年降水量对比</h3>
      <ReactECharts option={option} style={{ height: '280px' }} />
    </div>
  );
};

export const BiodiversityChart = () => {
  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(12, 25, 41, 0.9)',
      borderColor: 'rgba(255, 255, 255, 0.2)',
      textStyle: { color: '#fff' }
    },
    radar: {
      indicator: [
        { name: '生物多样性', max: 100 },
        { name: '林冠密度', max: 100 },
        { name: '植被高度', max: 50 },
        { name: '温度适宜度', max: 100 },
        { name: '降水充足度', max: 100 }
      ],
      radius: '60%',
      axisName: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 11 },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } },
      splitArea: { areaStyle: { color: ['rgba(255, 255, 255, 0.02)', 'rgba(255, 255, 255, 0.05)'] } },
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } }
    },
    series: [{
      type: 'radar',
      data: climateZones.slice(0, 4).map(zone => ({
        value: [
          zone.vegetation.biodiversityIndex,
          zone.vegetation.canopyDensity * 100,
          zone.vegetation.averageHeight,
          Math.min(100, Math.max(0, (zone.avgTemperature.max + zone.avgTemperature.min) / 2 + 30)),
          Math.min(100, ((zone.avgPrecipitation.min + zone.avgPrecipitation.max) / 2) / 40)
        ],
        name: zone.name,
        areaStyle: { color: zone.color + '30' },
        lineStyle: { color: zone.color },
        itemStyle: { color: zone.color }
      }))
    }],
    legend: {
      data: climateZones.slice(0, 4).map(z => z.name),
      textStyle: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 10 },
      bottom: 0
    }
  }), []);

  return (
    <div className="glass-panel p-4">
      <h3 className="text-lg font-semibold text-white mb-4">生态特征雷达图</h3>
      <ReactECharts option={option} style={{ height: '320px' }} />
    </div>
  );
};

export const VegetationHeightChart = () => {
  const option = useMemo(() => ({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      backgroundColor: 'rgba(12, 25, 41, 0.9)',
      borderColor: 'rgba(255, 255, 255, 0.2)',
      textStyle: { color: '#fff' }
    },
    grid: {
      left: '3%',
      right: '4%',
      bottom: '3%',
      top: '10%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      name: '平均高度 (m)',
      nameTextStyle: { color: 'rgba(255, 255, 255, 0.6)' },
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)' },
      splitLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.1)' } }
    },
    yAxis: {
      type: 'category',
      data: climateZones.map(z => z.name.replace('带', '')).reverse(),
      axisLine: { lineStyle: { color: 'rgba(255, 255, 255, 0.2)' } },
      axisLabel: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 11 }
    },
    series: [
      {
        name: '植被平均高度',
        type: 'bar',
        data: climateZones.map(z => z.vegetation.averageHeight).reverse(),
        itemStyle: {
          color: (params: any) => climateZones[climateZones.length - 1 - params.dataIndex].color,
          borderRadius: [0, 4, 4, 0]
        },
        barWidth: '50%',
        label: {
          show: true,
          position: 'right',
          color: 'rgba(255, 255, 255, 0.8)',
          formatter: '{c}m'
        }
      }
    ]
  }), []);

  return (
    <div className="glass-panel p-4">
      <h3 className="text-lg font-semibold text-white mb-4">各气候带植被平均高度</h3>
      <ReactECharts option={option} style={{ height: '320px' }} />
    </div>
  );
};
