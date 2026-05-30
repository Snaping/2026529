import type { ApplicationCase } from '@/types';

export const applicationCases: ApplicationCase[] = [
  {
    id: 'airfoil-design',
    title: '翼型气动优化设计',
    category: 'aerospace',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=airplane%20wing%20aerodynamic%20flow%20simulation%20blueprint&image_size=landscape_16_9',
    description: '利用计算流体力学(CFD)和韦东奕教授发展的边界层稳定性理论，优化民用客机机翼外形，显著降低巡航阻力。',
    theoryUsed: ['边界层稳定性分析', 'Navier-Stokes方程数值解', '涡旋控制理论'],
    impact: {
      metric: '燃油效率提升',
      value: '12% - 18%'
    },
    demoAnimation: 'airfoil',
    details: '通过精确预测边界层转捩位置，设计师能够采用更高效的层流翼型设计。韦教授的理论使得转捩预测精度从传统的60%提升到95%以上。目前这一技术已应用于C919大飞机的改型设计中。'
  },
  {
    id: 'typhoon-prediction',
    title: '台风路径数值预报',
    category: 'meteorology',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=typhoon%20satellite%20view%20weather%20map&image_size=landscape_16_9',
    description: '基于改进的Navier-Stokes方程求解器，结合大气动力学模型，大幅提升台风路径和强度预报的准确率。',
    theoryUsed: ['大气流体动力学', '非线性波动理论', '数据同化方法'],
    impact: {
      metric: '24小时路径预报误差',
      value: '降低 40%'
    },
    demoAnimation: 'typhoon',
    details: '传统预报模型由于数值耗散过大，往往高估台风减弱速度。韦教授团队发展的保结构数值方法，能够更好地模拟台风眼壁的精细结构，显著延长了有效预报时效。'
  },
  {
    id: 'offshore-wind',
    title: '海上风电场设计',
    category: 'energy',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=offshore%20wind%20turbines%20ocean%20waves&image_size=landscape_16_9',
    description: '精确模拟复杂海况下风电机组的气动-水动耦合响应，优化风机布局和基础结构设计。',
    theoryUsed: ['气动弹性力学', '波浪-结构相互作用', '尾流效应模型'],
    impact: {
      metric: '年发电量提升',
      value: '15% - 25%'
    },
    demoAnimation: 'turbine',
    details: '通过精确模拟风机尾流的演化和叠加效应，风电场的微观选址更加科学。韦教授的涡旋动力学理论为尾流模型提供了更准确的物理基础，使得整个风场的发电效率显著提升。'
  },
  {
    id: 'ocean-current',
    title: '海洋环流与碳汇模拟',
    category: 'ocean',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ocean%20currents%20global%20map%20thermal%20gradient&image_size=landscape_16_9',
    description: '建立高分辨率海洋环流数值模式，准确模拟全球洋流输送、热量分布和碳汇能力，为气候变化研究提供关键数据。',
    theoryUsed: ['地转流体力学', '温盐环流理论', '海洋混合参数化'],
    impact: {
      metric: '海洋碳汇估算精度',
      value: '提升至 90%+'
    },
    demoAnimation: 'ocean-wave',
    details: '海洋吸收了人类排放CO₂的约30%，但精确计算一直是难题。韦教授发展的多尺度分析方法，能够有效处理海洋中从毫米级湍流到万公里级环流的跨越尺度问题。'
  },
  {
    id: 'ev-car',
    title: '电动汽车空气动力学',
    category: 'automotive',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=electric%20car%20aerodynamics%20wind%20tunnel%20flow%20visualization&image_size=landscape_16_9',
    description: '通过气动外形优化和主动流动控制，降低电动汽车行驶阻力，直接提升续航里程。',
    theoryUsed: ['汽车空气动力学', '主动流动控制', '外形优化算法'],
    impact: {
      metric: '风阻系数Cd',
      value: '0.28 → 0.19'
    },
    demoAnimation: 'car-aero',
    details: '基于韦教授的边界层控制理论，工程师开发了新型主动气流管理系统。通过在关键位置注入微射流，延迟了车身表面的流动分离，使整车风阻系数降低了32%，续航里程增加100公里以上。'
  },
  {
    id: 'blood-flow',
    title: '心血管血流动力学',
    category: 'biomedical',
    thumbnail: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=blood%20flow%20artery%203d%20medical%20visualization&image_size=landscape_16_9',
    description: '模拟复杂血管网络中的脉动血流，预测动脉粥样硬化的高发区域，为介入治疗提供精准规划。',
    theoryUsed: ['非牛顿流体力学', '流固耦合分析', '血管壁剪切力计算'],
    impact: {
      metric: '手术规划准确率',
      value: '提升至 95%'
    },
    demoAnimation: 'blood-flow',
    details: '血液是复杂的非牛顿流体，传统模型难以准确模拟。韦教授团队将最新的正则性理论应用于生物流体力学，开发的仿真系统已在多家三甲医院用于冠心病和先天性心脏病的术前规划。'
  }
];
