import { Play, Pause, RotateCcw, FastForward, Video, Eye, Maximize2 } from 'lucide-react';
import { useSceneStore } from '../../store/sceneStore';
import type { CameraMode } from '../../types/scene';

const CAMERA_MODES: { mode: CameraMode; label: string; icon: any }[] = [
  { mode: 'cinematic', label: '电影视角', icon: Video },
  { mode: 'follow', label: '跟随视角', icon: Eye },
  { mode: 'closeup', label: '特写视角', icon: Maximize2 },
  { mode: 'free', label: '自由视角', icon: Eye },
];

const SPEED_OPTIONS = [0.25, 0.5, 1, 1.5, 2, 4];

export function ControlPanel() {
  const isPlaying = useSceneStore((state) => state.isPlaying);
  const togglePlay = useSceneStore((state) => state.togglePlay);
  const timeScale = useSceneStore((state) => state.timeScale);
  const setTimeScale = useSceneStore((state) => state.setTimeScale);
  const cameraMode = useSceneStore((state) => state.cameraMode);
  const setCameraMode = useSceneStore((state) => state.setCameraMode);
  const resetScene = useSceneStore((state) => state.resetScene);
  const currentTime = useSceneStore((state) => state.currentTime);
  const duration = useSceneStore((state) => state.duration);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-6 py-4">
      <div className="max-w-5xl mx-auto">
        <div className="bg-black/50 backdrop-blur-md rounded-xl border border-amber-900/50 p-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <button
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-amber-600 hover:bg-amber-500 text-white flex items-center justify-center transition-all hover:scale-105 shadow-lg shadow-amber-900/50"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} className="ml-0.5" />}
              </button>
              
              <button
                onClick={resetScene}
                className="w-10 h-10 rounded-full bg-gray-800/80 hover:bg-gray-700 text-amber-200 flex items-center justify-center transition-all hover:scale-105"
                title="重置场景"
              >
                <RotateCcw size={18} />
              </button>
            </div>

            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <span className="text-amber-200/80 text-sm font-mono w-12">
                  {formatTime(currentTime)}
                </span>
                <div className="flex-1 h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-amber-600 to-amber-400 rounded-full transition-all duration-100"
                    style={{ width: `${(currentTime / duration) * 100}%` }}
                  />
                </div>
                <span className="text-amber-200/60 text-sm font-mono w-12 text-right">
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <FastForward size={16} className="text-amber-200/60" />
              <div className="flex items-center gap-1">
                {SPEED_OPTIONS.map((speed) => (
                  <button
                    key={speed}
                    onClick={() => setTimeScale(speed)}
                    className={`px-2 py-1 text-xs rounded font-medium transition-all ${
                      timeScale === speed
                        ? 'bg-amber-600 text-white'
                        : 'bg-gray-800/50 text-amber-200/60 hover:bg-gray-700/50 hover:text-amber-200'
                    }`}
                  >
                    {speed}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2 mt-4 pt-4 border-t border-amber-900/30">
            <span className="text-amber-200/60 text-sm mr-2">视角模式:</span>
            {CAMERA_MODES.map(({ mode, label, icon: Icon }) => (
              <button
                key={mode}
                onClick={() => setCameraMode(mode)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  cameraMode === mode
                    ? 'bg-amber-600/30 text-amber-200 border border-amber-500/50'
                    : 'bg-gray-800/30 text-amber-200/60 hover:bg-gray-700/30 border border-transparent'
                }`}
              >
                <Icon size={16} />
                <span className="text-sm">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
