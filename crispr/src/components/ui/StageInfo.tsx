import { useAnimationStore, STAGE_LABELS, STAGE_DESCRIPTIONS, type AnimationStage } from '@/store/useAnimationStore'
import { Dna, Search, Link2, Unlink, GitBranch, Scissors, CheckCircle } from 'lucide-react'

const STAGE_ICONS: Record<AnimationStage, React.ReactNode> = {
  IDLE: <Dna size={20} />,
  SCANNING: <Search size={20} />,
  PAM_RECOGNIZED: <Link2 size={20} />,
  UNWINDING: <Unlink size={20} />,
  RNA_PAIRING: <GitBranch size={20} />,
  CLEAVING: <Scissors size={20} />,
  COMPLETED: <CheckCircle size={20} />,
}

const STAGE_COLORS: Record<AnimationStage, string> = {
  IDLE: 'text-crispr-muted',
  SCANNING: 'text-crispr-accent',
  PAM_RECOGNIZED: 'text-crispr-pam',
  UNWINDING: 'text-crispr-accent',
  RNA_PAIRING: 'text-crispr-rna',
  CLEAVING: 'text-crispr-cleave',
  COMPLETED: 'text-crispr-accent',
}

const STAGE_BORDER_COLORS: Record<AnimationStage, string> = {
  IDLE: 'border-crispr-border',
  SCANNING: 'border-crispr-accent/40',
  PAM_RECOGNIZED: 'border-crispr-pam/40',
  UNWINDING: 'border-crispr-accent/40',
  RNA_PAIRING: 'border-crispr-rna/40',
  CLEAVING: 'border-crispr-cleave/40',
  COMPLETED: 'border-crispr-accent/40',
}

export default function StageInfo() {
  const stage = useAnimationStore((s) => s.stage)
  const stageProgress = useAnimationStore((s) => s.stageProgress)

  return (
    <div className={`glass-panel rounded-2xl p-5 border ${STAGE_BORDER_COLORS[stage]} transition-all duration-500 animate-fade-in`}>
      <div className="flex items-center gap-3 mb-3">
        <div className={`${STAGE_COLORS[stage]} transition-colors duration-500`}>
          {STAGE_ICONS[stage]}
        </div>
        <h3 className={`font-display text-sm tracking-wider ${STAGE_COLORS[stage]} transition-colors duration-500`}>
          {STAGE_LABELS[stage]}
        </h3>
      </div>

      <p className="text-crispr-muted text-sm leading-relaxed mb-4 font-body">
        {STAGE_DESCRIPTIONS[stage]}
      </p>

      {stage !== 'IDLE' && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-crispr-muted">阶段进度</span>
            <span className="font-mono text-crispr-accent">{Math.round(stageProgress * 100)}%</span>
          </div>
          <div className="h-1 bg-crispr-dim rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-100 bg-crispr-accent"
              style={{ width: `${stageProgress * 100}%` }}
            />
          </div>
        </div>
      )}

      {stage === 'SCANNING' && (
        <div className="mt-3 text-xs text-crispr-muted space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-pam inline-block" />
            <span>PAM序列: 5'-NGG-3'</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-cas9 inline-block" />
            <span>Cas9蛋白</span>
          </div>
        </div>
      )}

      {stage === 'PAM_RECOGNIZED' && (
        <div className="mt-3 text-xs text-crispr-muted space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-pam inline-block" />
            <span>PI结构域识别PAM</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-cas9 inline-block" />
            <span>Cas9构象变化</span>
          </div>
        </div>
      )}

      {stage === 'UNWINDING' && (
        <div className="mt-3 text-xs text-crispr-muted space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-accent inline-block" />
            <span>REC结构域驱动解旋</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-white/40 inline-block" />
            <span>R-loop结构形成</span>
          </div>
        </div>
      )}

      {stage === 'RNA_PAIRING' && (
        <div className="mt-3 text-xs text-crispr-muted space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-rna inline-block" />
            <span>sgRNA碱基互补配对</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
            <span>错配碱基排斥</span>
          </div>
        </div>
      )}

      {stage === 'CLEAVING' && (
        <div className="mt-3 text-xs text-crispr-muted space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-cleave inline-block" />
            <span>HNH切割靶向链</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-cas9 inline-block" />
            <span>RuvC切割非靶向链</span>
          </div>
        </div>
      )}

      {stage === 'COMPLETED' && (
        <div className="mt-3 text-xs text-crispr-muted space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-cleave inline-block" />
            <span>DSB - 双链断裂</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-crispr-accent inline-block" />
            <span>NHEJ / HDR修复</span>
          </div>
        </div>
      )}
    </div>
  )
}
