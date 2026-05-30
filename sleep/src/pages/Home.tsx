import { useEffect } from 'react';
import { Moon, Waves, Eye, Clock, Brain } from 'lucide-react';
import StarBackground from '@/components/StarBackground';
import SleepTimeline from '@/components/SleepTimeline';
import BrainWaveCanvas from '@/components/BrainWaveCanvas';
import EyeAnimation from '@/components/EyeAnimation';
import DreamAnalysis from '@/components/DreamAnalysis';
import ControlPanel from '@/components/ControlPanel';
import { useSleepStore } from '@/store/useSleepStore';
import { useAnimationFrame } from '@/hooks/useAnimationFrame';

const Home = () => {
  const { isPlaying, updateTime } = useSleepStore();

  useAnimationFrame(
    (deltaTime) => {
      if (isPlaying) {
        updateTime(deltaTime * 5);
      }
    },
    true
  );

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        useSleepStore.getState().togglePlay();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden">
      <StarBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        <header className="text-center mb-10">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/30">
              <Moon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-cyan-400 bg-clip-text text-transparent">
              睡眠周期模拟器
            </h1>
          </div>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            探索NREM-REM睡眠循环中的脑波变化、眼动特征，深入了解梦境的奥秘
          </p>
        </header>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <Waves className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <div className="text-xs text-slate-400">脑波监测</div>
                <div className="text-white font-semibold">实时显示</div>
              </div>
            </div>
          </div>
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center">
                <Eye className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <div className="text-xs text-slate-400">眼动追踪</div>
                <div className="text-white font-semibold">动态模拟</div>
              </div>
            </div>
          </div>
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-pink-500/20 flex items-center justify-center">
                <Brain className="w-5 h-5 text-pink-400" />
              </div>
              <div>
                <div className="text-xs text-slate-400">梦境解析</div>
                <div className="text-white font-semibold">深度分析</div>
              </div>
            </div>
          </div>
          <div className="bg-slate-900/60 backdrop-blur-sm rounded-xl p-4 border border-slate-700/50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                <Clock className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <div className="text-xs text-slate-400">完整周期</div>
                <div className="text-white font-semibold">90分钟</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-8">
          <SleepTimeline />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <BrainWaveCanvas />
          <EyeAnimation />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <ControlPanel />
          </div>
          <div className="lg:col-span-1">
            <DreamAnalysis />
          </div>
        </div>

        <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/50">
          <h3 className="text-xl font-semibold text-white mb-4">关于睡眠周期</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-slate-300 text-sm leading-relaxed">
            <div>
              <h4 className="font-medium text-white mb-2">NREM 非快速眼动睡眠</h4>
              <p>
                NREM睡眠分为N1、N2、N3三个阶段。N1是入睡期，意识开始模糊；
                N2是浅睡期，心率和体温下降；N3是深睡期，身体进行修复和恢复。
                这个阶段脑波以慢波为主，梦境较少且难以回忆。
              </p>
            </div>
            <div>
              <h4 className="font-medium text-white mb-2">REM 快速眼动睡眠</h4>
              <p>
                REM睡眠是梦境最活跃的阶段，大脑活动与清醒时相似，但身体处于麻痹状态。
                眼球快速运动，呼吸和心率不规则。REM睡眠对记忆整合、情绪调节和创造性思维至关重要。
                一个完整的睡眠周期约90分钟，每晚重复4-5次。
              </p>
            </div>
          </div>
        </div>

        <footer className="text-center mt-10 text-slate-500 text-sm">
          <p>按空格键暂停/播放 | 点击时间轴跳转到对应阶段</p>
          <p className="mt-2">睡眠科学可视化工具 © 2024</p>
        </footer>
      </div>
    </div>
  );
};

export default Home;
