import { useState } from 'react';
import { FlaskConical, BookOpen, Sparkles } from 'lucide-react';
import EnzymeAnimation, { EnzymeModelType } from '@/components/EnzymeAnimation';
import CatalysisAnalysis from '@/components/CatalysisAnalysis';
import ModelSelector from '@/components/ModelSelector';

export default function Home() {
  const [selectedModel, setSelectedModel] = useState<EnzymeModelType>('lock-key');
  const [currentStep, setCurrentStep] = useState(0);
  const [activeTab, setActiveTab] = useState<'animation' | 'analysis'>('animation');

  const handleModelChange = (model: EnzymeModelType) => {
    setSelectedModel(model);
    setCurrentStep(0);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-cyan-500 to-blue-600 p-2 rounded-xl shadow-lg">
                <FlaskConical className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  酶催化反应演示系统
                  <Sparkles className="w-5 h-5 text-yellow-400" />
                </h1>
                <p className="text-slate-400 text-sm">Enzyme Catalysis Reaction Visualization</p>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-slate-900/50 px-4 py-2 rounded-xl border border-slate-700">
              <BookOpen className="w-5 h-5 text-cyan-400" />
              <span className="text-slate-300 text-sm">化学课程 · 生物化学</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">
            探索酶的奥秘
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            通过交互式动画，直观展示酶催化反应的微观机制。从经典的锁钥模型到复杂的别构调节，
            深入理解酶如何作为生物催化剂加速化学反应。
          </p>
        </div>

        <div className="mb-6">
          <ModelSelector
            selectedModel={selectedModel}
            onModelChange={handleModelChange}
          />
        </div>

        <div className="mb-6">
          <div className="inline-flex bg-slate-800/80 rounded-xl p-1 border border-slate-700">
            <button
              onClick={() => setActiveTab('animation')}
              className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
                activeTab === 'animation'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <FlaskConical className="w-5 h-5" />
              动画演示
            </button>
            <button
              onClick={() => setActiveTab('analysis')}
              className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center gap-2 ${
                activeTab === 'analysis'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white hover:bg-slate-700/50'
              }`}
            >
              <BookOpen className="w-5 h-5" />
              过程分析
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {activeTab === 'animation' ? (
              <EnzymeAnimation
                modelType={selectedModel}
                onStepChange={setCurrentStep}
              />
            ) : (
              <CatalysisAnalysis
                modelType={selectedModel}
                currentStep={currentStep}
              />
            )}
          </div>

          <div className="space-y-6">
            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-6 shadow-2xl">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                核心知识点
              </h3>

              <div className="space-y-4">
                <div className="bg-slate-900/50 rounded-xl p-4 border border-cyan-500/20">
                  <h4 className="text-cyan-400 font-semibold text-sm mb-2">酶的定义</h4>
                  <p className="text-slate-300 text-sm">
                    酶是由活细胞产生的具有催化作用的蛋白质，能显著降低化学反应的活化能，
                    具有高效性、专一性和作用条件温和等特点。
                  </p>
                </div>

                <div className="bg-slate-900/50 rounded-xl p-4 border border-purple-500/20">
                  <h4 className="text-purple-400 font-semibold text-sm mb-2">活性中心</h4>
                  <p className="text-slate-300 text-sm">
                    酶分子中与底物结合并催化反应的特定区域，由结合基团和催化基团组成，
                    具有特定的空间构象，决定酶的专一性。
                  </p>
                </div>

                <div className="bg-slate-900/50 rounded-xl p-4 border border-orange-500/20">
                  <h4 className="text-orange-400 font-semibold text-sm mb-2">活化能</h4>
                  <p className="text-slate-300 text-sm">
                    分子从常态转变为容易发生化学反应的活跃状态所需要的能量。
                    酶通过降低活化能加速反应，但不改变反应的平衡点。
                  </p>
                </div>

                <div className="bg-slate-900/50 rounded-xl p-4 border border-green-500/20">
                  <h4 className="text-green-400 font-semibold text-sm mb-2">酶的分类</h4>
                  <div className="text-slate-300 text-sm space-y-1">
                    <p>• 氧化还原酶类：催化氧化还原反应</p>
                    <p>• 转移酶类：催化基团转移反应</p>
                    <p>• 水解酶类：催化水解反应</p>
                    <p>• 裂合酶类：催化非水解性键断裂</p>
                    <p>• 异构酶类：催化同分异构反应</p>
                    <p>• 合成酶类：催化合成反应</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-cyan-900/30 to-blue-900/30 rounded-2xl p-6 shadow-2xl border border-cyan-500/20">
              <h3 className="text-lg font-bold text-white mb-3">📚 学习目标</h3>
              <ul className="space-y-2 text-sm text-slate-300">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">✓</span>
                  理解酶的催化作用机制和特点
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">✓</span>
                  掌握锁钥模型与诱导契合模型的区别
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">✓</span>
                  区分竞争性抑制与非竞争性抑制
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">✓</span>
                  了解别构调节和反馈抑制的生理意义
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400 mt-0.5">✓</span>
                  认识酶在医药、工业等领域的应用
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-12 bg-gradient-to-r from-slate-800 via-slate-700/50 to-slate-800 rounded-2xl p-8 border border-slate-700">
          <h3 className="text-2xl font-bold text-white mb-6 text-center">
            🔬 酶催化反应的实际应用
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-slate-800/50 rounded-xl p-5 border border-red-500/20 hover:border-red-500/50 transition-all">
              <div className="text-3xl mb-3">💊</div>
              <h4 className="text-lg font-semibold text-white mb-2">医药领域</h4>
              <p className="text-slate-400 text-sm">
                酶抑制剂作为药物治疗疾病，如他汀类药物通过抑制HMG-CoA还原酶降低胆固醇，
                蛋白酶抑制剂用于治疗艾滋病等。
              </p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-5 border border-green-500/20 hover:border-green-500/50 transition-all">
              <div className="text-3xl mb-3">🍺</div>
              <h4 className="text-lg font-semibold text-white mb-2">食品工业</h4>
              <p className="text-slate-400 text-sm">
                淀粉酶用于淀粉糖化，蛋白酶用于奶酪生产和啤酒澄清，
                果胶酶用于果汁澄清，乳糖酶生产低乳糖牛奶。
              </p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-5 border border-blue-500/20 hover:border-blue-500/50 transition-all">
              <div className="text-3xl mb-3">🧬</div>
              <h4 className="text-lg font-semibold text-white mb-2">生物技术</h4>
              <p className="text-slate-400 text-sm">
                限制性内切酶和DNA连接酶是基因工程的核心工具，
                Taq聚合酶使PCR技术成为可能，广泛应用于分子生物学研究。
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-slate-900 border-t border-slate-800 mt-16">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="text-center text-slate-400 text-sm">
            <p>酶催化反应演示系统 · 生物化学可视化教学工具</p>
            <p className="mt-1">Enzyme Catalysis Reaction Visualization System © 2024</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
