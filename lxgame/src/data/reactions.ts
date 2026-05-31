export interface Substance {
  name: string
  formula: string
  color: string
  glowColor: string
  particleSize: number
  moles: number
  isGas: boolean
}

export interface Reaction {
  id: string
  equation: string
  equationHTML: string
  reactants: Substance[]
  products: Substance[]
  deltaH: number
  gasMolesReactants: number
  gasMolesProducts: number
  isExothermic: boolean
}

export type DisturbanceType = 'concentration' | 'temperature' | 'pressure'

export interface Disturbance {
  type: DisturbanceType
  description: string
  direction: 'left' | 'right' | 'none'
  explanation: string
  icon: string
}

export type Difficulty = 'easy' | 'medium' | 'hard'
export type GamePhase = 'start' | 'playing' | 'guessing' | 'result' | 'settlement'
export type GuessDirection = 'left' | 'right' | 'none'

export interface RoundResult {
  round: number
  reaction: Reaction
  disturbance: Disturbance
  userGuess: GuessDirection
  correct: boolean
  timeTaken: number
}

export const REACTIONS: Reaction[] = [
  {
    id: 'R1',
    equation: 'N2 + 3H2 ⇌ 2NH3',
    equationHTML: 'N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub>',
    reactants: [
      { name: '氮气', formula: 'N₂', color: '#4fc3f7', glowColor: '#4fc3f780', particleSize: 8, moles: 1, isGas: true },
      { name: '氢气', formula: 'H₂', color: '#00ff88', glowColor: '#00ff8880', particleSize: 5, moles: 3, isGas: true },
    ],
    products: [
      { name: '氨气', formula: 'NH₃', color: '#ff6b35', glowColor: '#ff6b3580', particleSize: 7, moles: 2, isGas: true },
    ],
    deltaH: -92,
    gasMolesReactants: 4,
    gasMolesProducts: 2,
    isExothermic: true,
  },
  {
    id: 'R2',
    equation: '2SO2 + O2 ⇌ 2SO3',
    equationHTML: '2SO<sub>2</sub> + O<sub>2</sub> ⇌ 2SO<sub>3</sub>',
    reactants: [
      { name: '二氧化硫', formula: 'SO₂', color: '#e040fb', glowColor: '#e040fb80', particleSize: 9, moles: 2, isGas: true },
      { name: '氧气', formula: 'O₂', color: '#ff5252', glowColor: '#ff525280', particleSize: 6, moles: 1, isGas: true },
    ],
    products: [
      { name: '三氧化硫', formula: 'SO₃', color: '#ffd700', glowColor: '#ffd70080', particleSize: 10, moles: 2, isGas: true },
    ],
    deltaH: -198,
    gasMolesReactants: 3,
    gasMolesProducts: 2,
    isExothermic: true,
  },
  {
    id: 'R3',
    equation: 'N2O4 ⇌ 2NO2',
    equationHTML: 'N<sub>2</sub>O<sub>4</sub> ⇌ 2NO<sub>2</sub>',
    reactants: [
      { name: '四氧化二氮', formula: 'N₂O₄', color: '#7c4dff', glowColor: '#7c4dff80', particleSize: 12, moles: 1, isGas: true },
    ],
    products: [
      { name: '二氧化氮', formula: 'NO₂', color: '#ff6e40', glowColor: '#ff6e4080', particleSize: 8, moles: 2, isGas: true },
    ],
    deltaH: 57,
    gasMolesReactants: 1,
    gasMolesProducts: 2,
    isExothermic: false,
  },
  {
    id: 'R4',
    equation: '2NO2 ⇌ N2O4',
    equationHTML: '2NO<sub>2</sub> ⇌ N<sub>2</sub>O<sub>4</sub>',
    reactants: [
      { name: '二氧化氮', formula: 'NO₂', color: '#ff6e40', glowColor: '#ff6e4080', particleSize: 8, moles: 2, isGas: true },
    ],
    products: [
      { name: '四氧化二氮', formula: 'N₂O₄', color: '#7c4dff', glowColor: '#7c4dff80', particleSize: 12, moles: 1, isGas: true },
    ],
    deltaH: -57,
    gasMolesReactants: 2,
    gasMolesProducts: 1,
    isExothermic: true,
  },
  {
    id: 'R5',
    equation: 'CO + H2O ⇌ CO2 + H2',
    equationHTML: 'CO + H<sub>2</sub>O ⇌ CO<sub>2</sub> + H<sub>2</sub>',
    reactants: [
      { name: '一氧化碳', formula: 'CO', color: '#78909c', glowColor: '#78909c80', particleSize: 7, moles: 1, isGas: true },
      { name: '水蒸气', formula: 'H₂O', color: '#29b6f6', glowColor: '#29b6f680', particleSize: 5, moles: 1, isGas: true },
    ],
    products: [
      { name: '二氧化碳', formula: 'CO₂', color: '#66bb6a', glowColor: '#66bb6a80', particleSize: 8, moles: 1, isGas: true },
      { name: '氢气', formula: 'H₂', color: '#00ff88', glowColor: '#00ff8880', particleSize: 4, moles: 1, isGas: true },
    ],
    deltaH: -41,
    gasMolesReactants: 2,
    gasMolesProducts: 2,
    isExothermic: true,
  },
  {
    id: 'R6',
    equation: 'CaCO3 ⇌ CaO + CO2',
    equationHTML: 'CaCO<sub>3</sub> ⇌ CaO + CO<sub>2</sub>',
    reactants: [
      { name: '碳酸钙', formula: 'CaCO₃', color: '#e0e0e0', glowColor: '#e0e0e080', particleSize: 14, moles: 1, isGas: false },
    ],
    products: [
      { name: '氧化钙', formula: 'CaO', color: '#ffcc80', glowColor: '#ffcc8080', particleSize: 10, moles: 1, isGas: false },
      { name: '二氧化碳', formula: 'CO₂', color: '#66bb6a', glowColor: '#66bb6a80', particleSize: 7, moles: 1, isGas: true },
    ],
    deltaH: 178,
    gasMolesReactants: 0,
    gasMolesProducts: 1,
    isExothermic: false,
  },
]

