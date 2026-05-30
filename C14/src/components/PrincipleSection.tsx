import React from 'react';
import { Atom, Leaf, Zap, Clock, BookOpen, Lightbulb } from 'lucide-react';

const principleCards = [
  {
    icon: Atom,
    title: '什么是碳14？',
    description: '碳14是碳的一种放射性同位素，会不断衰变为氮14。它在大气中的含量保持相对恒定，通过光合作用进入植物体内，再通过食物链进入动物和人类体内。',
    color: 'from-indigo-500 to-indigo-700',
    delay: '1.1s',
  },
  {
    icon: Clock,
    title: '半衰期原理',
    description: '碳14的半衰期约为5730年，即每经过5730年，生物体内的碳14就会减少一半。通过测量剩余碳14的比例，就可以推算出生物死亡的年代。',
    color: 'from-amber-500 to-amber-700',
    delay: '1.2s',
  },
  {
    icon: Zap,
    title: '衰变公式',
    description: 'N(t) = N₀ × (1/2)^(t/T₁/₂)，其中N(t)是t时刻的碳14数量，N₀是初始数量，T₁/₂是半衰期（5730年）。',
    color: 'from-moss-400 to-moss-600',
    delay: '1.3s',
  },
  {
    icon: Leaf,
    title: '适用范围',
    description: '碳14定年法适用于测定500年至60000年前的有机物质样本，如木头、骨骼、贝壳、纺织品等。超过这个范围，碳14含量太低难以准确测量。',
    color: 'from-bronze-400 to-bronze-600',
    delay: '1.4s',
  },
  {
    icon: BookOpen,
    title: '历史贡献',
    description: '碳14定年法由美国科学家威拉得·利比在1940年代发明，为此他获得了1960年诺贝尔化学奖。这项技术彻底改变了考古学和地质学的研究方法。',
    color: 'from-purple-500 to-purple-700',
    delay: '1.5s',
  },
  {
    icon: Lightbulb,
    title: '现代应用',
    description: '除了考古学，碳14定年法还用于地质学、古生物学、环境科学、艺术品鉴定等领域，是研究地球历史和人类文明的重要工具。',
    color: 'from-cyan-500 to-cyan-700',
    delay: '1.6s',
  },
];

const formulaSteps = [
  { label: '已知', content: 'R = 50% (剩余碳14比例)' },
  { label: '公式', content: 't = -5730 × log₂(R/100)' },
  { label: '代入', content: 't = -5730 × log₂(0.5)' },
  { label: '计算', content: 't = -5730 × (-1)' },
  { label: '结果', content: 't = 5730 年' },
];

export default function PrincipleSection() {
  return (
    <div className="mt-6">
      <h2 className="text-2xl font-display font-bold text-gradient mb-6 text-center">
        碳14定年法原理详解
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {principleCards.map((card, index) => (
          <div
            key={index}
            className="glass-card p-6 hover:scale-[1.02] transition-transform duration-300 animate-slide-up"
            style={{ animationDelay: card.delay }}
          >
            <div
              className={`w-14 h-14 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 shadow-lg`}
            >
              <card.icon size={28} className="text-white" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2 font-display">{card.title}</h3>
            <p className="text-gray-400 text-sm leading-relaxed">{card.description}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-6 animate-slide-up" style={{ animationDelay: '1.7s' }}>
        <h3 className="text-xl font-display font-bold text-gradient mb-6 text-center">
          计算示例：如何推算年代？
        </h3>

        <div className="flex flex-wrap items-center justify-center gap-4">
          {formulaSteps.map((step, index) => (
            <React.Fragment key={index}>
              <div className="flex flex-col items-center">
                <span className="text-xs text-gray-500 mb-2 uppercase tracking-wider">
                  {step.label}
                </span>
                <div className="bg-black/30 rounded-lg px-6 py-3 border border-white/10 min-w-[180px] text-center">
                  <code className="text-amber-400 font-mono text-sm">{step.content}</code>
                </div>
              </div>
              {index < formulaSteps.length - 1 && (
                <span className="text-gray-500 text-2xl">→</span>
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="mt-6 bg-indigo-950/50 rounded-lg p-4 border border-indigo-500/20">
          <p className="text-gray-300 text-center text-sm">
            <span className="text-moss-400 font-semibold">结论：</span>
            当碳14剩余比例为50%时，说明已经过了正好一个半衰期（5730年）。
            这就是为什么碳14定年法能够准确测定古代遗物的年代！
          </p>
        </div>
      </div>
    </div>
  );
}
