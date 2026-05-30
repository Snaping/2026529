import { useQuantumStore, type ModuleType } from '@/store/quantumStore'
import EnergyTransition from '@/components/EnergyTransition'
import WaveFunction from '@/components/WaveFunction'
import QuantumTunneling from '@/components/QuantumTunneling'
import DoubleSlit from '@/components/DoubleSlit'
import { Play, Pause, Zap, Waves, Mountain, AlignHorizontalDistributeCenter } from 'lucide-react'

const MODULES: { key: ModuleType; label: string; icon: React.ReactNode; desc: string }[] = [
  { key: 'transition', label: '能级跃迁', icon: <Zap size={16} />, desc: '辐射与吸收跃迁' },
  { key: 'wavefunction', label: '波函数', icon: <Waves size={16} />, desc: '量子态演化' },
  { key: 'tunneling', label: '量子隧穿', icon: <Mountain size={16} />, desc: '势垒穿透' },
  { key: 'doubleslit', label: '双缝干涉', icon: <AlignHorizontalDistributeCenter size={16} />, desc: '波动性演示' },
]

function TransitionControls() {
  const { transitionFrom, transitionTo, transitionType, setTransition, setTransitionType } = useQuantumStore()
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-xs text-gray-400 mb-1 block">跃迁类型</label>
        <div className="flex gap-2">
          <button
            className={`btn-quantum text-xs ${transitionType === 'emission' ? 'active' : ''}`}
            onClick={() => setTransitionType('emission')}
          >
            辐射跃迁
          </button>
          <button
            className={`btn-quantum text-xs ${transitionType === 'absorption' ? 'active' : ''}`}
            onClick={() => setTransitionType('absorption')}
          >
            吸收跃迁
          </button>
        </div>
      </div>
      <div>
        <label className="text-xs text-gray-400 mb-1 block">起始能级 n = {transitionFrom}</label>
        <input
          type="range"
          min="1"
          max="6"
          value={transitionFrom}
          onChange={(e) => setTransition(Number(e.target.value), transitionTo)}
          className="slider-quantum"
        />
      </div>
      <div>
        <label className="text-xs text-gray-400 mb-1 block">终止能级 n = {transitionTo}</label>
        <input
          type="range"
          min="1"
          max="6"
          value={transitionTo}
          onChange={(e) => setTransition(transitionFrom, Number(e.target.value))}
          className="slider-quantum"
        />
      </div>
      <div className="text-xs text-gray-500 mt-1">
        {transitionType === 'emission' ? '电子从高能级跃迁到低能级，释放光子' : '电子吸收光子从低能级跃迁到高能级'}
      </div>
    </div>
  )
}

function WavefunctionControls() {
  const { wavefunctionN, setWavefunctionN, showSuperposition, toggleSuperposition } = useQuantumStore()
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-xs text-gray-400 mb-1 block">量子数 n = {wavefunctionN}</label>
        <input
          type="range"
          min="1"
          max="6"
          value={wavefunctionN}
          onChange={(e) => setWavefunctionN(Number(e.target.value))}
          className="slider-quantum"
        />
      </div>
      <div>
        <button
          className={`btn-quantum text-xs w-full ${showSuperposition ? 'active' : ''}`}
          onClick={toggleSuperposition}
        >
          {showSuperposition ? '关闭叠加态' : '开启叠加态'}
        </button>
      </div>
      <div className="text-xs text-gray-500 mt-1">
        {showSuperposition ? '观察叠加态 ψ = (|n⟩ + |n+1⟩)/√2 的量子拍频' : `当前: 无限深势阱第 ${wavefunctionN} 能级`}
      </div>
    </div>
  )
}

