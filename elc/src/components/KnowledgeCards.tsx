import { useState } from 'react';
import { X, Zap, Lightbulb, Atom, ArrowRightLeft, Waves, Battery, CircuitBoard, Gauge } from 'lucide-react';

interface KnowledgePoint {
  id: string;
  title: string;
  icon: React.ReactNode;
  summary: string;
  category: string;
  color: string;
  details: {
    definition: string;
    formula: string;
    explanation: string;
    applications: string[];
    funFact: string;
  };
}

const knowledgePoints: KnowledgePoint[] = [
  {
    id: 'faraday',
    title: '法拉第电磁感应定律',
    icon: <Waves className="w-8 h-8" />,
    summary: '变化的磁场产生电场，是发电机的基本原理',
    category: '电磁学',
    color: 'from-blue-500 to-purple-600',
    details: {
      definition: '法拉第电磁感应定律是指因磁通量变化产生感应电动势的现象。当穿过闭合回路的磁通量发生变化时，回路中会产生感应电流。',
      formula: 'ε = -N · dΦ/dt',
      explanation: 'ε表示感应电动势，N是线圈匝数，dΦ/dt是磁通量的变化率。负号表示感应电动势的方向总是阻碍磁通量的变化（楞次定律）。',
      applications: ['发电机', '变压器', '感应电动机', '磁卡阅读器', '无线充电'],
      funFact: '法拉第在1831年发现了电磁感应现象，据说他当时还不能预见到这一发现在未来会给人类带来电力革命！',
    },
  },
  {
    id: 'ohm',
    title: '欧姆定律',
    icon: <Gauge className="w-8 h-8" />,
    summary: '电流、电压和电阻之间的基本关系',
    category: '电路基础',
    color: 'from-green-500 to-teal-600',
    details: {
      definition: '欧姆定律是电学中最基本的定律之一，描述了在恒定温度下，通过导体的电流与导体两端的电压成正比，与导体的电阻成反比。',
      formula: 'I = U / R',
      explanation: 'I表示电流（单位：安培A），U表示电压（单位：伏特V），R表示电阻（单位：欧姆Ω）。这个公式可以变形为U=IR和R=U/I。',
      applications: ['电路设计', '电子设备', '电源适配器', '电阻计算', '电路故障诊断'],
      funFact: '欧姆定律是由德国物理学家欧姆在1827年提出的。有趣的是，这一定律在当时并未被科学界广泛接受，直到多年后才被认可。',
    },
  },
  {
    id: 'coulomb',
    title: '库仑定律',
    icon: <Atom className="w-8 h-8" />,
    summary: '描述两个点电荷之间相互作用力的定律',
    category: '静电学',
    color: 'from-orange-500 to-red-600',
    details: {
      definition: '库仑定律描述了两个静止点电荷之间的相互作用力。同种电荷相互排斥，异种电荷相互吸引，力的大小与电荷量的乘积成正比，与距离的平方成反比。',
      formula: 'F = k · q₁q₂ / r²',
      explanation: 'F是库仑力，k是库仑常数（≈9×10⁹ N·m²/C²），q₁和q₂是两个点电荷的电荷量，r是它们之间的距离。',
      applications: ['静电复印', '静电除尘', '喷墨打印机', '静电喷涂', '避雷针设计'],
      funFact: '库仑定律的公式形式与万有引力定律惊人地相似！这是物理学中的一个美丽巧合。',
    },
  },
  {
    id: 'ampere',
    title: '安培定则',
    icon: <ArrowRightLeft className="w-8 h-8" />,
    summary: '判断电流产生磁场方向的右手定则',
    category: '电磁学',
    color: 'from-pink-500 to-rose-600',
    details: {
      definition: '安培定则，也叫右手螺旋定则，是表示电流和电流激发磁场的磁感线方向间关系的定则。',
      formula: '右手握住导线/线圈，大拇指指向电流方向/N极，四指弯曲方向为磁场方向',
      explanation: '对于直线电流，大拇指指向电流方向，四指弯曲方向为磁感线环绕方向；对于螺线管，四指沿电流方向弯曲，大拇指指向螺线管的N极。',
      applications: ['电磁铁设计', '电动机原理', '变压器', '电感器', '电磁继电器'],
      funFact: '安培定则之所以用右手，是因为历史上我们定义电流方向为正电荷流动方向，而实际上在导线中移动的是带负电的电子！',
    },
  },
  {
    id: 'kirchhoff',
    title: '基尔霍夫定律',
    icon: <CircuitBoard className="w-8 h-8" />,
    summary: '电路分析的基本定律：电流定律和电压定律',
    category: '电路基础',
    color: 'from-cyan-500 to-blue-600',
    details: {
      definition: '基尔霍夫定律包括电流定律（KCL）和电压定律（KVL），是分析复杂电路的基础。KCL：任一节点的电流代数和为零；KVL：任一闭合回路的电压代数和为零。',
      formula: 'KCL: ΣI = 0\nKVL: ΣU = 0',
      explanation: '电流定律基于电荷守恒，流入节点的电流等于流出节点的电流。电压定律基于能量守恒，沿闭合回路绕行一周，电势升等于电势降。',
      applications: ['复杂电路分析', 'PCB设计', '电子电路仿真', '电路故障排查', '网络理论'],
      funFact: '基尔霍夫在21岁时就发表了这些定律！当时他还是柯尼斯堡大学的一名学生。',
    },
  },
  {
    id: 'electric-power',
    title: '电功率',
    icon: <Zap className="w-8 h-8" />,
    summary: '电能转换速率的度量',
    category: '电路基础',
    color: 'from-yellow-500 to-orange-600',
    details: {
      definition: '电功率是单位时间内电路中电能转换为其他形式能量（如热能、机械能、光能）的速率。',
      formula: 'P = U · I = I²R = U²/R',
      explanation: 'P表示功率（单位：瓦特W），U是电压，I是电流，R是电阻。1瓦等于1焦耳/秒，表示每秒转换1焦耳的能量。',
      applications: ['家用电器功率计算', '电费计算', '电源选型', '散热设计', 'LED驱动'],
      funFact: '一个100瓦的灯泡每秒消耗100焦耳的能量，但只有约5%转化为光能，其余95%都变成了热能！',
    },
  },
  {
    id: 'capacitance',
    title: '电容',
    icon: <Battery className="w-8 h-8" />,
    summary: '存储电荷的能力，是电路的基本元件',
    category: '电路基础',
    color: 'from-indigo-500 to-purple-600',
    details: {
      definition: '电容是描述电容器储存电荷能力的物理量。电容器由两个导体极板和中间的绝缘介质组成，能够储存电荷和电场能量。',
      formula: 'C = Q / U',
      explanation: 'C表示电容（单位：法拉F），Q是储存的电荷量，U是极板间的电压。电容的大小取决于极板面积、极板间距和介质的介电常数。',
      applications: ['滤波电路', '耦合电容', '定时电路', '电源去耦', '调谐电路'],
      funFact: '1法拉的电容非常大！一个典型的AA电池的电容大约只有0.00001法拉。我们通常使用微法(μF)、纳法(nF)、皮法(pF)等较小的单位。',
    },
  },
  {
    id: 'lenz',
    title: '楞次定律',
    icon: <Lightbulb className="w-8 h-8" />,
    summary: '感应电流方向的判断法则',
    category: '电磁学',
    color: 'from-emerald-500 to-green-600',
    details: {
      definition: '楞次定律指出，感应电流的方向总是使它产生的磁场阻碍引起感应电流的磁通量的变化。这是能量守恒定律在电磁感应中的体现。',
      formula: '感应电流 → 感应磁场 → 阻碍原磁通量变化',
      explanation: '当磁铁插入线圈时，感应电流产生的磁场与原磁场方向相反；当磁铁抽出时，感应电流产生的磁场与原磁场方向相同。简而言之：来拒去留。',
      applications: ['发电机原理', '电磁阻尼', '涡流制动', '金属探测器', '感应加热'],
      funFact: '楞次定律实际上就是"惯性"在电磁学中的体现——系统总是倾向于抵抗变化！',
    },
  },
];

