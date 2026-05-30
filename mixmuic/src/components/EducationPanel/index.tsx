import { BookOpen, Info } from 'lucide-react';
import { AccordionCard } from './AccordionCard';

export const EducationPanel = () => {
  return (
    <div className="glass-card p-4 h-full animate-fade-in" style={{ animationDelay: '0.3s' }}>
      <div className="flex items-center gap-2 mb-4">
        <BookOpen className="w-5 h-5 text-neon-pink" />
        <h2 className="text-lg font-semibold text-white font-display">
          原理说明
        </h2>
      </div>
      
      <div className="space-y-3 overflow-y-auto scrollbar-thin pr-2" style={{ maxHeight: 'calc(100vh - 180px)' }}>
        <AccordionCard
          title="什么是混响？"
          subtitle="Reverb Basics"
          iconColor="text-neon-cyan"
          defaultOpen={true}
        >
          <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
            <p>
              <span className="text-neon-cyan font-semibold">混响 (Reverberation)</span> 是声音在封闭空间中经过多次反射后形成的自然声学现象。
            </p>
            <p>
              当声源发出声音后，声波会向四周传播，遇到墙壁、天花板、地面等界面时发生反射。
              这些反射声经过不同路径到达听者耳朵，形成了我们感知到的空间感和环境特性。
            </p>
            <div className="p-2 rounded-lg bg-white/5 border border-white/10 mt-2">
              <p className="text-[11px] text-gray-400">
                <Info className="w-3 h-3 inline mr-1 text-neon-amber" />
                混响是音乐厅、录音棚、教堂等空间声学设计的核心参数。
              </p>
            </div>
          </div>
        </AccordionCard>
        
        <AccordionCard
          title="脉冲响应 (IR)"
          subtitle="Impulse Response"
          iconColor="text-neon-amber"
        >
          <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
            <p>
              <span className="text-neon-amber font-semibold">脉冲响应</span> 是描述一个空间声学特性的最直接方式。
              它记录了一个瞬间脉冲声音（如拍手）在空间中随时间衰减的完整过程。
            </p>
            <div className="grid grid-cols-3 gap-2 mt-2">
              <div className="text-center p-2 rounded-lg bg-neon-cyan/10 border border-neon-cyan/30">
                <div className="text-neon-cyan font-bold text-sm">直达声</div>
                <div className="text-[9px] text-gray-400 mt-1">最先到达，最强</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-neon-amber/10 border border-neon-amber/30">
                <div className="text-neon-amber font-bold text-sm">早期反射</div>
                <div className="text-[9px] text-gray-400 mt-1">50ms内的反射</div>
              </div>
              <div className="text-center p-2 rounded-lg bg-neon-purple/10 border border-neon-purple/30">
                <div className="text-neon-purple font-bold text-sm">后期混响</div>
                <div className="text-[9px] text-gray-400 mt-1">密集衰减反射</div>
              </div>
            </div>
            <div className="mt-2 p-2 rounded-lg bg-white/5 font-mono text-[10px]">
              <div className="text-gray-400 mb-1">数学表示：</div>
              <div className="text-neon-cyan">
                h(t) = A·δ(t) + Σ(A<sub>i</sub>·δ(t - τ<sub>i</sub>)) + e<sup>-t/τ</sup>·n(t)
              </div>
              <div className="text-gray-500 mt-1">
                直达声 + 早期反射 + 指数衰减噪声
              </div>
            </div>
          </div>
        </AccordionCard>
        
        <AccordionCard
          title="混响时间 RT60"
          subtitle="Reverberation Time"
          iconColor="text-neon-purple"
        >
          <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
            <p>
              <span className="text-neon-purple font-semibold">RT60</span> 是衡量混响衰减速度的标准参数，
              表示声音从峰值衰减 60 分贝所需的时间（秒）。
            </p>
            <div className="p-2 rounded-lg bg-white/5 mt-2">
              <div className="text-gray-400 text-[10px] mb-2">赛宾公式 (Sabine Formula):</div>
              <div className="text-center font-mono text-neon-purple text-sm">
                RT<sub>60</sub> = 0.161 × V / (A × α)
              </div>
              <div className="grid grid-cols-2 gap-2 mt-2 text-[10px] text-gray-500">
                <div>V = 房间体积</div>
                <div>A = 表面积</div>
                <div>α = 平均吸声系数</div>
                <div>0.161 = 常数</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <div className="p-2 rounded-lg border border-white/10">
                <div className="text-neon-amber font-semibold text-xs">大音乐厅</div>
                <div className="text-[10px] text-gray-400">RT60: 1.8 - 2.5s</div>
              </div>
              <div className="p-2 rounded-lg border border-white/10">
                <div className="text-neon-cyan font-semibold text-xs">录音棚</div>
                <div className="text-[10px] text-gray-400">RT60: 0.3 - 0.8s</div>
              </div>
            </div>
          </div>
        </AccordionCard>
        
        <AccordionCard
          title="频率分析"
          subtitle="Frequency Analysis"
          iconColor="text-neon-pink"
        >
          <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
            <p>
              <span className="text-neon-pink font-semibold">频谱分析</span> 展示声音在不同频率上的能量分布。
              傅里叶变换 (FFT) 将时域信号转换为频域表示。
            </p>
            <div className="space-y-1.5 mt-2">
              <div className="flex items-center gap-2">
                <div className="w-16 text-[10px] text-gray-500">20-250Hz</div>
                <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-neon-purple to-neon-pink/50"></div>
                <span className="text-[10px] text-neon-purple">低频</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16 text-[10px] text-gray-500">250-2kHz</div>
                <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-neon-cyan to-neon-purple/50"></div>
                <span className="text-[10px] text-neon-cyan">中频</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-16 text-[10px] text-gray-500">2-20kHz</div>
                <div className="flex-1 h-2 rounded-full bg-gradient-to-r from-neon-amber to-neon-cyan/50"></div>
                <span className="text-[10px] text-neon-amber">高频</span>
              </div>
            </div>
            <div className="p-2 rounded-lg bg-white/5 mt-2">
              <p className="text-[11px] text-gray-400">
                <span className="text-neon-cyan font-semibold">干信号 (Dry)</span>：未经处理的原始信号
              </p>
              <p className="text-[11px] text-gray-400 mt-1">
                <span className="text-neon-purple font-semibold">湿信号 (Wet)</span>：经过混响处理后的信号
              </p>
              <p className="text-[11px] text-gray-400 mt-1">
                <span className="text-neon-amber font-semibold">干湿比</span>：控制混响效果的浓度
              </p>
            </div>
          </div>
        </AccordionCard>
        
        <AccordionCard
          title="卷积混响原理"
          subtitle="Convolution Reverb"
          iconColor="text-neon-cyan"
        >
          <div className="space-y-2 text-xs text-gray-300 leading-relaxed">
            <p>
              <span className="text-neon-cyan font-semibold">卷积 (Convolution)</span> 是数字混响的核心算法。
              输入信号与脉冲响应进行卷积运算，模拟真实空间的声学效果。
            </p>
            <div className="p-2 rounded-lg bg-white/5 font-mono text-[10px] mt-2">
              <div className="text-gray-400 mb-1">卷积运算：</div>
              <div className="text-neon-cyan text-center">
                y(t) = x(t) * h(t) = ∫x(τ)·h(t-τ)dτ
              </div>
            </div>
            <div className="mt-2">
              <div className="flex items-center justify-center gap-2 text-[10px]">
                <div className="px-2 py-1 rounded bg-neon-cyan/20 text-neon-cyan">输入 x(t)</div>
                <span className="text-gray-500">×</span>
                <div className="px-2 py-1 rounded bg-neon-purple/20 text-neon-purple">IR h(t)</div>
                <span className="text-gray-500">=</span>
                <div className="px-2 py-1 rounded bg-neon-amber/20 text-neon-amber">输出 y(t)</div>
              </div>
            </div>
            <p className="text-[11px] text-gray-500 mt-2">
              实际应用中使用快速傅里叶变换 (FFT) 加速卷积计算，将时域卷积转换为频域乘法。
            </p>
          </div>
        </AccordionCard>
        
        <div className="p-3 rounded-xl bg-gradient-to-br from-neon-pink/10 to-neon-purple/10 border border-white/10 mt-2">
          <h4 className="text-sm font-semibold text-white mb-2 flex items-center gap-2">
            <Info className="w-4 h-4 text-neon-pink" />
            操作指南
          </h4>
          <ul className="text-[11px] text-gray-400 space-y-1.5">
            <li className="flex items-start gap-2">
              <span className="text-neon-cyan">1.</span>
              调整房间大小和墙壁材质，观察脉冲响应的变化
            </li>
            <li className="flex items-start gap-2">
              <span className="text-neon-amber">2.</span>
              点击播放按钮查看声波在房间中的传播动画
            </li>
            <li className="flex items-start gap-2">
              <span className="text-neon-purple">3.</span>
              对比干信号和湿信号的频谱差异
            </li>
            <li className="flex items-start gap-2">
              <span className="text-neon-pink">4.</span>
              调节干湿比，理解混音平衡原理
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EducationPanel;
