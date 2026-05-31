import React from 'react';
import { MapPin, Mountain, TreePine, Edit3 } from 'lucide-react';
import { ScenarioConfig } from '../engine/types';
import { PRESET_SCENARIOS } from '../engine/scenarios';
import { CELL_COLORS } from '../engine/constants';

interface ScenarioSelectorProps {
  currentScenario: ScenarioConfig;
  onScenarioChange: (scenario: ScenarioConfig) => void;
}

const scenarioIcons: Record<string, React.ReactNode> = {
  taklamakan: <Mountain size={20} />,
  maowusu: <TreePine size={20} />,
  kubuqi: <MapPin size={20} />,
  custom: <Edit3 size={20} />,
};

export const ScenarioSelector: React.FC<ScenarioSelectorProps> = ({
  currentScenario,
  onScenarioChange,
}) => {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-amber-200">
      <h3 className="text-amber-900 font-bold text-sm mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-amber-600"></span>
        选择场景
      </h3>
      <div className="space-y-2">
        {PRESET_SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            onClick={() => onScenarioChange(scenario)}
            className={`w-full text-left p-3 rounded-lg transition-all ${
              currentScenario.id === scenario.id
                ? 'bg-gradient-to-r from-amber-100 to-orange-100 ring-2 ring-amber-500 shadow-md'
                : 'bg-amber-50/50 hover:bg-amber-100/50 border border-amber-100'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${
                currentScenario.id === scenario.id
                  ? 'bg-amber-500 text-white'
                  : 'bg-amber-200 text-amber-700'
              }`}>
                {scenarioIcons[scenario.id]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`font-bold text-sm ${
                    currentScenario.id === scenario.id ? 'text-amber-900' : 'text-amber-800'
                  }`}>
                    {scenario.name}
                  </span>
                  {scenario.id !== 'custom' && (
                    <div className="flex gap-0.5">
                      <div className="w-3 h-3 rounded-full border border-amber-300" style={{ backgroundColor: CELL_COLORS.desert }} />
                      <div className="w-3 h-3 rounded-full border border-amber-300" style={{ backgroundColor: CELL_COLORS.grass }} />
                      <div className="w-3 h-3 rounded-full border border-amber-300" style={{ backgroundColor: CELL_COLORS.forest }} />
                    </div>
                  )}
                </div>
                <p className="text-xs text-amber-600 mt-1 line-clamp-2">
                  {scenario.description}
                </p>
                <div className="flex gap-3 mt-2 text-xs">
                  <span className="text-blue-600">
                    💧 {scenario.defaultParams.precipitation}mm
                  </span>
                  <span className="text-red-500">
                    🌡️ {scenario.defaultParams.temperature}°C
                  </span>
                  <span className="text-green-600">
                    🌲 {scenario.defaultStrategy.treePlanting}/10
                  </span>
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