export default function KnowledgeCards() {
  const [selectedPoint, setSelectedPoint] = useState<KnowledgePoint | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const categories = ['all', ...new Set(knowledgePoints.map((k) => k.category))];

  const filteredPoints =
    filter === 'all'
      ? knowledgePoints
      : knowledgePoints.filter((k) => k.category === filter);

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-4 text-center">
        ⚡ 电学知识点汇总
      </h2>

      <div className="flex flex-wrap justify-center gap-2 mb-6">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-1 rounded-full text-sm font-medium transition-colors ${
              filter === cat
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat === 'all' ? '全部' : cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredPoints.map((point) => (
          <div
            key={point.id}
            onClick={() => setSelectedPoint(point)}
            className={`bg-gradient-to-br ${point.color} p-5 rounded-xl text-white cursor-pointer transform hover:scale-105 transition-all duration-300 shadow-md hover:shadow-xl`}
          >
            <div className="flex items-center gap-3 mb-3">
              {point.icon}
              <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">
                {point.category}
              </span>
            </div>
            <h3 className="font-bold text-lg mb-2">{point.title}</h3>
            <p className="text-sm text-white/80">{point.summary}</p>
            <div className="mt-4 text-right">
              <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full hover:bg-white/30 transition-colors">
                查看详情 →
              </span>
            </div>
          </div>
        ))}
      </div>

      {selectedPoint && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setSelectedPoint(null)}>
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className={`bg-gradient-to-r ${selectedPoint.color} p-6 text-white rounded-t-2xl`}>
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-4">
                  {selectedPoint.icon}
                  <div>
                    <span className="text-xs font-medium bg-white/20 px-2 py-1 rounded-full">
                      {selectedPoint.category}
                    </span>
                    <h3 className="text-2xl font-bold mt-2">{selectedPoint.title}</h3>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPoint(null)}
                  className="p-2 hover:bg-white/20 rounded-full transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  定义
                </h4>
                <p className="text-gray-600 leading-relaxed">{selectedPoint.details.definition}</p>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl">
                <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  核心公式
                </h4>
                <div className="bg-white p-4 rounded-lg text-center">
                  <span className="text-2xl font-mono font-bold text-blue-600 whitespace-pre-line">
                    {selectedPoint.details.formula}
                  </span>
                </div>
                <p className="text-gray-600 mt-3 text-sm">{selectedPoint.details.explanation}</p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-800 mb-3 flex items-center gap-2">
                  <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                  实际应用
                </h4>
                <div className="flex flex-wrap gap-2">
                  {selectedPoint.details.applications.map((app, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                    >
                      {app}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-200">
                <h4 className="font-semibold text-yellow-800 mb-2 flex items-center gap-2">
                  <span className="text-xl">💡</span>
                  趣味知识
                </h4>
                <p className="text-yellow-700 text-sm leading-relaxed">
                  {selectedPoint.details.funFact}
                </p>
              </div>
            </div>

            <div className="px-6 pb-6">
              <button
                onClick={() => setSelectedPoint(null)}
                className="w-full py-3 bg-gray-800 hover:bg-gray-900 text-white rounded-xl font-semibold transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}