function TunnelingControls() {
  const { tunnelingBarrierWidth, tunnelingBarrierHeight, setTunnelingParams } = useQuantumStore()
  return (
    <div className="flex flex-col gap-4">
      <div>
        <label className="text-xs text-gray-400 mb-1 block">势垒宽度: {tunnelingBarrierWidth.toFixed(2)}</label>
        <input
          type="range"
          min="0.05"
          max="0.8"
          step="0.01"
          value={tunnelingBarrierWidth}
          onChange={(e) => setTunnelingParams(Number(e.target.value), tunnelingBarrierHeight)}
          className="slider-quantum"
        />
      </div>
      <div>
        <label className="text-xs text-gray-400 mb-1 block">势垒高度: {tunnelingBarrierHeight.toFixed(2)}</label>
        <input
          type="range"
          min="0.2"
          max="3.0"
          step="0.05"
          value={tunnelingBarrierHeight}
          onChange={(e) => setTunnelingParams(tunnelingBarrierWidth, Number(e.target.value))}
          className="slider-quantum"
        />
      </div>
      <div className="text-xs text-gray-500 mt-1">
        势垒越窄越低，隧穿概率越大
      </div>
    </div>
  )
}

function DoubleSlitControls() {
  const { triggerDoubleslitReset } = useQuantumStore()
  return (
    <div className="flex flex-col gap-4">
      <div className="text-xs text-gray-500">
        粒子逐个发射，观察干涉条纹逐渐形成
      </div>
      <button
        className="btn-quantum text-xs"
        onClick={() => triggerDoubleslitReset()}
      >
        重置探测屏
      </button>
      <div className="text-xs text-gray-500 mt-1">
        单个粒子通过双缝后展现出波动性
      </div>
    </div>
  )
}

export default function Home() {
  const { activeModule, setActiveModule, isAutoPlaying, toggleAutoPlay } = useQuantumStore()

  const renderModule = () => {
    switch (activeModule) {
      case 'transition': return <EnergyTransition />
      case 'wavefunction': return <WaveFunction />
      case 'tunneling': return <QuantumTunneling />
      case 'doubleslit': return <DoubleSlit />
    }
  }

  const renderControls = () => {
    switch (activeModule) {
      case 'transition': return <TransitionControls />
      case 'wavefunction': return <WavefunctionControls />
      case 'tunneling': return <TunnelingControls />
      case 'doubleslit': return <DoubleSlitControls />
    }
  }

  return (
    <div className="h-screen w-screen flex flex-col bg-quantum-bg overflow-hidden">
      <header className="glass-panel flex items-center justify-between px-6 py-3 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-quantum-blue animate-pulse-glow" />
          <h1 className="font-orbitron text-lg tracking-wider text-quantum-blue glow-text-blue">
            QUANTUM MECHANICS
          </h1>
          <span className="font-noto text-sm text-gray-400 ml-2">量子力学可视化</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="btn-quantum flex items-center gap-2 text-xs"
            onClick={toggleAutoPlay}
          >
            {isAutoPlaying ? <Pause size={14} /> : <Play size={14} />}
            {isAutoPlaying ? '暂停' : '播放'}
          </button>
        </div>
      </header>

      <div className="flex items-center gap-1 px-4 py-2 shrink-0">
        {MODULES.map((mod) => (
          <button
            key={mod.key}
            className={`btn-quantum flex items-center gap-2 text-xs ${
              activeModule === mod.key ? 'active' : ''
            }`}
            onClick={() => setActiveModule(mod.key)}
          >
            {mod.icon}
            <span className="font-noto">{mod.label}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-1 min-h-0 px-4 pb-4 gap-4">
        <div className="flex-1 glass-panel rounded-lg overflow-hidden">
          {renderModule()}
        </div>

        <div className="w-56 shrink-0 glass-panel rounded-lg p-4 flex flex-col gap-4 overflow-y-auto">
          <h3 className="font-orbitron text-xs text-quantum-blue tracking-wider uppercase">
            参数控制
          </h3>
          {renderControls()}

          <div className="mt-auto pt-4 border-t border-quantum-border">
            <div className="text-xs text-gray-500 space-y-1">
              <p>ℏ = h/2π = 1.055×10⁻³⁴ J·s</p>
              <p>E = hf = hc/λ</p>
              <p>ΔE = E_upper − E_lower</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
