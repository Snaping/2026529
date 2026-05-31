import type { AtmosphereLayer, TemperaturePoint } from "@/types";

export const MAX_ALTITUDE = 600;

export const atmosphereLayers: AtmosphereLayer[] = [
  {
    id: "troposphere",
    name: "对流层",
    nameEn: "Troposphere",
    altitudeRange: [0, 12],
    temperatureRange: [15, -60],
    color: {
      start: "#ff6b35",
      end: "#f7c59f",
    },
    features: [
      "气温随高度递减",
      "空气对流运动显著",
      "天气现象主要发生层",
      "约占大气质量的75%",
    ],
    weatherPhenomena: ["云", "雨", "雪", "雷暴", "闪电", "风"],
    detailContent: {
      overview: "对流层是地球大气层的最底层，从地面延伸到约12公里的高度。这一层与人类生活关系最为密切，我们所经历的所有天气现象几乎都发生在这里。",
      composition: "对流层集中了约75%的大气质量和90%以上的水汽质量。主要成分包括氮气（78%）、氧气（21%）、氩气（0.93%）、二氧化碳以及其他微量气体。",
      phenomena: "对流层最显著的特点是气温随高度增加而递减，平均每上升100米，气温约下降0.65°C。这种温度分布导致空气产生强烈的对流运动，形成云、雨、雪、雷暴等各种天气现象。",
      significance: "对流层是地球生命的保护伞，它调节地表温度，维持水循环，提供呼吸所需的氧气。人类活动排放的污染物也主要集中在这一层，影响空气质量和气候变化。",
      funFacts: [
        "对流层的高度在赤道地区可达18公里，而在极地地区仅约8公里",
        "对流层顶部的对流层顶是温度最低的地方之一，可达-80°C",
        "民航客机通常在对流层顶部或平流层底部飞行以避开对流扰动",
        "地球上最高的山峰珠穆朗玛峰（8848米）仍位于对流层内",
      ],
    },
  },
  {
    id: "stratosphere",
    name: "平流层",
    nameEn: "Stratosphere",
    altitudeRange: [12, 50],
    temperatureRange: [-60, -15],
    color: {
      start: "#48cae4",
      end: "#90e0ef",
    },
    features: [
      "气温随高度递增",
      "气流平稳适合飞行",
      "臭氧层位于此层",
      "几乎无天气现象",
    ],
    weatherPhenomena: ["臭氧层", "高空急流", "极地平流层云"],
    detailContent: {
      overview: "平流层位于对流层之上，从约12公里延伸到50公里高度。这一层的特点是温度随高度增加而上升，气流相对平稳，是长途民航飞行的理想高度。",
      composition: "平流层空气稀薄，水汽和尘埃含量极少。最重要的成分是臭氧（O3），在20-30公里高度形成臭氧层，能够吸收太阳紫外线辐射。",
      phenomena: "平流层温度随高度增加的原因是臭氧层吸收紫外线。这种温度分布（上热下冷）抑制了空气对流，大气稳定。平流层中主要是水平运动的气流，因此得名。",
      significance: "臭氧层是地球生命的'防晒霜'，它吸收了对生物有害的短波紫外线。人类活动曾导致臭氧层空洞，国际社会通过《蒙特利尔议定书》限制氟利昂等破坏臭氧物质的使用，目前臭氧层正在逐步恢复。",
      funFacts: [
        "平流层的臭氧如果在标准状态下压缩，厚度仅有约3毫米",
        "高空侦察机U-2和SR-71黑鸟可以在平流层25公里以上高度飞行",
        "平流层中几乎没有云雨，能见度极好",
        "南极上空的臭氧层空洞最大时曾达到近3000万平方公里",
      ],
    },
  },
  {
    id: "mesosphere",
    name: "中间层",
    nameEn: "Mesosphere",
    altitudeRange: [50, 85],
    temperatureRange: [-15, -100],
    color: {
      start: "#7209b7",
      end: "#b5179e",
    },
    features: [
      "气温随高度递减",
      "大气最冷的一层",
      "流星在此燃烧",
      "存在夜光云",
    ],
    weatherPhenomena: ["流星", "夜光云", "中气层云"],
    detailContent: {
      overview: "中间层位于平流层之上，从50公里延伸到85公里高度。这是大气层中最冷的一层，顶部温度可低至-100°C。流星进入地球大气层时通常在这一层燃烧殆尽。",
      composition: "中间层的空气更加稀薄，气压仅为海平面的百万分之一左右。由于几乎没有臭氧吸收太阳辐射，温度随高度增加而再次下降。",
      phenomena: "中间层是大气层中最冷的区域。当流星体进入地球大气层时，与空气摩擦燃烧，我们看到的流星大多发生在这一层。夏季高纬度地区还会出现罕见的夜光云现象。",
      significance: "中间层虽然距离人类生活较远，但对研究高层大气动力学和空间天气具有重要意义。这一层也是航天器返回地球时经历高温灼烧的区域。",
      funFacts: [
        "中间层顶部是大气层最冷的地方，最低温度可达-143°C",
        "每天约有数百吨流星物质进入地球大气层，大部分在中间层燃烧",
        "夜光云是地球上最高的云层，形成于80公里高度",
        "中间层的探测非常困难，被称为'无知层'（ignorosphere）",
      ],
    },
  },
  {
    id: "thermosphere",
    name: "热层",
    nameEn: "Thermosphere",
    altitudeRange: [85, 600],
    temperatureRange: [-100, 1500],
    color: {
      start: "#ffbe0b",
      end: "#fb5607",
    },
    features: [
      "气温随高度剧增",
      "存在电离层",
      "极光在此发生",
      "卫星轨道区域",
    ],
    weatherPhenomena: ["极光", "电离层", "流星余迹"],
    detailContent: {
      overview: "热层位于中间层之上，从85公里延伸到约600公里高度。这一层温度极高，可达1000°C以上，同时存在大量电离的气体分子，形成电离层，能够反射无线电波。",
      composition: "热层中的气体分子吸收太阳的X射线和紫外线辐射而被电离，形成离子和自由电子。主要成分是原子氧、原子氮和氦气。",
      phenomena: "热层温度随高度急剧上升，在400公里以上温度可达1500°C。太阳活动产生的带电粒子与热层中的气体分子碰撞，会产生绚丽的极光现象。",
      significance: "电离层对无线电通信至关重要，它能够反射短波无线电信号，实现远距离通信。国际空间站和许多人造卫星都在热层上方或热层顶部运行。",
      funFacts: [
        "热层虽然温度很高，但空气极其稀薄，不会让人感到灼热",
        "北极光和南极光主要发生在热层中",
        "国际空间站的轨道高度约为400公里，正好位于热层中",
        "电离层的无线电反射使得人们可以听到几千公里外的电台广播",
      ],
    },
  },
];

