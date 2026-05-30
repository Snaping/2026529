import { Map, Rows, GitBranch, Crosshair, Building } from 'lucide-react';
import { useSimulationStore } from '../store/useSimulationStore';
import { SCENES, type SceneType } from '../types';

const sceneIcons: Record<SceneType, React.ReactNode> = {
  singleLane: <Rows size={18} />,
  doubleLane: <GitBranch size={18} />,
  intersection: <Crosshair size={18} />,
  cityBlock: <Building size={18} />,
};

export function SceneSelector() {
  const { currentScene, setScene } = useSimulationStore();

  return (
    <div className="bg-gray-800/90 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-700">
      <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
        <Map size={20} className="text-indigo-400" />
        场景选择
      </h3>

      <div className="grid grid-cols-2 gap-2">
        {(Object.keys(SCENES) as SceneType[]).map((sceneKey) => {
          const scene = SCENES[sceneKey];
          const isActive = currentScene === sceneKey;

          return (
            <button
              key={sceneKey}
              onClick={() => setScene(sceneKey)}
              className={`p-3 rounded-lg text-left transition-all transform hover:scale-102 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-gray-700/50 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className={isActive ? 'text-white' : 'text-indigo-400'}>
                  {sceneIcons[sceneKey]}
                </span>
                <span className="font-medium text-sm">{scene.name}</span>
              </div>
              <p className="text-xs opacity-75 line-clamp-2">{scene.description}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
