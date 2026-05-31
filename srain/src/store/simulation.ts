import { create } from 'zustand'

export interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  color: string
  alpha: number
  type: 'so2' | 'nox' | 'h2o' | 'h2so4' | 'hno3' | 'smoke' | 'rain' | 'spark'
  life: number
  maxLife: number
}

export interface SimStep {
  id: number
  title: string
  description: string
  equation: string
  equationDetail: string
  highlightColor: string
}

export interface GeoScene {
  id: string
  name: string
  icon: string
  description: string
  soilPh: number
  waterPh: number
  impactLevel: 'low' | 'medium' | 'high' | 'critical'
  vegetationEffect: string
}

interface SimStore {
  currentStep: number
  isPlaying: boolean
  selectedScene: string
  showEquation: boolean
  showKnowledge: boolean
  knowledgeIndex: number
  totalSteps: number
  
  setStep: (step: number) => void
  nextStep: () => void
  prevStep: () => void
  togglePlay: () => void
  setPlaying: (playing: boolean) => void
  setScene: (scene: string) => void
  toggleEquation: () => void
  toggleKnowledge: () => void
  setKnowledgeIndex: (index: number) => void
}

export const SIM_STEPS: SimStep[] = [
  {
    id: 0,
    title: '污染源排放',
    description: '工厂燃烧化石燃料和汽车尾气排放大量SO₂和NOx气体，这些是酸雨形成的主要前体物质。',
    equation: 'S + O₂ → SO₂ | N₂ + O₂ → 2NO',
    equationDetail: '燃煤发电厂和工业锅炉燃烧含硫煤，释放SO₂；高温燃烧过程使空气中N₂与O₂结合生成NO，进一步氧化为NO₂。',
    highlightColor: '#ff6b35',
  },
  {
    id: 1,
    title: '大气扩散',
    description: 'SO₂和NOx气体随气流上升扩散，在大气中与水蒸气和其他物质混合。',
    equation: 'SO₂↑ + NOx↑ → 大气扩散',
    equationDetail: '污染物通过大气环流传输，可在排放源数百至数千公里外形成酸雨。这种长距离传输是酸雨成为跨国环境问题的原因。',
    highlightColor: '#ff9f43',
  },
  {
    id: 2,
    title: '光化学氧化',
    description: '在阳光和催化剂作用下，SO₂和NOx与大气中的OH自由基发生氧化反应。',
    equation: 'SO₂ + OH· → HOSO₂· → H₂SO₄ | NO₂ + OH· → HNO₃',
    equationDetail: 'OH自由基是大气中最重要的氧化剂，被称为"大气洗涤剂"。SO₂与OH·反应生成H₂SO₄，NO₂与OH·反应生成HNO₃，这是酸雨形成的核心化学过程。',
    highlightColor: '#c8e64a',
  },
  {
    id: 3,
    title: '酸性降水',
    description: '硫酸和硝酸溶于云中水滴，使降水酸度增加（pH < 5.6），形成酸雨降落地面。',
    equation: 'H₂SO₄ + H₂O → 2H⁺ + SO₄²⁻ | HNO₃ + H₂O → H⁺ + NO₃⁻',
    equationDetail: '正常雨水因溶有CO₂，pH约为5.6。当降水pH低于5.6时即为酸雨。硫酸型酸雨（中国为主）和硝酸型酸雨（欧美为主）是两种主要类型。',
    highlightColor: '#4a9eff',
  },
  {
    id: 4,
    title: '环境影响',
    description: '酸雨导致土壤酸化、水体污染、植被损害、建筑物腐蚀等一系列环境问题。',
    equation: 'H⁺ + 土壤/水体/建筑 → 生态破坏',
    equationDetail: '酸雨使土壤pH降低，释放Al³⁺毒害植物根系；酸化水体抑制鱼类繁殖；腐蚀大理石和金属结构；还可通过食物链影响人体健康。',
    highlightColor: '#e74c3c',
  },
]

