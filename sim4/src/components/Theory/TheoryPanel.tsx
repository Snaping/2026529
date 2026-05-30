import { useState } from 'react';
import { BookOpen, ChevronDown, ChevronUp, Calculator, AlertTriangle, Lightbulb } from 'lucide-react';
import type { MechanismType, MechanismParams } from '../../kinematics/types';
import { checkGrashof, getMechanismTypeName, getMechanismDescription, getGrashofFormula, getGrashofExplanation } from '../../kinematics/grashof';
import { formatNumber } from '../../utils/math';

interface TheoryPanelProps {
  params: MechanismParams;
  mechanismType: MechanismType;
  isValid: boolean;
}

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

function CollapsibleSection({ title, icon, children, defaultOpen = false }: SectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border border-slate-700/50 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 bg-slate-800/30 hover:bg-slate-700/30 transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium text-slate-300">{title}</span>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-slate-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-slate-400" />
        )}
      </button>
      {isOpen && (
        <div className="p-3 border-t border-slate-700/50 text-sm text-slate-400 space-y-3">
          {children}
        </div>
      )}
    </div>
  );
}

export default function TheoryPanel({ params, mechanismType, isValid }: TheoryPanelProps) {
  const grashofResult = checkGrashof(params.r1, params.r2, params.r3, params.r4);

  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-2">
        <BookOpen className="w-4 h-4" />
        机械原理
      </h3>

      <div className="space-y-2">
        <CollapsibleSection
          title="机构类型说明"
          icon={<Lightbulb className="w-4 h-4 text-amber-400" />}
          defaultOpen
        >
          <div className="space-y-2">
            <div className="font-medium text-slate-300">
              {getMechanismTypeName(mechanismType)}
            </div>
            <p className="text-slate-400">
              {getMechanismDescription(mechanismType)}
            </p>
            <div className="mt-2 p-2 rounded bg-slate-800/50">
              <div className="text-xs text-slate-500 mb-1">杆件组成</div>
              <div className="grid grid-cols-2 gap-1 text-xs">
                <div className="flex items-center gap-1">
                  <div className="w-3 h-1 rounded bg-slate-500" />
                  <span>r₁ 机架 (固定)</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-1 rounded bg-cyan-500" />
                  <span>r₂ 曲柄</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-1 rounded bg-emerald-500" />
                  <span>r₃ 连杆</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-3 h-1 rounded bg-purple-500" />
                  <span>r₄ 摇杆</span>
                </div>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="格拉霍夫定理"
          icon={<Calculator className="w-4 h-4 text-cyan-400" />}
          defaultOpen
        >
          <div className="space-y-3">
            <p>{getGrashofExplanation()}</p>
            
            <div className="p-3 rounded-lg bg-slate-800/50 border border-cyan-500/20">
              <div className="font-mono text-cyan-400 text-center mb-2">
                {getGrashofFormula()}
              </div>
              <div className="text-xs text-slate-500 text-center">
                l_min + l_max ≤ l_a + l_b
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span>最短杆 (l_min)</span>
                <span className="font-mono text-cyan-400">{grashofResult.shortest}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>最长杆 (l_max)</span>
                <span className="font-mono text-cyan-400">{grashofResult.longest}</span>
              </div>
              <div className="flex justify-between items-center">
                <span>l_min + l_max</span>
                <span className={`font-mono ${grashofResult.isGrashof ? 'text-emerald-400' : 'text-red-400'}`}>
                  {grashofResult.sumShortestLongest}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span>其余两杆之和</span>
                <span className="font-mono text-slate-300">
                  {grashofResult.sumOtherTwo}
                </span>
              </div>
              <div className="pt-2 border-t border-slate-700/50">
                <div className={`flex items-center gap-2 ${grashofResult.isGrashof ? 'text-emerald-400' : 'text-red-400'}`}>
                  {grashofResult.isGrashof ? (
                    <span className="text-lg">✓</span>
                  ) : (
                    <AlertTriangle className="w-4 h-4" />
                  )}
                  <span className="font-medium">
                    {grashofResult.isGrashof ? '满足格拉霍夫条件' : '不满足格拉霍夫条件'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="机构类型判断"
          icon={<Calculator className="w-4 h-4 text-emerald-400" />}
        >
          <div className="space-y-3">
            <div className="p-2 rounded bg-slate-800/50 text-xs space-y-2">
              <div className="font-medium text-slate-300 mb-2">判断规则</div>
              <div className="space-y-1 text-slate-400">
                <p>1. 最短杆为机架 → 双曲柄机构</p>
                <p>2. 最短杆为连架杆 → 曲柄摇杆机构</p>
                <p>3. 最短杆为连杆 → 双摇杆机构</p>
                <p>4. 不满足格拉霍夫条件 → 双摇杆机构</p>
              </div>
            </div>
            
            <div className="p-2 rounded bg-slate-800/50 text-xs">
              <div className="font-medium text-slate-300 mb-2">当前参数分析</div>
              <div className="space-y-1 text-slate-400">
                <p>最短杆位置: 第 {grashofResult.shortestIndex + 1} 根杆 (r{grashofResult.shortestIndex + 1})</p>
                <p>最短杆类型: {['机架', '曲柄', '连杆', '摇杆'][grashofResult.shortestIndex]}</p>
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="运动学公式"
          icon={<Calculator className="w-4 h-4 text-purple-400" />}
        >
          <div className="space-y-3 text-xs">
            <div>
              <div className="font-medium text-slate-300 mb-1">位置分析</div>
              <div className="p-2 rounded bg-slate-800/50 font-mono text-purple-400">
                B = (r₂·cosθ₂, r₂·sinθ₂)
              </div>
              <div className="p-2 rounded bg-slate-800/50 font-mono text-purple-400 mt-1">
                C = B + r₃·(cosθ₃, sinθ₃)
              </div>
            </div>
            
            <div>
              <div className="font-medium text-slate-300 mb-1">速度分析</div>
              <div className="p-2 rounded bg-slate-800/50 font-mono text-emerald-400">
                ω₃ = r₂·ω₂·sin(θ₂-θ₄) / (r₃·sin(θ₃-θ₄))
              </div>
            </div>
            
            <div>
              <div className="font-medium text-slate-300 mb-1">传动角</div>
              <div className="p-2 rounded bg-slate-800/50 font-mono text-orange-400">
                γ = |π - |θ₃ - θ₄||
              </div>
              <div className="text-slate-500 mt-1">
                传动角应大于 40°~50° 以保证良好的传力性能
              </div>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="设计建议"
          icon={<Lightbulb className="w-4 h-4 text-amber-400" />}
        >
          <div className="space-y-2 text-xs">
            <div className="p-2 rounded bg-amber-500/10 border border-amber-500/30">
              <div className="font-medium text-amber-400 mb-1">曲柄摇杆机构</div>
              <p className="text-amber-200/70">
                曲柄为最短杆，常用于将连续回转转换为往复摆动，如破碎机、输送机等。
              </p>
            </div>
            
            <div className="p-2 rounded bg-cyan-500/10 border border-cyan-500/30">
              <div className="font-medium text-cyan-400 mb-1">双曲柄机构</div>
              <p className="text-cyan-200/70">
                机架为最短杆，可实现等速或变速传动，如惯性筛、插床机构等。
              </p>
            </div>
            
            <div className="p-2 rounded bg-purple-500/10 border border-purple-500/30">
              <div className="font-medium text-purple-400 mb-1">双摇杆机构</div>
              <p className="text-purple-200/70">
                两连架杆均为摇杆，常用于操纵机构、起重机构等。
              </p>
            </div>

            <div className="mt-3 p-2 rounded bg-red-500/10 border border-red-500/30">
              <div className="font-medium text-red-400 mb-1">⚠️ 注意事项</div>
              <ul className="text-red-200/70 space-y-1 list-disc list-inside">
                <li>避免传动角过小（小于30°）</li>
                <li>检查机构是否存在死点位置</li>
                <li>确保杆件运动时不发生干涉</li>
                <li>考虑机构的动平衡问题</li>
              </ul>
            </div>
          </div>
        </CollapsibleSection>
      </div>
    </div>
  );
}
