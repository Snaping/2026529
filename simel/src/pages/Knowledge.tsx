import { useState } from 'react';
import { BookOpen, ChevronRight, Lightbulb, Atom, Wind, Zap } from 'lucide-react';
import { useSimulationStore } from '@/store/simulationStore';

interface KnowledgeStep {
  title: string;
  icon: React.ReactNode;
  content: string;
  formula?: string;
  highlight?: string;
}

const bemSteps: KnowledgeStep[] = [
  {
    title: '动量理论',
    icon: <Wind size={18} />,
    content: '动量理论将风轮视为一个致动盘(Actuator Disk)。当气流穿过风轮盘面时，动量被提取，风速从V降至V(1-a)。其中a为轴向诱导因子，表示风速减小的比例。根据动量定理，推力dT = 4πρV²a(1-a)r·dr，扭矩dQ = 4πρΩV a\'(1-a)r³·dr。',
    formula: 'V_wind → V(1-a) → V(1-2a)',
    highlight: '轴向诱导因子 a 决定了风轮提取能量的多少',
  },
  {
    title: '叶素理论',
    icon: <Atom size={18} />,
    content: '叶素理论将叶片沿展向切分为若干微元叶素，每个叶素视为二维翼型。在叶素截面处，相对来流由风速分量V(1-a)和旋转分量Ωr(1+a\')合成，形成入流角φ。攻角α = φ - β(β为桨距角+扭转角)，据此查翼型数据获得升力系数Cl和阻力系数Cd。',
    formula: 'φ = arctan[V(1-a) / Ωr(1+a\')]',
    highlight: '攻角α决定了翼型的升阻特性',
  },
  {
    title: 'BEM耦合迭代',
    icon: <Lightbulb size={18} />,
    content: 'BEM方法的核心是动量理论与叶素理论的耦合迭代求解。从初始a=0, a\'=0开始，交替更新诱导因子直至收敛。每步迭代中：先由当前a, a\'计算入流角和攻角，再由翼型数据获得Cl/Cd，进而更新a, a\'。当a>0.4时需应用Glauert修正，考虑湍流尾流态。',
    formula: 'a = 1/(1 + 4sin²φ/(σCn))  |  a\' = 1/(4sinφcosφ/(σCt) - 1)',
    highlight: '迭代收敛条件：|a_new - a_old| < ε',
  },
  {
    title: '功率与效率',
    icon: <Zap size={18} />,
    content: '功率系数Cp = P/(½ρAV³)是衡量风轮效率的核心指标。Betz证明理论最大Cp = 16/27 ≈ 0.593，即最多提取59.3%的风能。实际风轮因叶尖损失、翼型阻力、有限叶片数等因素，Cp通常为0.4~0.5。尖速比λ = ΩR/V是重要设计参数，存在最佳λ使Cp最大。',
    formula: 'Cp_max = 16/27 ≈ 0.593 (Betz极限)',
    highlight: 'Cp-λ曲线是风力机性能的"指纹"',
  },
];

const formulas = [
  { name: '推力', formula: 'dT = ½ρW²c(C_l\\cosφ + C_d\\sinφ)dr', desc: '叶素法向力沿展向积分' },
  { name: '扭矩', formula: 'dQ = ½ρW²c(C_l\\sinφ - C_d\\cosφ)r·dr', desc: '叶素切向力产生扭矩' },
  { name: '功率系数', formula: 'C_p = \\frac{\\Omega Q}{\\frac{1}{2}\\rho A V^3}', desc: '输出功率与风能之比' },
  { name: '推力系数', formula: 'C_T = \\frac{T}{\\frac{1}{2}\\rho A V^2}', desc: '推力与动压面积之比' },
  { name: 'Betz极限', formula: 'C_{p,max} = \\frac{16}{27} \\approx 0.593', desc: '理论最大能量提取效率' },
  { name: '尖速比', formula: '\\lambda = \\frac{\\Omega R}{V}', desc: '叶尖速度与风速之比' },
  { name: 'Glauert修正', formula: 'a_{new} = \\frac{1}{2}\\left(2 + K - \\sqrt{K^2 + 4K(1-2a)}\\right)', desc: 'a>0.4时的湍流尾流修正' },
  { name: '叶尖损失', formula: 'F_{tip} = \\frac{2}{\\pi}\\cos^{-1}\\left(e^{-\\frac{B}{2}\\cdot\\frac{R-r}{r\\sinφ}}\\right)', desc: 'Prandtl叶尖修正因子' },
];

