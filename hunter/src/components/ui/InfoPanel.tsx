import { X, Heart, Zap, Activity, BookOpen } from 'lucide-react';
import { useSceneStore } from '../../store/sceneStore';
import { CREATURE_INFO, CREATURE_NAMES } from '../../types/scene';
import type { CreatureSpecies } from '../../types/scene';

export function InfoPanel() {
  const selectedCreature = useSceneStore((state) => state.selectedCreature);
  const selectCreature = useSceneStore((state) => state.selectCreature);
  const creatures = useSceneStore((state) => state.creatures);
  const huntPhase = useSceneStore((state) => state.huntPhase);

  const creature = creatures.find((c) => c.id === selectedCreature);

  const getHealthColor = (health: number) => {
    if (health > 60) return 'text-green-400';
    if (health > 30) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getHealthBarColor = (health: number) => {
    if (health > 60) return 'bg-green-500';
    if (health > 30) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getBehaviorText = (behavior: string): string => {
    const translations: { [key: string]: string } = {
      idle: '休息',
      walk: '行走',
      run: '奔跑',
      stalk: '潜行',
      pounce: '扑击',
      flee: '逃跑',
      graze: '觅食',
      bite: '撕咬',
      death: '死亡',
    };
    return translations[behavior] || behavior;
  };

  if (!creature) return null;

  const info = CREATURE_INFO[creature.species as CreatureSpecies];

  return (
    <div className="fixed top-24 right-6 z-50 w-80">
      <div className="bg-black/60 backdrop-blur-md rounded-xl border border-amber-900/50 overflow-hidden">
        <div className="relative bg-gradient-to-r from-amber-900/50 to-amber-800/30 p-4">
          <button
            onClick={() => selectCreature(null)}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center text-amber-200/60 hover:text-amber-200 transition-all"
          >
            <X size={18} />
          </button>
          
          <h2 
            className="text-2xl font-bold text-amber-200 tracking-wide"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            {info.name}
          </h2>
          <p className="text-amber-200/60 text-sm italic mt-1">{info.scientificName}</p>
        </div>

        <div className="p-4 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-black/30 rounded-lg p-3">
              <div className="text-xs text-amber-200/60 mb-1">生存时期</div>
              <div className="text-amber-100 text-sm">{info.period}</div>
            </div>
            <div className="bg-black/30 rounded-lg p-3">
              <div className="text-xs text-amber-200/60 mb-1">食性</div>
              <div className="text-amber-100 text-sm">{info.diet}</div>
            </div>
            <div className="bg-black/30 rounded-lg p-3">
              <div className="text-xs text-amber-200/60 mb-1">体型</div>
              <div className="text-amber-100 text-sm">{info.size}</div>
            </div>
            <div className="bg-black/30 rounded-lg p-3">
              <div className="text-xs text-amber-200/60 mb-1">体重</div>
              <div className="text-amber-100 text-sm">{info.weight}</div>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2 text-sm">
                  <Heart size={14} className="text-red-400" />
                  <span className="text-amber-200/80">生命值</span>
                </div>
                <span className={`font-bold ${getHealthColor(creature.health)}`}>
                  {Math.round(creature.health)}%
                </span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${getHealthBarColor(creature.health)} transition-all duration-300`}
                  style={{ width: `${creature.health}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2 text-sm">
                  <Zap size={14} className="text-yellow-400" />
                  <span className="text-amber-200/80">体力</span>
                </div>
                <span className="font-bold text-yellow-400">
                  {Math.round(creature.stamina)}%
                </span>
              </div>
              <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-yellow-500 transition-all duration-300"
                  style={{ width: `${creature.stamina}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Activity size={14} className="text-blue-400" />
              <span className="text-amber-200/80 text-sm">当前行为:</span>
              <span className="text-blue-300 font-medium">
                {getBehaviorText(creature.behavior)}
              </span>
            </div>
          </div>

          <div className="border-t border-amber-900/30 pt-4">
            <div className="flex items-center gap-2 mb-2">
              <BookOpen size={16} className="text-amber-400" />
              <span className="text-amber-200 font-medium">物种介绍</span>
            </div>
            <p 
              className="text-amber-100/80 text-sm leading-relaxed"
              style={{ fontFamily: "'Lora', serif" }}
            >
              {info.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
