import { AtmosphereVisualizer } from "@/components/AtmosphereLayer/AtmosphereVisualizer";
import { TemperatureChart } from "@/components/TemperatureChart/TemperatureChart";
import { LayerInfoCard } from "@/components/LayerInfoCard/LayerInfoCard";
import { DetailPanel } from "@/components/DetailPanel/DetailPanel";
import { ControlBar } from "@/components/ControlBar/ControlBar";
import { useAnimationControl } from "@/hooks/useAnimationControl";
import { Globe, BookOpen } from "lucide-react";

export default function Home() {
  useAnimationControl();

  return (
    <div className="min-h-screen p-6 pb-28">
      <header className="mb-8 animate-stagger-fade-in">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-temp-curve to-cyan-500 flex items-center justify-center shadow-lg shadow-temp-curve/30">
                <Globe className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="font-display text-3xl md:text-4xl font-bold bg-gradient-to-r from-white via-temp-curve to-cyan-400 bg-clip-text text-transparent">
                  大气垂直分层科普模拟器
                </h1>
                <p className="text-white/60 text-sm mt-1">
                  探索地球大气层的奥秘 · 温度变化 · 气象现象
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10">
              <BookOpen className="w-4 h-4 text-temp-curve" />
              <span className="text-sm text-white/70">交互式科普体验</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-4 animate-stagger-fade-in animate-delay-100">
            <AtmosphereVisualizer />
          </div>

          <div className="xl:col-span-4 animate-stagger-fade-in animate-delay-200">
            <TemperatureChart />
          </div>

          <div className="xl:col-span-4 animate-stagger-fade-in animate-delay-300">
            <div className="bg-space-800/50 backdrop-blur-md rounded-2xl p-6 border border-white/10 shadow-2xl h-full">
              <LayerInfoCard />
            </div>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4 animate-stagger-fade-in animate-delay-400">
          {[
            {
              title: "对流层",
              desc: "天气现象的舞台",
              color: "from-tropo-start to-tropo-end",
              icon: "🌤️",
            },
            {
              title: "平流层",
              desc: "平稳飞行的理想空间",
              color: "from-strato-start to-strato-end",
              icon: "✈️",
            },
            {
              title: "中间层",
              desc: "流星燃烧的区域",
              color: "from-meso-start to-meso-end",
              icon: "☄️",
            },
            {
              title: "热层",
              desc: "极光与卫星的家园",
              color: "from-thermo-start to-thermo-end",
              icon: "🌌",
            },
          ].map((item, index) => (
            <div
              key={index}
              className="group p-5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-3xl">{item.icon}</span>
                <div className={`font-display font-bold bg-gradient-to-r ${item.color} bg-clip-text text-transparent`}>
                  {item.title}
                </div>
              </div>
              <p className="text-sm text-white/60">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 p-6 bg-gradient-to-r from-space-800/80 via-space-700/50 to-space-800/80 rounded-2xl border border-white/10 animate-stagger-fade-in animate-delay-500">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-xl font-bold text-white mb-2">
                探索地球大气层的四层结构
              </h3>
              <p className="text-white/60 text-sm max-w-2xl">
                地球大气层从地面到太空分为四层：对流层、平流层、中间层和热层。每一层都有独特的温度变化特征和气象现象。
                点击任意层级可以查看详细的科普知识，了解大气层如何保护地球上的生命。
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs text-white/50">
              <div className="w-2 h-2 rounded-full bg-temp-curve animate-pulse" />
              动画自动播放中
            </div>
          </div>
        </div>
      </main>

      <ControlBar />
      <DetailPanel />
    </div>
  );
}
