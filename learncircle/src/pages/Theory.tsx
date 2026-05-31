import { motion } from 'framer-motion';
import TheorySection from '../components/Theory/TheorySection';

const Theory = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen pt-24 pb-12 px-4"
    >
      <div className="container mx-auto max-w-4xl">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-3">
            <span className="gold-text">原理说明</span>
          </h1>
          <p className="text-white/50 max-w-2xl mx-auto">
            深入理解五度圈的构成原理、调号计算方法和关系大小调的规律
          </p>
        </motion.div>

        <TheorySection title="五度圈的构成原理" icon="book" defaultOpen>
          <div className="space-y-4 text-white/80">
            <p className="leading-relaxed">
              五度圈（Circle of Fifths）是西方音乐理论中最重要的可视化工具之一。它的构成基于纯五度音程关系——
              顺时针方向每次移动一个位置，音高上升一个纯五度（7个半音）；逆时针方向每次移动一个位置，音高下降一个纯五度。
            </p>
            
            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="text-warm-gold font-semibold mb-2">数学原理</h4>
              <p className="text-sm">
                一个纯五度的频率比为 3:2（约1.5）。经过12次纯五度循环后，频率比为 (3/2)^12 ≈ 129.746，
                而7个八度的频率比为 2^7 = 128。这个微小的差异（约23.5音分）被称为"毕达哥拉斯音差"。
                在十二平均律中，每个半音的频率比为 2^(1/12)，使得12次五度循环后精确地等于7个八度，
                这就是五度圈能够完美闭合的原因。
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 bg-gradient-to-br from-warm-gold/10 to-transparent rounded-xl border border-warm-gold/30">
                <h4 className="text-warm-gold font-semibold mb-2">顺时针方向（升号调）</h4>
                <ul className="space-y-1 text-sm">
                  <li>• C → G → D → A → E → B → F#</li>
                  <li>• 每步增加1个升号</li>
                  <li>• 共7个升号调</li>
                </ul>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-500/10 to-transparent rounded-xl border border-blue-500/30">
                <h4 className="text-blue-400 font-semibold mb-2">逆时针方向（降号调）</h4>
                <ul className="space-y-1 text-sm">
                  <li>• C → F → Bb → Eb → Ab → Db → Gb</li>
                  <li>• 每步增加1个降号</li>
                  <li>• 共7个降号调</li>
                </ul>
              </div>
            </div>
          </div>
        </TheorySection>

        <TheorySection title="调号的计算方法" icon="calculator">
          <div className="space-y-4 text-white/80">
            <p className="leading-relaxed">
              五度圈最实用的功能之一就是快速确定任意调的调号。通过记忆五度圈的排列规律，
              你可以在几秒钟内推算出任何大小调的升降记号。
            </p>

            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="text-warm-gold font-semibold mb-3">升号调记忆法</h4>
              <div className="space-y-2">
                <p className="text-sm">
                  <span className="text-white font-medium">口诀：</span>
                  Father Charles Goes Down And Ends Battle
                </p>
                <p className="text-sm">
                  <span className="text-white font-medium">对应升号：</span>
                  F# → C# → G# → D# → A# → E# → B#
                </p>
                <div className="mt-3 p-3 bg-warm-gold/10 rounded-lg border-l-2 border-warm-gold">
                  <p className="text-xs text-white/70">
                    <span className="text-warm-gold font-semibold">技巧：</span>
                    最后一个升号上方小二度就是该大调的主音。例如：G大调有1个升号F#，F#上方小二度是G。
                  </p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="text-blue-400 font-semibold mb-3">降号调记忆法</h4>
              <div className="space-y-2">
                <p className="text-sm">
                  <span className="text-white font-medium">口诀：</span>
                  Battle Ends And Down Goes Charles Father
                </p>
                <p className="text-sm">
                  <span className="text-white font-medium">对应降号：</span>
                  Bb → Eb → Ab → Db → Gb → Cb → Fb
                </p>
                <div className="mt-3 p-3 bg-blue-500/10 rounded-lg border-l-2 border-blue-500">
                  <p className="text-xs text-white/70">
                    <span className="text-blue-400 font-semibold">技巧：</span>
                    倒数第二个降号就是该大调的主音。例如：Ab大调有4个降号（Bb, Eb, Ab, Db），倒数第二个是Ab。
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { key: 'C', sharps: 0, flats: 0 },
                { key: 'G', sharps: 1, flats: 0 },
                { key: 'D', sharps: 2, flats: 0 },
                { key: 'A', sharps: 3, flats: 0 },
                { key: 'E', sharps: 4, flats: 0 },
                { key: 'B', sharps: 5, flats: 0 },
                { key: 'F#', sharps: 6, flats: 0 },
                { key: 'F', sharps: 0, flats: 1 },
                { key: 'Bb', sharps: 0, flats: 2 },
                { key: 'Eb', sharps: 0, flats: 3 },
                { key: 'Ab', sharps: 0, flats: 4 },
                { key: 'Db', sharps: 0, flats: 5 },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="p-3 bg-white/5 rounded-xl text-center"
                >
                  <p className="font-display text-lg font-bold text-white">{item.key}大调</p>
                  <p className="text-xs text-white/50">
                    {item.sharps > 0 ? `${item.sharps}个升号` : item.flats > 0 ? `${item.flats}个降号` : '无升降号'}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </TheorySection>

        <TheorySection title="关系大小调规律" icon="music">
          <div className="space-y-4 text-white/80">
            <p className="leading-relaxed">
              关系大小调（Relative Major and Minor）是五度圈上的重要概念。每一对关系大小调共享相同的调号，
              但主音不同，因此它们的音乐色彩和情感表达截然不同。
            </p>

            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="text-warm-gold font-semibold mb-3">如何确定关系小调</h4>
              <p className="mb-3">
                大调的关系小调是从大调主音向下数小三度（或向上数大六度）得到的音作为主音的自然小调。
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/30">
                  <p className="text-amber-400 font-semibold text-sm mb-1">示例1</p>
                  <p className="text-white">C大调 → a小调</p>
                  <p className="text-xs text-white/50">C向下小三度是A</p>
                </div>
                <div className="p-3 bg-amber-500/10 rounded-lg border border-amber-500/30">
                  <p className="text-amber-400 font-semibold text-sm mb-1">示例2</p>
                  <p className="text-white">G大调 → e小调</p>
                  <p className="text-xs text-white/50">G向下小三度是E</p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                  <p className="text-blue-400 font-semibold text-sm mb-1">示例3</p>
                  <p className="text-white">F大调 → d小调</p>
                  <p className="text-xs text-white/50">F向下小三度是D</p>
                </div>
                <div className="p-3 bg-blue-500/10 rounded-lg border border-blue-500/30">
                  <p className="text-blue-400 font-semibold text-sm mb-1">示例4</p>
                  <p className="text-white">D大调 → b小调</p>
                  <p className="text-xs text-white/50">D向下小三度是B</p>
                </div>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-xl border border-purple-500/30">
              <h4 className="text-purple-400 font-semibold mb-2">为什么关系大小调听起来不同？</h4>
              <p className="text-sm leading-relaxed">
                虽然关系大小调使用完全相同的音符集合，但它们的主音不同，导致音级功能完全不同。
                在大调中，主音到第三级音是大三度，带来明亮、开朗的感觉；
                而在小调中，主音到第三级音是小三度，带来忧郁、深沉的感觉。
                此外，导音（第七级音）到主音的半音倾向在大小调中也有不同的表现。
              </p>
            </div>

            <div className="p-4 bg-white/5 rounded-xl">
              <h4 className="text-warm-gold font-semibold mb-3">五度圈上的关系大小调</h4>
              <p className="text-sm mb-3">
                在五度圈的每个位置上，外圈是大调，内圈是对应的关系小调。
                它们相差三个位置（90度），正好对应小三度的音程关系。
              </p>
              <div className="text-center text-white/60 text-sm">
                💡 观察五度圈：每个大调内圈对应的小调就是它的关系小调
              </div>
            </div>
          </div>
        </TheorySection>

        <TheorySection title="五度圈的实际应用" icon="lightbulb">
          <div className="space-y-4 text-white/80">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 bg-white/5 rounded-xl">
                <h4 className="text-warm-gold font-semibold mb-2">🎹 即兴演奏</h4>
                <p className="text-sm">
                  五度圈帮助你快速识别和弦进行的规律，特别是ii-V-I进行。
                  许多爵士标准曲的和声进行完全沿着五度圈移动。
                </p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl">
                <h4 className="text-warm-gold font-semibold mb-2">🎼 作曲配器</h4>
                <p className="text-sm">
                  创作时可以利用五度圈规划转调方案，选择关系密切的调进行转调，
                  确保音乐的流畅性和逻辑性。
                </p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl">
                <h4 className="text-warm-gold font-semibold mb-2">🎵 分析作品</h4>
                <p className="text-sm">
                  分析古典音乐作品时，五度圈帮助你理解作曲家的和声逻辑，
                  识别转调、模进等作曲技法。
                </p>
              </div>
              <div className="p-4 bg-white/5 rounded-xl">
                <h4 className="text-warm-gold font-semibold mb-2">📚 学习记忆</h4>
                <p className="text-sm">
                  通过五度圈系统地记忆所有大小调的调号，
                  比死记硬背更加高效和持久。
                </p>
              </div>
            </div>

            <div className="p-4 bg-gradient-to-r from-warm-gold/10 to-transparent rounded-xl border-l-2 border-warm-gold">
              <h4 className="text-warm-gold font-semibold mb-2">经典和声进行：ii-V-I</h4>
              <p className="text-sm leading-relaxed">
                ii-V-I进行是西方音乐中最重要的和弦进行之一，它完美地体现了五度圈的原理。
                在C大调中，ii-V-I就是Dm → G7 → C。这三个和弦的根音D→G→C正好是五度下行，
                在五度圈上表现为逆时针移动两个位置。这种进行具有强烈的调性指向性，
                是爵士、流行和古典音乐中最常见的终止式。
              </p>
            </div>
          </div>
        </TheorySection>
      </div>
    </motion.div>
  );
};

export default Theory;
