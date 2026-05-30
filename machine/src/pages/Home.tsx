import { Link } from 'react-router-dom';
import { RotateCcw, Box, BarChart3, ArrowRight, Zap, Sliders, Play } from 'lucide-react';

const modules = [
  {
    to: '/crank-slider',
    title: '曲轴连杆机构',
    icon: RotateCcw,
    color: 'from-rose-500/20 to-orange-500/20',
    border: 'hover:border-mech-orange/50',
    glow: 'hover:shadow-[0_0_30px_rgba(233,69,96,0.15)]',
    desc: '曲柄滑块运动动画，实时调节参数，位移/速度/加速度曲线同步显示',
  },
  {
    to: '/cam-designer',
    title: '凸轮机构设计器',
    icon: Box,
    color: 'from-blue-500/20 to-cyan-500/20',
    border: 'hover:border-blue-400/50',
    glow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.15)]',
    desc: '交互绘制凸轮轮廓，支持尖底/滚子/平底从动件，位移曲线实时计算',
  },
  {
    to: '/motion-laws',
    title: '运动规律分析',
    icon: BarChart3,
    color: 'from-emerald-500/20 to-teal-500/20',
    border: 'hover:border-emerald-400/50',
    glow: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.15)]',
    desc: '等速/等加速等减速/简谐/摆线/多项式五种运动规律对比分析',
  },
];

const features = [
  { icon: Zap, title: '实时计算', desc: '运动学参数实时求解，动画与曲线同步更新' },
  { icon: Sliders, title: '参数可调', desc: '滑块式参数控制，即时查看不同参数下的运动变化' },
  { icon: Play, title: '动画演示', desc: '基于Canvas的高帧率动画，直观展示机械运动过程' },
];

function GearSVG({ className, style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={className} style={style} viewBox="0 0 100 100" fill="none">
      <path
        d="M50 10 L54 20 L58 10 L60 22 L66 14 L64 26 L72 20 L68 30 L76 28 L70 36 L78 36 L72 42 L80 44 L74 48 L82 52 L74 54 L80 60 L72 58 L76 64 L68 62 L72 70 L64 66 L66 74 L58 70 L60 78 L54 72 L52 80 L50 70 L48 80 L46 72 L40 78 L42 70 L34 74 L36 66 L28 70 L32 62 L24 64 L28 58 L20 60 L26 54 L18 52 L26 48 L20 44 L28 42 L22 36 L30 36 L24 28 L32 30 L28 20 L36 26 L34 14 L42 22 L40 10 L46 20 L50 10Z"
        fill="currentColor"
        opacity="0.08"
      />
      <circle cx="50" cy="50" r="18" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.12" />
    </svg>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen pt-16">
      <section className="relative overflow-hidden py-24 px-6">
        <GearSVG className="absolute -top-20 -right-20 w-96 h-96 text-mech-orange animate-[spin_30s_linear_infinite]" />
        <GearSVG className="absolute -bottom-10 -left-20 w-64 h-64 text-blue-400 animate-[spin_45s_linear_infinite_reverse]" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-mech-orange/10 text-mech-orange text-sm font-medium mb-8">
            <Zap className="w-4 h-4" />
            交互式机械运动学演示
          </div>
          <h1 className="font-orbitron text-5xl md:text-6xl font-bold tracking-tight mb-6">
            <span className="text-white">机械运动</span>
            <br />
            <span className="text-mech-orange">动画演示平台</span>
          </h1>
          <p className="text-mech-silver/80 text-lg max-w-2xl mx-auto mb-10 leading-relaxed">
            通过实时动画与交互参数调节，直观理解曲轴连杆、凸轮机构等常见机械结构的运动规律，
            从运动学方程到可视化动画的完整闭环
          </p>
          <Link
            to="/crank-slider"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-mech-orange hover:bg-mech-orange/90 text-white font-medium rounded-xl transition-all duration-200 hover:shadow-[0_0_24px_rgba(233,69,96,0.3)]"
          >
            开始探索
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {modules.map(({ to, title, icon: Icon, color, border, glow, desc }) => (
            <Link
              key={to}
              to={to}
              className={`group relative p-8 rounded-2xl bg-gradient-to-br ${color} border border-white/5 ${border} ${glow} transition-all duration-300 hover:-translate-y-1`}
            >
              <div className="w-14 h-14 rounded-xl bg-white/5 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-7 h-7 text-white/80" />
              </div>
              <h3 className="font-orbitron text-xl font-semibold text-white mb-3">{title}</h3>
              <p className="text-mech-silver/70 text-sm leading-relaxed mb-5">{desc}</p>
              <div className="flex items-center gap-1 text-mech-orange text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                进入模块 <ArrowRight className="w-4 h-4" />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 pb-24">
        <h2 className="font-orbitron text-2xl font-bold text-white text-center mb-12">平台特色</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map(({ icon: FIcon, title, desc }) => (
            <div key={title} className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-mech-blue/50 flex items-center justify-center mx-auto mb-4">
                <FIcon className="w-8 h-8 text-mech-orange" />
              </div>
              <h4 className="font-orbitron text-lg font-semibold text-white mb-2">{title}</h4>
              <p className="text-mech-silver/70 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-white/5 py-8 text-center text-mech-silver/40 text-sm">
        机械运动动画演示平台 · 交互式运动学教学工具
      </footer>
    </div>
  );
}
