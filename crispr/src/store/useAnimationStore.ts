import { create } from 'zustand'

export type AnimationStage =
  | 'IDLE'
  | 'SCANNING'
  | 'PAM_RECOGNIZED'
  | 'UNWINDING'
  | 'RNA_PAIRING'
  | 'CLEAVING'
  | 'COMPLETED'

interface AnimationState {
  stage: AnimationStage
  isPlaying: boolean
  speed: number
  progress: number
  stageProgress: number
  setStage: (stage: AnimationStage) => void
  setPlaying: (playing: boolean) => void
  setSpeed: (speed: number) => void
  setProgress: (progress: number) => void
  setStageProgress: (progress: number) => void
  nextStage: () => void
  reset: () => void
}

const STAGE_ORDER: AnimationStage[] = [
  'IDLE',
  'SCANNING',
  'PAM_RECOGNIZED',
  'UNWINDING',
  'RNA_PAIRING',
  'CLEAVING',
  'COMPLETED',
]

export const STAGE_DURATIONS: Record<AnimationStage, number> = {
  IDLE: 0,
  SCANNING: 8000,
  PAM_RECOGNIZED: 6000,
  UNWINDING: 6000,
  RNA_PAIRING: 6000,
  CLEAVING: 6000,
  COMPLETED: 3000,
}

export const STAGE_LABELS: Record<AnimationStage, string> = {
  IDLE: '准备就绪',
  SCANNING: 'Cas9扫描PAM序列',
  PAM_RECOGNIZED: 'PAM识别结合',
  UNWINDING: 'DNA双链解旋',
  RNA_PAIRING: 'sgRNA碱基配对',
  CLEAVING: '双链切割',
  COMPLETED: '编辑完成',
}

export const STAGE_DESCRIPTIONS: Record<AnimationStage, string> = {
  IDLE: 'CRISPR-Cas9系统准备就绪，点击"开始演示"启动基因编辑过程。',
  SCANNING: 'Cas9蛋白沿DNA双链滑动，扫描5\'-NGG-3\'前间区序列邻近基序(PAM)。Cas9通过PI结构域识别PAM位点，这是靶向识别的第一步。',
  PAM_RECOGNIZED: 'Cas9的PI结构域识别并紧密结合PAM序列(5\'-NGG-3\')。PAM识别触发Cas9构象变化，为后续DNA解旋创造条件。',
  UNWINDING: 'PAM结合后，Cas9的REC结构域驱动DNA双链在蛋白内部解旋。氢键断裂，碱基对逐步分离，形成R-loop结构。',
  RNA_PAIRING: '向导RNA(sgRNA)与解旋的非靶向链碱基互补配对，形成RNA-DNA杂合双链。错配碱基将被排斥，确保编辑特异性。',
  CLEAVING: 'HNH核酸酶结构域切割靶向链(与sgRNA配对链)，RuvC核酸酶结构域切割非靶向链，产生平末端双链断裂(DSB)。',
  COMPLETED: 'DNA双链断裂完成。细胞将通过NHEJ或HDR途径修复断裂，实现基因敲除或精准编辑。',
}

export const useAnimationStore = create<AnimationState>((set) => ({
  stage: 'IDLE',
  isPlaying: false,
  speed: 1,
  progress: 0,
  stageProgress: 0,
  setStage: (stage) => set({ stage, stageProgress: 0 }),
  setPlaying: (playing) => set({ isPlaying: playing }),
  setSpeed: (speed) => set({ speed }),
  setProgress: (progress) => set({ progress }),
  setStageProgress: (stageProgress) => set({ stageProgress }),
  nextStage: () =>
    set((state) => {
      const idx = STAGE_ORDER.indexOf(state.stage)
      if (idx < STAGE_ORDER.length - 1) {
        return { stage: STAGE_ORDER[idx + 1], stageProgress: 0 }
      }
      return { stage: 'COMPLETED', isPlaying: false }
    }),
  reset: () =>
    set({
      stage: 'IDLE',
      isPlaying: false,
      progress: 0,
      stageProgress: 0,
    }),
}))
