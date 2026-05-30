import React, { useState } from 'react';
import { X, ChevronDown, ChevronUp, Info, Rocket, BookOpen, Atom } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';
import { LAGRANGE_KNOWLEDGE, getLagrangePointInfo } from '../utils/physics';
import { LagrangeLabel } from '../types/simulation';

type TabType = 'overview' | 'physics' | 'applications';

export const InfoPanel: React.FC = () => {
  const { selectedPoint, setSelectedPoint } = useSimulationStore();
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [isExpanded, setIsExpanded] = useState(true);

  const pointLabels: LagrangeLabel[] = ['L1', 'L2', 'L3', 'L4', 'L5'];

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: '概览', icon: <Info size={16} /> },
    { id: 'physics', label: '物理原理', icon: <Atom size={16} /> },
    { id: 'applications', label: '航天应用', icon: <Rocket size={16} /> },
  ];

  return (
    <div className="absolute right-4 top-4 bottom-24 w-80 z-10">
      <div className="h-full bg-black/70 backdrop-blur-md rounded-2xl border border-white/10 shadow-2xl flex flex-col overflow-hidden">
        <div
          className="px-5 py-4 border-b border-white/10 cursor-pointer hover:bg-white/5 transition-colors"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-600 flex items-center justify-center">
                <BookOpen size={20} className="text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold text-lg">拉格朗日点</h2>
                <p className="text-white/60 text-xs">知识解析</p>
              </div>
            </div>
            {isExpanded ? (
              <ChevronUp size={20} className="text-white/60" />
            ) : (
              <ChevronDown size={20} className="text-white/60" />
            )}
          </div>
        </div>

        {isExpanded && (
          <>
            <div className="px-3 py-2 border-b border-white/10">
              <div className="flex gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                      activeTab === tab.id
                        ? 'bg-white/20 text-white'
                        : 'text-white/60 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {tab.icon}
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'overview' && (
                <OverviewTab
                  selectedPoint={selectedPoint}
                  onSelectPoint={setSelectedPoint}
                  pointLabels={pointLabels}
                />
              )}
              {activeTab === 'physics' && <PhysicsTab />}
              {activeTab === 'applications' && <ApplicationsTab />}
            </div>
          </>
        )}

        {selectedPoint && (
          <div className="p-4 border-t border-white/10 bg-gradient-to-r from-yellow-500/10 to-transparent">
            <SelectedPointInfo
              point={selectedPoint}
              onClose={() => setSelectedPoint(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

interface OverviewTabProps {
  selectedPoint: LagrangeLabel | null;
  onSelectPoint: (point: LagrangeLabel | null) => void;
  pointLabels: LagrangeLabel[];
}

const OverviewTab: React.FC<OverviewTabProps> = ({
  selectedPoint,
  onSelectPoint,
  pointLabels,
}) => {
  return (
    <div className="space-y-4">
      <div className="p-3 bg-white/5 rounded-xl">
        <p className="text-white/80 text-sm leading-relaxed">
          {LAGRANGE_KNOWLEDGE.intro}
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="text-white/80 text-sm font-semibold px-1">拉格朗日点列表</h3>
        {pointLabels.map((label) => {
          const info = getLagrangePointInfo(label);
          const isStable = label === 'L4' || label === 'L5';
          return (
            <button
              key={label}
              onClick={() => onSelectPoint(selectedPoint === label ? null : label)}
              className={`w-full text-left p-3 rounded-xl transition-all duration-200 ${
                selectedPoint === label
                  ? 'bg-yellow-500/20 border border-yellow-500/50'
                  : 'bg-white/5 hover:bg-white/10 border border-transparent'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                    isStable
                      ? 'bg-green-500/30 text-green-400'
                      : 'bg-yellow-500/30 text-yellow-400'
                  }`}
                >
                  {label}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white font-medium text-sm truncate">
                    {info.name}
                  </div>
                  <div className="text-white/50 text-xs">
                    {isStable ? '✓ 稳定点' : '○ 不稳定点'} · {info.distance}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-3 bg-blue-500/10 rounded-xl border border-blue-500/20">
        <p className="text-blue-300 text-xs leading-relaxed">
          💡 <strong>提示：</strong>点击画布上的拉格朗日点可以快速选中并查看详细信息。
        </p>
      </div>
    </div>
  );
};

const PhysicsTab: React.FC = () => {
  return (
    <div className="space-y-4">
      <div className="p-3 bg-white/5 rounded-xl">
        <h3 className="text-white font-semibold mb-2">发现历史</h3>
        <p className="text-white/70 text-sm leading-relaxed">
          {LAGRANGE_KNOWLEDGE.history}
        </p>
      </div>

      <div className="p-3 bg-white/5 rounded-xl">
        <h3 className="text-white font-semibold mb-2">有效势能公式</h3>
        <div className="bg-black/50 rounded-lg p-3 font-mono text-center">
          <span className="text-cyan-400 text-lg">
            {LAGRANGE_KNOWLEDGE.physics.formula}
          </span>
        </div>
        <p className="text-white/70 text-sm mt-2 leading-relaxed">
          {LAGRANGE_KNOWLEDGE.physics.content}
        </p>
      </div>

      <div className="space-y-2">
        <h3 className="text-white font-semibold">稳定性分析</h3>
        <div className="p-3 bg-green-500/10 rounded-xl border border-green-500/30">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-green-400" />
            <span className="text-green-400 font-medium text-sm">稳定平衡点</span>
          </div>
          <p className="text-white/70 text-xs leading-relaxed">
            {LAGRANGE_KNOWLEDGE.stability.stable}
          </p>
        </div>
        <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/30">
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2 h-2 rounded-full bg-red-400" />
            <span className="text-red-400 font-medium text-sm">不稳定平衡点</span>
          </div>
          <p className="text-white/70 text-xs leading-relaxed">
            {LAGRANGE_KNOWLEDGE.stability.unstable}
          </p>
        </div>
      </div>

      <div className="p-3 bg-white/5 rounded-xl">
        <h3 className="text-white font-semibold mb-2">三体问题</h3>
        <p className="text-white/70 text-sm leading-relaxed">
          拉格朗日点是圆形受限三体问题（CRTBP）的精确解。在这个模型中，两个大质量天体
          （如地球和月球）围绕它们的质心做圆周运动，而小物体（如卫星）的质量可以忽略不计。
        </p>
      </div>
    </div>
  );
};

const ApplicationsTab: React.FC = () => {
  const applications = [
    {
      title: '太阳观测 - SOHO',
      description: 'SOHO卫星位于日地L1点，24小时不间断监测太阳活动，为地球提供空间天气预报。',
      icon: '☀️',
      color: 'from-orange-500 to-yellow-500',
    },
    {
      title: '深空观测 - 詹姆斯·韦伯',
      description: '韦伯望远镜位于日地L2点，远离地球和太阳的干扰，能够观测到宇宙最深处的天体。',
      icon: '🔭',
      color: 'from-purple-500 to-pink-500',
    },
    {
      title: '月球空间站',
      description: '未来的月球空间站可能建在地月L1或L2点，作为地月运输的中转站。',
      icon: '🛸',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      title: '特洛伊小行星',
      description: 'L4和L5点会捕获小行星，形成特洛伊小行星群。木星拥有超过100万颗特洛伊小行星。',
      icon: '☄️',
      color: 'from-emerald-500 to-teal-500',
    },
  ];

  return (
    <div className="space-y-3">
      <div className="p-3 bg-white/5 rounded-xl">
        <p className="text-white/70 text-sm leading-relaxed">
          拉格朗日点在航天工程中具有极其重要的应用价值，是航天器的"理想停车位"。
        </p>
      </div>

      {applications.map((app, index) => (
        <div
          key={index}
          className="p-3 bg-white/5 rounded-xl border border-white/10 hover:bg-white/10 transition-colors"
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-lg bg-gradient-to-br ${app.color} flex items-center justify-center text-xl flex-shrink-0`}
            >
              {app.icon}
            </div>
            <div>
              <h4 className="text-white font-medium text-sm mb-1">{app.title}</h4>
              <p className="text-white/60 text-xs leading-relaxed">{app.description}</p>
            </div>
          </div>
        </div>
      ))}

      <div className="p-3 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-xl border border-indigo-500/30">
        <h4 className="text-white font-medium text-sm mb-2">💡 有趣的事实</h4>
        <ul className="text-white/70 text-xs space-y-1">
          <li>• 1772年由拉格朗日首次从数学上证明</li>
          <li>• 1906年首次发现木星的特洛伊小行星</li>
          <li>• 1978年发射第一颗L1点卫星ISEE-3</li>
          <li>• L4/L5是未来太空殖民地的热门选址</li>
        </ul>
      </div>
    </div>
  );
};

interface SelectedPointInfoProps {
  point: LagrangeLabel;
  onClose: () => void;
}

const SelectedPointInfo: React.FC<SelectedPointInfoProps> = ({ point, onClose }) => {
  const info = getLagrangePointInfo(point);
  const isStable = point === 'L4' || point === 'L5';

  return (
    <div className="relative">
      <button
        onClick={onClose}
        className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
      >
        <X size={14} className="text-white/60" />
      </button>
      <div className="flex items-center gap-3 mb-2">
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
            isStable
              ? 'bg-gradient-to-br from-green-500 to-emerald-600'
              : 'bg-gradient-to-br from-yellow-500 to-orange-500'
          }`}
        >
          <span className="text-white">{point}</span>
        </div>
        <div>
          <div className="text-white font-bold">{info.name}</div>
          <div className="text-white/50 text-xs">{info.distance}</div>
        </div>
      </div>
      <p className="text-white/70 text-sm leading-relaxed">{info.summary}</p>
      <div className="mt-2 flex items-center gap-2">
        <span
          className={`text-xs px-2 py-0.5 rounded-full ${
            isStable
              ? 'bg-green-500/30 text-green-400'
              : 'bg-yellow-500/30 text-yellow-400'
          }`}
        >
          {isStable ? '✓ 稳定' : '○ 需要轨道维持'}
        </span>
      </div>
    </div>
  );
};
