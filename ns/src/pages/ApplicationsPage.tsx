import { useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import ApplicationModal from '@/components/modals/ApplicationModal';
import { Cpu, Radio, Zap, Stethoscope, Train, Magnet } from 'lucide-react';

const applications = [
  {
    icon: Zap,
    title: '电动机',
    category: '工业应用',
    description: '利用通电线圈在磁场中受力转动的原理，将电能转化为机械能。广泛应用于家电、汽车、工业机械等领域。',
    principle: '安培力定律：F = IL × B',
    color: 'from-blue-500 to-cyan-500',
    stats: { value: '90%+', label: '能源转换效率' },
    details: '电动机由定子（固定磁铁）和转子（旋转线圈）组成。当电流通过线圈时，线圈在磁场中受到安培力作用而产生扭矩。通过换向器或电子控制装置不断改变电流方向，使线圈持续旋转。现代电动机分为直流电机、交流异步电机、永磁同步电机等多种类型，效率可达95%以上。'
  },
  {
    icon: Cpu,
    title: '发电机',
    category: '能源生产',
    description: '基于法拉第电磁感应定律，通过线圈在磁场中旋转产生感应电动势，将机械能转化为电能。',
    principle: '法拉第定律：ε = -dΦ/dt',
    color: 'from-orange-500 to-red-500',
    stats: { value: '100%', label: '电网电力来源' },
    details: '发电机与电动机原理相反，通过外力（水力、风力、蒸汽等）驱动线圈在磁场中旋转。当穿过线圈的磁通量发生变化时，就会产生感应电动势。大型发电厂使用同步发电机，转子带有励磁绕组产生旋转磁场，定子线圈感应出三相交流电。'
  },
  {
    icon: Stethoscope,
    title: 'MRI核磁共振',
    category: '医疗诊断',
    description: '利用强磁场使人体中的氢原子核共振，通过计算机处理生成人体内部结构图像。',
    principle: '拉莫尔进动：f = γB₀/(2π)',
    color: 'from-purple-500 to-pink-500',
    stats: { value: '1.5-3T', label: '典型磁场强度' },
    details: 'MRI设备产生1.5-3特斯拉的强磁场，使人体水分子中的氢原子核磁矩沿磁场方向排列。然后发射特定频率的射频脉冲，使氢核发生共振并吸收能量。脉冲停止后，氢核释放能量并恢复到平衡状态，这个过程产生的信号被接收并转化为断层图像。'
  },
  {
    icon: Train,
    title: '磁悬浮列车',
    category: '交通运输',
    description: '利用磁极间的吸引力和排斥力使列车悬浮在轨道上方，消除摩擦阻力，实现高速运行。',
    principle: '磁悬浮原理：F ∝ B²A/(2μ₀)',
    color: 'from-green-500 to-emerald-500',
    stats: { value: '603km/h', label: '最高速度纪录' },
    details: '磁悬浮列车主要有两种技术路线：EMS（电磁悬浮）利用吸引力，EDS（电动悬浮）利用排斥力。列车与轨道之间保持约10毫米的悬浮间隙，完全消除轮轨摩擦。同时利用线性电机原理，通过轨道上的移动磁场推动列车前进，最高速度可达600km/h以上。'
  },
  {
    icon: Radio,
    title: '扬声器',
    category: '音频设备',
    description: '通过变化的电流使音圈在永久磁铁的磁场中受力振动，带动纸盆发出声音。',
    principle: '洛伦兹力：F = q(E + v×B)',
    color: 'from-yellow-500 to-orange-500',
    stats: { value: '20Hz-20kHz', label: '典型频率范围' },
    details: '扬声器由永久磁铁、音圈和振膜（纸盆）组成。音频电流通过音圈时，音圈在磁场中受到随时间变化的洛伦兹力，产生与电流频率相同的振动。音圈的振动通过振膜放大并推动周围空气，形成声波。人耳可听频率范围约为20Hz至20kHz。'
  },
  {
    icon: Magnet,
    title: '磁存储技术',
    category: '信息技术',
    description: '利用不同方向的磁畴来存储二进制数据，广泛应用于硬盘、磁带等存储设备。',
    principle: '磁滞回线：B-H 曲线',
    color: 'from-indigo-500 to-purple-500',
    stats: { value: '10TB+', label: '单盘存储容量' },
    details: '硬盘驱动器中，磁盘表面涂覆有磁性材料，被划分成数十亿个微小的磁畴。写入时，磁头产生的磁场使磁畴沿特定方向磁化（代表0或1）。读取时，磁头检测磁畴磁场方向的变化。现代硬盘使用垂直磁记录技术，单盘容量已超过10TB，转速可达7200转/分钟或更高。'
  }
];

const physicsConcepts = [
  {
    title: '安培定则',
    description: '也叫右手螺旋定则，用于判断电流产生的磁场方向。右手握住导线，拇指指向电流方向，四指环绕方向即为磁场方向。',
    formula: '∮B·dl = μ₀I'
  },
  {
    title: '法拉第电磁感应定律',
    description: '当穿过闭合回路的磁通量发生变化时，回路中会产生感应电动势。感应电动势的大小与磁通量变化率成正比。',
    formula: 'ε = -N(dΦ/dt)'
  },
  {
    title: '洛伦兹力',
    description: '运动电荷在磁场中受到的力。正电荷受力方向由左手定则判断：掌心向N极，四指指向正电荷运动方向，拇指即为受力方向。',
    formula: 'F = q(v × B)'
  },
  {
    title: '磁通量',
    description: '穿过某一面积的磁感线总数。匀强磁场中，磁通量等于磁感应强度、面积和两者夹角余弦的乘积。',
    formula: 'Φ = B·A·cosθ'
  }
];

export default function ApplicationsPage() {
  const [selectedApp, setSelectedApp] = useState<typeof applications[0] | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleLearnMore = (app: typeof applications[0]) => {
    setSelectedApp(app);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedApp(null), 300);
  };

  return (
    <div className="min-h-screen w-screen overflow-x-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900 via-slate-950 to-black" />
      
      <div className="relative pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 
              className="text-4xl font-bold text-white mb-4"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              磁场的现实应用
            </h1>
            <p className="text-slate-400 max-w-2xl mx-auto">
              从最古老的指南针到最先进的量子计算机，磁场技术深刻改变了人类的生活方式和科技发展轨迹。
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
            {applications.map((app, index) => {
              const Icon = app.icon;
              return (
                <GlassCard key={index} className="p-6 group overflow-hidden relative">
                  <div className={`absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-br ${app.color} opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-500`} />
                  
                  <div className="relative">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-xl bg-gradient-to-br ${app.color} text-white shadow-lg`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <span className="text-xs text-slate-500 bg-slate-800/50 px-2 py-1 rounded-full">
                        {app.category}
                      </span>
                    </div>
                    
                    <h3 className="text-lg font-bold text-white mb-2 group-hover:text-cyan-300 transition-colors">
                      {app.title}
                    </h3>
                    
                    <p className="text-sm text-slate-400 mb-4 leading-relaxed">
                      {app.description}
                    </p>
                    
                    <div className="bg-slate-800/50 rounded-lg p-3 mb-4">
                      <div className="text-xs text-cyan-400 mb-1">物理原理</div>
                      <div className="text-sm font-mono text-slate-300">{app.principle}</div>
                    </div>
                    
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-2xl font-bold text-white">{app.stats.value}</div>
                        <div className="text-xs text-slate-500">{app.stats.label}</div>
                      </div>
                      <GlowButton 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleLearnMore(app)}
                      >
                        了解更多
                      </GlowButton>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>

          <div className="mb-16">
            <h2 
              className="text-2xl font-bold text-white mb-8 flex items-center gap-3"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              <span className="w-1 h-8 bg-gradient-to-b from-cyan-400 to-blue-500 rounded-full"></span>
              核心物理概念
            </h2>
            
            <div className="grid md:grid-cols-2 gap-6">
              {physicsConcepts.map((concept, index) => (
                <GlassCard key={index} className="p-6">
                  <h3 className="text-lg font-bold text-cyan-300 mb-3">{concept.title}</h3>
                  <p className="text-sm text-slate-400 mb-4 leading-relaxed">{concept.description}</p>
                  <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-lg p-4 border border-cyan-500/20">
                    <div className="text-xs text-slate-500 mb-1">数学表达式</div>
                    <div className="text-lg font-mono text-cyan-300">{concept.formula}</div>
                  </div>
                </GlassCard>
              ))}
            </div>
          </div>

          <div className="GlassCard p-8 text-center">
            <h3 
              className="text-xl font-bold text-white mb-4"
              style={{ fontFamily: 'Orbitron, sans-serif' }}
            >
              动手探索磁场的奥秘
            </h3>
            <p className="text-slate-400 mb-6 max-w-xl mx-auto">
              回到演示控制台，通过调节参数直观感受磁场的变化规律。切换不同磁铁类型，观察磁场线分布的差异。
            </p>
            <div className="flex justify-center gap-4">
              <GlowButton size="lg" onClick={() => window.location.href = '/'}>
                开始演示
              </GlowButton>
              <GlowButton variant="secondary" size="lg" onClick={() => window.location.href = '/explore'}>
                磁场探索
              </GlowButton>
            </div>
          </div>
        </div>
      </div>

      <ApplicationModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        application={selectedApp}
      />
    </div>
  );
}