export default function KnowledgePage() {
  const [activeStep, setActiveStep] = useState(0);
  const [activeFormula, setActiveFormula] = useState<number | null>(null);
  const toggleKnowledge = useSimulationStore((s) => s.toggleKnowledge);

  return (
    <div className="min-h-screen bg-[#0a1628] text-[#E8F0FE] p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <BookOpen size={28} className="text-[#00E5CC]" />
            知识点解析 · 叶素动量理论(BEM)
          </h1>
          <button
            onClick={toggleKnowledge}
            className="px-4 py-2 bg-[#00E5CC]/20 text-[#00E5CC] rounded-lg hover:bg-[#00E5CC]/30 transition text-sm flex items-center gap-2"
          >
            <ChevronRight size={16} />
            返回仿真
          </button>
        </div>

        <div className="mb-6">
          <div className="flex gap-2 mb-6">
            {bemSteps.map((step, i) => (
              <button
                key={i}
                onClick={() => setActiveStep(i)}
                className={`flex-1 flex items-center gap-2 px-4 py-3 rounded-lg transition-all text-sm font-medium ${
                  i === activeStep
                    ? 'bg-[#00E5CC]/20 text-[#00E5CC] border border-[#00E5CC]/40'
                    : 'bg-[#0d1f35] text-[#8899aa] border border-[#1a2a40] hover:bg-[#1a2a40]'
                }`}
              >
                {step.icon}
                {step.title}
              </button>
            ))}
          </div>

          <div className="glass-panel p-6 rounded-xl">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-[#00E5CC]">
              {bemSteps[activeStep].icon}
              {bemSteps[activeStep].title}
            </h2>
            <p className="text-[#c0d0e0] leading-relaxed mb-4 text-sm">
              {bemSteps[activeStep].content}
            </p>
            {bemSteps[activeStep].formula && (
              <div className="bg-[#0d1f35] rounded-lg p-4 mb-3">
                <div className="text-[10px] text-[#8899aa] mb-1">关键公式</div>
                <div className="text-[#00E5CC] font-mono text-sm">{bemSteps[activeStep].formula}</div>
              </div>
            )}
            {bemSteps[activeStep].highlight && (
              <div className="bg-[#FF6B35]/10 border border-[#FF6B35]/30 rounded-lg p-3 flex items-start gap-2">
                <Lightbulb size={16} className="text-[#FF6B35] mt-0.5 shrink-0" />
                <span className="text-[#FF6B35] text-xs">{bemSteps[activeStep].highlight}</span>
              </div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Atom size={20} className="text-[#FFD700]" />
            核心公式速查
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {formulas.map((f, i) => (
              <div
                key={i}
                onClick={() => setActiveFormula(activeFormula === i ? null : i)}
                className="glass-panel p-4 rounded-xl cursor-pointer hover:border-[#00E5CC]/40 transition-all"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-[#E8F0FE]">{f.name}</span>
                  <ChevronRight size={14} className={`text-[#8899aa] transition-transform ${activeFormula === i ? 'rotate-90' : ''}`} />
                </div>
                <div className="text-[#00E5CC] font-mono text-xs">{f.formula}</div>
                {activeFormula === i && (
                  <div className="mt-2 pt-2 border-t border-[#1a2a40] text-[#8899aa] text-xs">
                    {f.desc}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 glass-panel p-6 rounded-xl">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <Lightbulb size={20} className="text-[#FF6B35]" />
            Betz极限推导
          </h2>
          <div className="space-y-3 text-sm text-[#c0d0e0] leading-relaxed">
            <p>设风轮盘面面积为A，远前方风速为V₁，盘面处风速为V，远后方风速为V₂。</p>
            <p>由质量守恒：ṁ = ρAV₁(1-a) = ρAV</p>
            <p>由动量定理：推力 T = ṁ(V₁ - V₂) = ρAV(1-a)·2aV₁</p>
            <p>功率 P = T·V = 2ρAV₁³a(1-a)²</p>
            <p>功率系数 C<sub>p</sub> = P/(½ρAV₁³) = 4a(1-a)²</p>
            <p>对a求导令其为零：dC<sub>p</sub>/da = 4(1-a)(1-3a) = 0</p>
            <p>解得 a = 1/3，代入得 C<sub>p,max</sub> = 16/27 ≈ 0.5926</p>
            <div className="bg-[#00E5CC]/10 border border-[#00E5CC]/30 rounded-lg p-4 mt-4">
              <div className="text-[#00E5CC] font-bold mb-1">结论</div>
              <p className="text-[#00E5CC]">
                任何风力机最多只能提取风能的 59.3%，这就是 Betz 极限。实际风力机还需考虑叶片阻力、叶尖损失、有限叶片数等，Cp 通常在 0.4~0.5 之间。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
