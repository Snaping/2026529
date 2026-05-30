import { useEffect, useRef, useState } from 'react';
import { useSimulationStore } from '../store/simulationStore';
import { X, ChevronDown, ChevronUp } from 'lucide-react';
import katex from 'katex';

interface TheorySection {
  id: string;
  title: string;
  content: string;
  formulas: { tex: string; caption: string }[];
}

const THEORY_SECTIONS: TheorySection[] = [
  {
    id: 'nbody',
    title: 'N体问题',
    content: `N体问题是天体物理学中最经典也最困难的问题之一。给定N个质点，每个质点受到其他所有质点的引力作用，目标是求解所有质点随时间的运动轨迹。

在暗物质晕模拟中，每个暗物质粒子都被视为一个质点，它们之间通过万有引力相互作用。当N很大时（宇宙学模拟中N可达数十亿），精确计算所有粒子对之间的引力在计算上是不可行的，这催生了各种近似算法。

直接求和法（Direct Summation）对所有N(N-1)/2对粒子逐一计算引力，时间复杂度为O(N²)。本模拟采用的就是这种最直接的方法。在大型宇宙学模拟中，通常采用Barnes-Hut树算法（O(N log N)）或快速多极子法（FMM）来加速计算。`,
    formulas: [
      {
        tex: '\\mathbf{F}_{ij} = -\\frac{G m_i m_j}{|\\mathbf{r}_{ij}|^3} \\mathbf{r}_{ij}',
        caption: '牛顿万有引力定律：粒子i受到粒子j的引力',
      },
      {
        tex: '\\mathbf{a}_i = \\sum_{j \\neq i} \\frac{G m_j (\\mathbf{r}_j - \\mathbf{r}_i)}{|\\mathbf{r}_j - \\mathbf{r}_i|^3}',
        caption: '粒子i的加速度：所有其他粒子引力的叠加',
      },
      {
        tex: '\\mathcal{O}(N^2) \\rightarrow \\text{Barnes-Hut: } \\mathcal{O}(N \\log N)',
        caption: '计算复杂度：直接求和 vs 树算法',
      },
    ],
  },
  {
    id: 'softening',
    title: '引力软化',
    content: `在数值N体模拟中，当两个粒子非常接近时，引力会趋于无穷大（1/r²发散），导致数值积分不稳定甚至产生非物理的"二体散射"事件。引力软化是解决这一问题的关键技术。

Plummer软化是最常用的软化方案，它将1/r²势替换为1/(r²+ε²)的形式，其中ε称为软化长度（softening length）。当r >> ε时，软化势趋近于牛顿势；当r → 0时，力保持有限。这等价于将点质量替换为一个有限大小的密度分布（Plummer球）。

软化长度ε的选择需要权衡：太大会过度平滑引力场，丢失小尺度结构信息；太小则无法有效抑制数值噪声。一般选择ε接近平均粒子间距。`,
    formulas: [
      {
        tex: '\\Phi(r) = -\\frac{Gm}{\\sqrt{r^2 + \\varepsilon^2}}',
        caption: 'Plummer软化引力势',
      },
      {
        tex: '\\mathbf{F} = -\\frac{Gm_1 m_2 \\, \\mathbf{r}}{(r^2 + \\varepsilon^2)^{3/2}}',
        caption: 'Plummer软化引力',
      },
      {
        tex: '\\rho_{\\text{Plummer}}(r) = \\frac{3M}{4\\pi \\varepsilon^3} \\left(1 + \\frac{r^2}{\\varepsilon^2}\\right)^{-5/2}',
        caption: 'Plummer密度分布：软化等价于有限大小粒子',
      },
    ],
  },
  {
    id: 'leapfrog',
    title: '蛙跳积分器',
    content: `蛙跳积分器（Leapfrog Integrator）是一种辛积分算法（Symplectic Integrator），在天体力学和N体模拟中被广泛使用。与简单的欧拉法不同，辛积分器能够长时间保持系统的哈密顿结构，即能量不会随时间系统性漂移。

蛙跳法的核心思想是"交错"更新位置和速度：先对速度做半步更新（kick），然后对位置做全步更新（drift），再对新位置计算加速度，最后再做半步速度更新（kick）。这种kick-drift-kick形式保证了时间可逆性和辛性质。

对于暗物质模拟而言，辛性质至关重要。普通的欧拉法在长时间运行后能量会持续增长或衰减，导致模拟结果严重偏离物理真实。而蛙跳法即使运行数百万步，总能量的偏差也能控制在很小的范围内。`,
    formulas: [
      {
        tex: 'v(t+\\tfrac{\\Delta t}{2}) = v(t) + \\tfrac{\\Delta t}{2} \\, a(t)',
        caption: '第一步半步速度更新（Kick）',
      },
      {
        tex: 'x(t+\\Delta t) = x(t) + \\Delta t \\, v(t+\\tfrac{\\Delta t}{2})',
        caption: '全步位置更新（Drift）',
      },
      {
        tex: 'v(t+\\Delta t) = v(t+\\tfrac{\\Delta t}{2}) + \\tfrac{\\Delta t}{2} \\, a(t+\\Delta t)',
        caption: '第二步半步速度更新（Kick）',
      },
    ],
  },
  {
    id: 'nfw',
    title: 'NFW密度轮廓',
    content: `NFW轮廓（Navarro-Frenk-White profile）是暗物质晕密度分布的标准模型，由Navarro、Frenk和White在1996年通过N体模拟发现。

他们发现，无论暗物质晕的质量大小、形成历史如何，其密度分布都可以用一个普适的双幂律形式描述：在中心区域密度∝r⁻¹（尖端），在外部区域密度∝r⁻³（缓慢衰减）。这两个幂律之间的转折半径rₛ称为尺度半径。

NFW轮廓的一个重要推论是暗物质晕的质量发散问题——当r→∞时，积分质量对数发散，因此需要引入截断半径。NFW轮廓的出现被认为是暗物质冷暗物质（CDM）模型的重要预言之一，也已被观测（如引力透镜效应）所验证。

在我们的模拟中，你可以通过开启密度轮廓图，观察粒子聚集后的径向密度分布，并与理论NFW轮廓（橙色虚线）进行对比。`,
    formulas: [
      {
        tex: '\\rho(r) = \\frac{\\rho_0}{\\frac{r}{r_s}\\left(1 + \\frac{r}{r_s}\\right)^2}',
        caption: 'NFW密度轮廓',
      },
      {
        tex: '\\rho \\propto r^{-1} \\quad (r \\ll r_s), \\qquad \\rho \\propto r^{-3} \\quad (r \\gg r_s)',
        caption: 'NFW轮廓的渐近行为',
      },
      {
        tex: 'M(r) = 4\\pi \\rho_0 r_s^3 \\left[\\ln\\left(1 + \\frac{r}{r_s}\\right) - \\frac{r/r_s}{1 + r/r_s}\\right]',
        caption: 'NFW轮廓的 enclosed mass',
      },
    ],
  },
  {
    id: 'hierarchical',
    title: '等级成团理论',
    content: `等级成团（Hierarchical Clustering）是冷暗物质宇宙学中结构形成的核心机制。根据这一理论，宇宙中的结构是"自下而上"形成的：小尺度结构最先通过引力塌缩形成，然后通过并合和吸积逐渐构建出更大的结构。

这一过程的物理基础是金斯不稳定性（Jeans Instability）。在膨胀的宇宙中，只有当涨落的尺度超过金斯长度时，引力才能克服宇宙膨胀和压力的抵抗，导致密度扰动增长。在暗物质主导的宇宙中，由于暗物质没有压力支持，小尺度的扰动可以率先增长。

暗物质首先在密度涨落最大的地方塌缩形成小暗物质晕，这些小晕随后作为"积木"通过引力相互吸引并并合，逐步形成更大的晕。这种等级式的成团过程产生了宇宙的大尺度结构——宇宙网（Cosmic Web），由致密的暗物质晕节点、连接它们的丝状结构和低密度的空洞组成。

在我们的"丝状结构"预设场景中，你可以观察到这种等级成团的早期阶段：粒子沿着特定的方向优先聚集，形成丝状和节点结构。`,
    formulas: [
      {
        tex: '\\lambda_J = \\sqrt{\\frac{\\pi c_s^2}{G \\bar{\\rho}}}',
        caption: '金斯长度：引力塌缩的临界尺度',
      },
      {
        tex: '\\delta(t) \\propto a(t) = \\frac{1}{1+z}',
        caption: '线性增长：密度扰动与宇宙尺度因子成正比',
      },
      {
        tex: '\\delta_c \\approx 1.686',
        caption: '球塌缩临界过密度：扰动超过此值即发生塌缩',
      },
    ],
  },
  {
    id: 'virial',
    title: '位力定理',
    content: `位力定理（Virial Theorem）是引力系统达到动力学平衡后的基本约束关系。对于一个自引力系统，当其达到位力平衡时，动能的时间平均值等于势能时间平均值的负一半。

在暗物质晕的语境下，位力定理有重要应用：当一个暗物质晕通过引力塌缩形成后，它会经历一个"位力化"（virialization）过程——通过粒子间的引力散射重新分配能量，最终达到位力平衡状态。位力化后的暗物质晕半径约为最大膨胀半径的一半。

位力定理也是定义暗物质晕边界的理论基础。通常将暗物质晕的边界定义在密度等于宇宙临界密度200倍的位置，称为R₂₀₀。在这个半径内，暗物质晕的总质量称为M₂₀₀。我们的模拟中可以通过能量监测观察系统是否趋向位力平衡——当总能量守恒且2K+U≈0时，系统接近位力化。`,
    formulas: [
      {
        tex: '2\\langle K \\rangle + \\langle U \\rangle = 0',
        caption: '位力定理：引力平衡系统的基本关系',
      },
      {
        tex: 'E = K + U = -K = \\frac{U}{2}',
        caption: '位力平衡时的能量关系',
      },
      {
        tex: 'R_{200} : \\quad \\rho(R_{200}) = 200 \\rho_{\\text{crit}}',
        caption: '位力半径：密度降至临界密度200倍处',
      },
    ],
  },
];