export const temperaturePoints: TemperaturePoint[] = [
  { altitude: 0, temperature: 15, layerId: "troposphere", isBoundary: false },
  { altitude: 12, temperature: -60, layerId: "troposphere", isBoundary: true },
  { altitude: 20, temperature: -55, layerId: "stratosphere", isBoundary: false },
  { altitude: 50, temperature: -15, layerId: "stratosphere", isBoundary: true },
  { altitude: 60, temperature: -30, layerId: "mesosphere", isBoundary: false },
  { altitude: 85, temperature: -100, layerId: "mesosphere", isBoundary: true },
  { altitude: 120, temperature: -50, layerId: "thermosphere", isBoundary: false },
  { altitude: 200, temperature: 400, layerId: "thermosphere", isBoundary: false },
  { altitude: 400, temperature: 1200, layerId: "thermosphere", isBoundary: false },
  { altitude: 600, temperature: 1500, layerId: "thermosphere", isBoundary: false },
];

export function getLayerByAltitude(altitude: number): AtmosphereLayer | undefined {
  return atmosphereLayers.find(
    (layer) =>
      altitude >= layer.altitudeRange[0] && altitude < layer.altitudeRange[1]
  );
}

export function getTemperatureAtAltitude(altitude: number): number {
  if (altitude <= 0) return 15;
  if (altitude >= 600) return 1500;

  for (let i = 0; i < temperaturePoints.length - 1; i++) {
    const p1 = temperaturePoints[i];
    const p2 = temperaturePoints[i + 1];

    if (altitude >= p1.altitude && altitude <= p2.altitude) {
      const ratio = (altitude - p1.altitude) / (p2.altitude - p1.altitude);
      return p1.temperature + ratio * (p2.temperature - p1.temperature);
    }
  }

  return 15;
}
