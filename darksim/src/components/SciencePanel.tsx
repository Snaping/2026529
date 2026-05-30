import { useState } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import { BookOpen, ChevronDown, ChevronRight, X } from 'lucide-react';

interface Section {
  title: string;
  items: {
    subtitle: string;
    content: string;
  }[];
}

const sections: Section[] = [
  {
    title: '暗物质与暗物质晕',
    items: [
      {
        subtitle: '什么是暗物质',
        content: '暗物质是一种不发射、不吸收也不反射电磁辐射的假想物质形式。它约占宇宙质能总量的27%，远超可见物质的5%。虽然无法直接观测，但通过引力效应可以推断其存在。',
      },
      {
        subtitle: '暗物质存在的证据',
        content: '① 星系旋转曲线：星系外围恒星的速度远超预期，暗示存在大量不可见质量。\n② 引力透镜效应：光线经过大质量天体时发生弯曲，观测到的弯曲程度远超可见物质所能产生。\n③ 宇宙微波背景辐射：其微小温度涨落的模式与暗物质模型高度吻合。',
      },
      {
        subtitle: '暗物质晕',
        content: '暗物质晕是包围星系的巨大不可见结构，为星系提供引力支架。典型银河系大小的暗物质晕延伸范围可达数十万光年，质量是可见星系的10-100倍。本模拟展示的正是暗物质粒子如何在引力作用下聚集形成晕结构的过程。',
      },
    ],
  },
  {
    title: 'N体模拟原理',
    items: [
      {
        subtitle: '万有引力定律',
        content: '牛顿万有引力定律描述了两个质点之间的引力：\n\nF = G × m₁ × m₂ / r²\n\n其中G为引力常数，m₁和m₂为两质点质量，r为它们之间的距离。在本模拟中，每对粒子之间都按此公式计算引力。',
      },
      {
        subtitle: 'N体问题',
        content: 'N体问题是天体力学中的经典问题：给定N个质点的初始位置和速度，求解它们在万有引力作用下的运动轨迹。当N很大时，无法求得解析解，只能通过数值方法近似求解。本模拟采用直接求和法，计算每对粒子间的引力，复杂度为O(N²)。',
      },
      {
        subtitle: 'Barnes-Hut算法',
        content: 'Barnes-Hut算法是一种树形近似方法，将空间递归划分为八叉树（3D）或四叉树（2D）结构。对于远处的粒子群，将其视为一个整体计算引力，从而将复杂度降低到O(N log N)。本模拟的粒子规模较小，直接求和已足够高效。',
      },
      {
        subtitle: '蛙跳积分法',
        content: '本模拟采用Leapfrog（蛙跳）积分法，这是一种辛积分器，具有良好的能量守恒特性。其步骤为：\n\n① 半步速度更新：v(t+½dt) = v(t) + a(t)×½dt\n② 全步位置更新：x(t+dt) = x(t) + v(t+½dt)×dt\n③ 重新计算加速度\n④ 半步速度更新：v(t+dt) = v(t+½dt) + a(t+dt)×½dt',
      },
      {
        subtitle: '软化参数',
        content: '当两个粒子距离极近时，引力趋于无穷大（r→0时F→∞），导致数值不稳定。软化参数ε的引入将引力公式修改为：\n\nF = G × m₁ × m₂ / (r² + ε²)\n\n这防止了近距离奇异性的出现，使模拟更加稳定和物理合理。',
      },
    ],
  },
  {
    title: '宇宙结构形成',
    items: [
      {
        subtitle: '从量子涨落到密度扰动',
        content: '宇宙大爆炸后极短时间内，量子涨落产生了微小的密度不均匀性。这些不均匀性在暴胀期间被拉伸到宏观尺度，成为后来结构形成的种子。宇宙微波背景辐射中的温度涨落（约10⁻⁵量级）正是这些原初密度扰动的印记。',
      },
      {
        subtitle: '暗物质率先坍缩',
        content: '由于暗物质不参与电磁相互作用，不受辐射压力影响，它可以在宇宙早期就开始引力坍缩。普通物质（重子物质）则因辐射压力而被"推散"，直到宇宙冷却到足以让原子形成后，才开始落入暗物质已经建立起的引力势阱中。',
      },
      {
        subtitle: '等级式结构形成',
        content: '宇宙结构形成遵循"自下而上"的等级式模式：首先形成小尺度的暗物质晕，然后通过并合和吸积逐渐形成更大的结构。这种从小到大的聚集过程正是本模拟所展示的核心物理过程。',
      },
      {
        subtitle: '宇宙网',
        content: '在最大的尺度上，暗物质和星系分布形成了一个网状结构——宇宙网。它由致密的节点（星系团）、细长的纤维（连接节点的丝状结构）和空旷的空洞组成。本模拟中的粒子聚集过程，在微观尺度上再现了纤维状结构形成的早期阶段。',
      },
    ],
  },
];

export default function SciencePanel() {
  const { isScienceOpen, setScienceOpen } = useSimulationStore();
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([0]));
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set(['0-0']));

  const toggleSection = (index: number) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const toggleItem = (key: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  if (!isScienceOpen) return null;

  return (
    <div className="fixed left-0 top-0 bottom-0 w-96 glass-panel rounded-l-none z-30 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-particle-cyan/10">
        <div className="flex items-center gap-2">
          <BookOpen size={16} className="text-particle-cyan" />
          <h2 className="font-orbitron text-sm tracking-wider text-particle-cyan">科学普及</h2>
        </div>
        <button
          onClick={() => setScienceOpen(false)}
          className="glass-button p-1.5"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {sections.map((section, sIdx) => (
          <div key={sIdx} className="rounded-lg overflow-hidden">
            <button
              onClick={() => toggleSection(sIdx)}
              className="w-full flex items-center gap-2 py-2 px-3 text-left hover:bg-white/5 transition-colors"
            >
              {expandedSections.has(sIdx) ? (
                <ChevronDown size={14} className="text-particle-cyan" />
              ) : (
                <ChevronRight size={14} className="text-particle-cyan" />
              )}
              <span className="font-exo text-sm font-medium text-gray-200">{section.title}</span>
            </button>

            {expandedSections.has(sIdx) && (
              <div className="pl-5 pr-2 space-y-2 pb-2">
                {section.items.map((item, iIdx) => {
                  const key = `${sIdx}-${iIdx}`;
                  return (
                    <div key={key} className="rounded-md overflow-hidden">
                      <button
                        onClick={() => toggleItem(key)}
                        className="w-full flex items-start gap-2 py-1.5 px-2 text-left hover:bg-white/5 transition-colors"
                      >
                        <ChevronRight
                          size={12}
                          className={`mt-0.5 shrink-0 transition-transform ${
                            expandedItems.has(key) ? 'rotate-90 text-particle-green' : 'text-gray-600'
                          }`}
                        />
                        <span className="text-xs font-medium text-gray-300">{item.subtitle}</span>
                      </button>
                      {expandedItems.has(key) && (
                        <div className="px-2 pb-2 pl-6">
                          <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-line font-exo">
                            {item.content}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="p-3 border-t border-particle-cyan/10">
        <p className="text-[9px] text-gray-600 text-center font-exo">
          点击展开各章节了解模拟背后的物理原理
        </p>
      </div>
    </div>
  );
}