export const DIFFICULTY_CONFIG: Record<Difficulty, { rounds: number; disturbanceTypes: DisturbanceType[]; label: string }> = {
  easy: { rounds: 3, disturbanceTypes: ['concentration'], label: '初级' },
  medium: { rounds: 5, disturbanceTypes: ['concentration', 'temperature'], label: '中级' },
  hard: { rounds: 8, disturbanceTypes: ['concentration', 'temperature', 'pressure'], label: '高级' },
}

export function generateDisturbance(reaction: Reaction, difficulty: Difficulty): Disturbance {
  const config = DIFFICULTY_CONFIG[difficulty]
  const type = config.disturbanceTypes[Math.floor(Math.random() * config.disturbanceTypes.length)]

  if (type === 'concentration') {
    return generateConcentrationDisturbance(reaction)
  } else if (type === 'temperature') {
    return generateTemperatureDisturbance(reaction)
  } else {
    return generatePressureDisturbance(reaction)
  }
}

function generateConcentrationDisturbance(reaction: Reaction): Disturbance {
  const isReactant = Math.random() > 0.5
  const isIncrease = Math.random() > 0.5

  if (isReactant) {
    const substance = reaction.reactants[Math.floor(Math.random() * reaction.reactants.length)]
    if (isIncrease) {
      return {
        type: 'concentration',
        description: `增加${substance.name}(${substance.formula})的浓度`,
        direction: 'right',
        explanation: `增加反应物浓度，平衡向正反应方向（→）移动，以减弱反应物浓度的增加`,
        icon: 'plus-circle',
      }
    } else {
      return {
        type: 'concentration',
        description: `减少${substance.name}(${substance.formula})的浓度`,
        direction: 'left',
        explanation: `减少反应物浓度，平衡向逆反应方向（←）移动，以补充反应物浓度的减少`,
        icon: 'minus-circle',
      }
    }
  } else {
    const substance = reaction.products[Math.floor(Math.random() * reaction.products.length)]
    if (isIncrease) {
      return {
        type: 'concentration',
        description: `增加${substance.name}(${substance.formula})的浓度`,
        direction: 'left',
        explanation: `增加生成物浓度，平衡向逆反应方向（←）移动，以减弱生成物浓度的增加`,
        icon: 'plus-circle',
      }
    } else {
      return {
        type: 'concentration',
        description: `减少${substance.name}(${substance.formula})的浓度`,
        direction: 'right',
        explanation: `减少生成物浓度，平衡向正反应方向（→）移动，以补充生成物浓度的减少`,
        icon: 'minus-circle',
      }
    }
  }
}

