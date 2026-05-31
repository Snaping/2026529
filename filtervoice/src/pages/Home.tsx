
import { Activity, AlertCircle } from 'lucide-react';
import WaveformVisualizer from '@/components/WaveformVisualizer';
import SpectrumVisualizer from '@/components/SpectrumVisualizer';
import ControlPanel from '@/components/ControlPanel';
import useAudioProcessor from '@/hooks/useAudioProcessor';

function Home() {
  const {
    audioState,
    audioData,
    startRecording,
    stopRecording,
    setFilterType,
    setCutoffFrequency,
    setQ,
  } = useAudioProcessor();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        <header className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent">
              频谱分析与滤波器
            </h1>
          </div>
          <p className="text-slate-400 max-w-xl mx-auto">
            实时麦克风音频采集与FFT频谱分析，支持低通、高通、带通数字滤波
          </p>
        </header>

        {audioState.error && (
          <div className="max-w-2xl mx-auto mb-8 p-4 bg-red-500/10 border border-red-500/30 rounded-xl flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0" />
            <span className="text-red-300 text-sm">{audioState.error}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          <div className="lg:col-span-2 space-y-6">
            <SpectrumVisualizer
              data={audioData.frequencyData}
              isActive={audioState.isRecording}
              sampleRate={audioState.sampleRate}
            />
            <WaveformVisualizer
              data={audioData.timeDomainData}
              isActive={audioState.isRecording}
            />

            <div className="bg-slate-800/30 backdrop-blur-sm rounded-2xl p-6 border border-slate-700/30">
              <h3 className="text-sm font-medium text-slate-300 mb-4">使用说明</h3>
              <ul className="text-sm text-slate-400 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">1.</span>
                  点击"开始采集"按钮并允许浏览器访问麦克风
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400">2.</span>
                  上方显示实时频谱分析，下方显示音频波形
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">3.</span>
                  选择滤波器类型并调节截止频率参数
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-400">4.</span>
                  观察滤波前后频谱和波形的变化
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-1">
            <ControlPanel
              isRecording={audioState.isRecording}
              filterType={audioState.filterType}
              cutoffFrequency={audioState.cutoffFrequency}
              Q={audioState.Q}
              sampleRate={audioState.sampleRate}
              onStart={startRecording}
              onStop={stopRecording}
              onFilterTypeChange={setFilterType}
              onCutoffChange={setCutoffFrequency}
              onQChange={setQ}
            />
          </div>
        </div>

        <footer className="text-center mt-12 text-slate-500 text-sm">
          <p>基于 Web Audio API 实现 · FFT 实时频谱分析</p>
        </footer>
      </div>
    </div>
  );
}

export default Home;
