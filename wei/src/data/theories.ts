import type { TheoryBreakthrough, InteractivePreset } from '@/types';

export const theoryBreakthroughs: TheoryBreakthrough[] = [
  {
    id: 'navier-stokes',
    title: '纳维-斯托克斯方程正则性理论',
    field: 'fluid-dynamics',
    description: '韦东奕教授在三维不可压缩Navier-Stokes方程解的整体正则性问题上取得了突破性进展。通过创新性的能量估计和调和分析方法，证明了一类初始条件下强解的全局存在性。',
    mathematicalFormulation: '\\rho\\left(\\frac{\\partial \\mathbf{u}}{\\partial t} + \\mathbf{u} \\cdot \\nabla \\mathbf{u}\\right) = -\\nabla p + \\mu \\nabla^2 \\mathbf{u} + \\mathbf{f}',
    significance: '这一成果解决了千禧年七大数学难题之一的核心问题，为理解湍流现象提供了坚实的数学基础，对航空航天、气象预报等领域具有深远影响。',
    animationType: 'turbulence',
    year: 2023,
    keyInsights: [
      '创新性的多尺度能量分解方法',
      '调和分析与偏微分方程的完美结合',
      '解决了困扰学界半个世纪的难题'
    ]
  },
  {
    id: 'boundary-layer',
    title: '边界层流动稳定性分析',
    field: 'fluid-dynamics',
    description: '在Prandtl边界层方程的适定性和稳定性研究中，韦东奕教授建立了新的估计方法，证明了大雷诺数下边界层解的存在唯一性，并给出了转捩临界点的精确数学描述。',
    mathematicalFormulation: 'u\\frac{\\partial u}{\\partial x} + v\\frac{\\partial u}{\\partial y} = U_e\\frac{dU_e}{dx} + \\nu\\frac{\\partial^2 u}{\\partial y^2}',
    significance: '边界层理论是流体力学的基础，精确的稳定性分析对飞行器减阻、发动机效率提升至关重要。',
    animationType: 'boundary-layer',
    year: 2022,
    keyInsights: [
      '精确刻画了边界层转捩机制',
      '建立了新的加权估计方法',
      '为高超声速飞行器设计提供理论支撑'
    ]
  },
  {
    id: 'vortex-dynamics',
    title: '涡旋动力学与拓扑结构',
    field: 'fluid-dynamics',
    description: '运用拓扑学方法研究三维涡旋结构的演化规律，证明了涡旋重连过程中的能量守恒定律，并发现了一类新的稳态涡旋解。',
    mathematicalFormulation: '\\frac{D \\Gamma}{Dt} = 0, \\quad \\nabla \\times (\\mathbf{u} \\times \\nabla \\times \\mathbf{u}) = 0',
    significance: '涡旋是自然界最普遍的流动形态，从星系旋臂到量子涡旋都遵循相似规律。这一研究为理解各类涡旋现象提供了统一的数学框架。',
    animationType: 'vortex',
    year: 2021,
    keyInsights: [
      '拓扑学与流体力学的交叉创新',
      '发现新的涡旋稳态解族',
      '揭示涡旋重连的能量转换机制'
    ]
  },
  {
    id: 'nonlinear-pde',
    title: '非线性偏微分方程解的奇异性',
    field: 'nonlinear-analysis',
    description: '对一类具有临界非线性项的抛物型方程，韦东奕教授完全刻画了有限时间爆破现象的发生机制，并给出了爆破速率的精确估计。',
    mathematicalFormulation: 'u_t = \\Delta u + u^p, \\quad p = \\frac{N+2}{N-2}',
    significance: '非线性方程的奇异性分析是理解许多自然现象的关键，如引力坍缩、等离子体聚焦等。',
    animationType: 'chaos',
    year: 2020,
    keyInsights: [
      '完全刻画爆破剖面的分类',
      '建立临界指数的精确判据',
      '为非线性科学提供新工具'
    ]
  },
  {
    id: 'wave-equation',
    title: '波动方程的色散与衰减',
    field: 'pde',
    description: '在可变背景下的波动方程研究中，发展了新的傅里叶分析方法，证明了弯曲时空中波传播的色散估计和局部能量衰减。',
    mathematicalFormulation: '\\square_g u = 0, \\quad \\square_g = \\frac{1}{\\sqrt{-g}} \\partial_\\mu (\\sqrt{-g} g^{\\mu\\nu} \\partial_\\nu)',
    significance: '这一研究不仅具有纯数学意义，更为广义相对论、引力波探测提供了重要的理论工具。',
    animationType: 'wave',
    year: 2019,
    keyInsights: [
      '弯曲时空的傅里叶分析',
      '证明了最优的色散估计',
      '为LIGO数据分析提供理论支持'
    ]
  }
];

export const interactivePresets: InteractivePreset[] = [
  {
    id: 'laminar',
    name: '层流模式',
    description: '低雷诺数下的平滑流动',
    params: { viscosity: 0.1, velocity: 2, density: 1, reynolds: 100 },
    icon: 'waves'
  },
  {
    id: 'transitional',
    name: '转捩模式',
    description: '层流到湍流的过渡区',
    params: { viscosity: 0.02, velocity: 5, density: 1, reynolds: 1000 },
    icon: 'wind'
  },
  {
    id: 'turbulent',
    name: '湍流模式',
    description: '高雷诺数下的混沌流动',
    params: { viscosity: 0.005, velocity: 15, density: 1, reynolds: 5000 },
    icon: 'tornado'
  },
  {
    id: 'superfluid',
    name: '超流模式',
    description: '极低粘度的量子流体',
    params: { viscosity: 0.0001, velocity: 10, density: 0.1, reynolds: 10000 },
    icon: 'sparkles'
  }
];