export const GEO_SCENES: GeoScene[] = [
  {
    id: 'industrial',
    name: '工业区',
    icon: '🏭',
    description: '工业集中区域，SO₂排放量大，是酸雨的主要源头区域',
    soilPh: 3.8,
    waterPh: 4.2,
    impactLevel: 'critical',
    vegetationEffect: '严重枯萎、大面积死亡',
  },
  {
    id: 'urban',
    name: '城市',
    icon: '🏙️',
    description: '汽车尾气排放NOx为主，硝酸型酸雨比例较高',
    soilPh: 4.5,
    waterPh: 4.8,
    impactLevel: 'high',
    vegetationEffect: '行道树叶片黄化、生长缓慢',
  },
  {
    id: 'forest',
    name: '森林',
    icon: '🌲',
    description: '远离污染源但受大气传输影响，森林土壤缓冲能力弱',
    soilPh: 4.0,
    waterPh: 4.5,
    impactLevel: 'high',
    vegetationEffect: '冠层稀疏、林木大面积死亡',
  },
  {
    id: 'lake',
    name: '湖泊',
    icon: '🏞️',
    description: '酸雨汇入水体，水生生态系统受到严重威胁',
    soilPh: 4.8,
    waterPh: 4.0,
    impactLevel: 'critical',
    vegetationEffect: '水生植物消亡、鱼类灭绝',
  },
]

export const KNOWLEDGE_CARDS = [
  {
    title: '什么是酸雨？',
    content: '酸雨是指pH值小于5.6的雨雪或其他形式的降水。它是大气污染的产物，主要由SO₂和NOx转化而来。',
    icon: '🌧️',
  },
  {
    title: '酸雨的类型',
    content: '硫酸型酸雨（SO₂为主，中国多见）和硝酸型酸雨（NOx为主，欧美多见）。中国的酸雨以硫酸型为主，约占70%以上。',
    icon: '⚗️',
  },
  {
    title: 'pH值的含义',
    content: 'pH = -log[H⁺]，每降低1个单位，酸性增强10倍。pH 4.0的雨水比pH 5.0的酸性强10倍，比纯水（pH 7.0）酸1000倍。',
    icon: '📊',
  },
  {
    title: '长距离传输',
    content: '污染物可通过大气环流传输到数百甚至数千公里外。北欧酸雨主要源自英国和欧洲大陆的排放，这是跨国环境治理的难题。',
    icon: '🌍',
  },
  {
    title: '中国酸雨分布',
    content: '中国酸雨区主要分布在长江以南，以四川、贵州、湖南、江西等省最为严重。近年来通过减排措施，酸雨面积已显著缩小。',
    icon: '🗺️',
  },
  {
    title: '缓冲能力',
    content: '土壤和水体对酸雨有一定缓冲能力，主要取决于碳酸盐含量。北方土壤偏碱性，缓冲能力强；南方红壤偏酸性，缓冲能力弱。',
    icon: '🛡️',
  },
]

export const useSimStore = create<SimStore>((set, get) => ({
  currentStep: 0,
  isPlaying: false,
  selectedScene: 'industrial',
  showEquation: true,
  showKnowledge: false,
  knowledgeIndex: 0,
  totalSteps: SIM_STEPS.length,

  setStep: (step) => set({ currentStep: Math.max(0, Math.min(step, get().totalSteps - 1)) }),
  nextStep: () => {
    const { currentStep, totalSteps } = get()
    if (currentStep < totalSteps - 1) {
      set({ currentStep: currentStep + 1 })
    } else {
      set({ isPlaying: false })
    }
  },
  prevStep: () => {
    const { currentStep } = get()
    if (currentStep > 0) set({ currentStep: currentStep - 1 })
  },
  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
  setPlaying: (playing) => set({ isPlaying: playing }),
  setScene: (scene) => set({ selectedScene: scene }),
  toggleEquation: () => set((s) => ({ showEquation: !s.showEquation })),
  toggleKnowledge: () => set((s) => ({ showKnowledge: !s.showKnowledge })),
  setKnowledgeIndex: (index) => set({ knowledgeIndex: index }),
}))