function generateTemperatureDisturbance(reaction: Reaction): Disturbance {
  const isIncrease = Math.random() > 0.5

  if (isIncrease) {
    if (reaction.isExothermic) {
      return {
        type: 'temperature',
        description: '升高温度',
        direction: 'left',
        explanation: `升高温度，平衡向吸热方向移动。该反应正向放热，故平衡向逆反应方向（←）移动`,
        icon: 'thermometer',
      }
    } else {
      return {
        type: 'temperature',
        description: '升高温度',
        direction: 'right',
        explanation: `升高温度，平衡向吸热方向移动。该反应正向吸热，故平衡向正反应方向（→）移动`,
        icon: 'thermometer',
      }
    }
  } else {
    if (reaction.isExothermic) {
      return {
        type: 'temperature',
        description: '降低温度',
        direction: 'right',
        explanation: `降低温度，平衡向放热方向移动。该反应正向放热，故平衡向正反应方向（→）移动`,
        icon: 'snowflake',
      }
    } else {
      return {
        type: 'temperature',
        description: '降低温度',
        direction: 'left',
        explanation: `降低温度，平衡向放热方向移动。该反应逆向放热，故平衡向逆反应方向（←）移动`,
        icon: 'snowflake',
      }
    }
  }
}

function generatePressureDisturbance(reaction: Reaction): Disturbance {
  const isIncrease = Math.random() > 0.5

  if (reaction.gasMolesReactants === reaction.gasMolesProducts) {
    return generateConcentrationDisturbance(reaction)
  }

  if (isIncrease) {
    if (reaction.gasMolesReactants > reaction.gasMolesProducts) {
      return {
        type: 'pressure',
        description: '增大压强',
        direction: 'right',
        explanation: `增大压强，平衡向气体分子数减少的方向移动。反应物气体分子数(${reaction.gasMolesReactants})>生成物(${reaction.gasMolesProducts})，故平衡向正反应方向（→）移动`,
        icon: 'arrow-down-circle',
      }
    } else {
      return {
        type: 'pressure',
        description: '增大压强',
        direction: 'left',
        explanation: `增大压强，平衡向气体分子数减少的方向移动。生成物气体分子数(${reaction.gasMolesProducts})>反应物(${reaction.gasMolesReactants})，故平衡向逆反应方向（←）移动`,
        icon: 'arrow-down-circle',
      }
    }
  } else {
    if (reaction.gasMolesReactants < reaction.gasMolesProducts) {
      return {
        type: 'pressure',
        description: '减小压强',
        direction: 'right',
        explanation: `减小压强，平衡向气体分子数增加的方向移动。生成物气体分子数(${reaction.gasMolesProducts})>反应物(${reaction.gasMolesReactants})，故平衡向正反应方向（→）移动`,
        icon: 'arrow-up-circle',
      }
    } else {
      return {
        type: 'pressure',
        description: '减小压强',
        direction: 'left',
        explanation: `减小压强，平衡向气体分子数增加的方向移动。反应物气体分子数(${reaction.gasMolesReactants})>生成物(${reaction.gasMolesProducts})，故平衡向逆反应方向（←）移动`,
        icon: 'arrow-up-circle',
      }
    }
  }
}