function KaTeXFormula({ tex, caption }: { tex: string; caption: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      try {
        katex.render(tex, ref.current, {
          displayMode: true,
          throwOnError: false,
        });
      } catch {
        ref.current.textContent = tex;
      }
    }
  }, [tex]);

  return (
    <div className="my-3">
      <div
        ref={ref}
        className="py-2 px-3 rounded-lg text-center overflow-x-auto"
        style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.08)' }}
      />
      <p
        className="text-xs mt-1 text-center"
        style={{ color: 'var(--color-text-dim)' }}
      >
        {caption}
      </p>
    </div>
  );
}

export default function TheoryPanel() {
  const { showTheoryPanel, toggleTheoryPanel } = useSimulationStore();
  const [expandedSection, setExpandedSection] = useState<string | null>('nbody');

  if (!showTheoryPanel) return null;

  return (
    <div
      className="fixed top-0 right-0 z-30 h-full w-[420px] transition-transform duration-300"
      style={{
        background: 'var(--color-bg-card)',
        borderLeft: '1px solid var(--color-border)',
        backdropFilter: 'blur(20px)',
      }}
    >
      <div
        className="flex items-center justify-between px-5 py-4 border-b"
        style={{ borderColor: 'var(--color-border)' }}
      >
        <h2
          className="text-sm font-semibold tracking-wider"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--color-cyan)' }}
        >
          PHYSICS THEORY
        </h2>
        <button
          onClick={toggleTheoryPanel}
          className="p-1 rounded transition-colors hover:bg-white/5"
        >
          <X size={16} style={{ color: 'var(--color-text-dim)' }} />
        </button>
      </div>

      <div className="px-3 py-2 border-b flex gap-1 overflow-x-auto" style={{ borderColor: 'var(--color-border)' }}>
        {THEORY_SECTIONS.map((s) => (
          <button
            key={s.id}
            onClick={() => setExpandedSection(expandedSection === s.id ? null : s.id)}
            className="px-2.5 py-1 rounded text-xs whitespace-nowrap transition-all duration-200"
            style={{
              background: expandedSection === s.id ? 'rgba(0,212,255,0.15)' : 'transparent',
              color: expandedSection === s.id ? 'var(--color-cyan)' : 'var(--color-text-dim)',
              border: expandedSection === s.id ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent',
            }}
          >
            {s.title}
          </button>
        ))}
      </div>

      <div className="overflow-y-auto" style={{ height: 'calc(100vh - 110px)' }}>
        {THEORY_SECTIONS.map((section) => (
          <div key={section.id}>
            <button
              onClick={() => setExpandedSection(expandedSection === section.id ? null : section.id)}
              className="w-full flex items-center justify-between px-5 py-3 transition-colors hover:bg-white/[0.02]"
            >
              <span
                className="text-sm font-medium"
                style={{ color: expandedSection === section.id ? 'var(--color-cyan)' : 'var(--color-text)' }}
              >
                {section.title}
              </span>
              {expandedSection === section.id ? (
                <ChevronUp size={14} style={{ color: 'var(--color-text-dim)' }} />
              ) : (
                <ChevronDown size={14} style={{ color: 'var(--color-text-dim)' }} />
              )}
            </button>

            {expandedSection === section.id && (
              <div className="px-5 pb-4">
                <div
                  className="text-sm leading-relaxed whitespace-pre-line"
                  style={{ color: 'var(--color-text)' }}
                >
                  {section.content}
                </div>
                <div className="mt-4 space-y-1">
                  {section.formulas.map((f, idx) => (
                    <KaTeXFormula key={idx} tex={f.tex} caption={f.caption} />
                  ))}
                </div>
              </div>
            )}

            {expandedSection !== section.id && (
              <div
                className="mx-5 border-b"
                style={{ borderColor: 'var(--color-border)' }}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
