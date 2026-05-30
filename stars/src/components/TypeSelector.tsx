import React from 'react';
import { SupernovaType } from '../types';
import { supernovaTypes } from '../data/supernovaTypes';
import { Sparkles } from 'lucide-react';

interface TypeSelectorProps {
  selectedType: SupernovaType;
  onTypeSelect: (type: SupernovaType) => void;
}

export const TypeSelector: React.FC<TypeSelectorProps> = ({
  selectedType,
  onTypeSelect,
}) => {
  return (
    <div className="absolute left-4 top-4 w-72 glass-panel rounded-2xl p-5 text-white z-10">
      <div className="flex items-center gap-2 mb-4">
        <Sparkles size={20} className="text-cyan-400" />
        <h2 className="font-orbitron text-lg font-bold text-cyan-400">
          超新星类型
        </h2>
      </div>

      <div className="space-y-2">
        {supernovaTypes.map((type) => (
          <button
            key={type.id}
            onClick={() => onTypeSelect(type)}
            className={`w-full text-left p-3 rounded-xl transition-all ${
              selectedType.id === type.id
                ? 'bg-cyan-500/20 border border-cyan-500/50'
                : 'bg-white/5 hover:bg-white/10 border border-transparent'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <div
                className="w-3 h-3 rounded-full"
                style={{
                  backgroundColor: type.color.core,
                  boxShadow: `0 0 10px ${type.color.core}`,
                }}
              />
              <span className="font-semibold text-sm">{type.chineseName}</span>
            </div>
            <p className="text-xs text-gray-400 line-clamp-2">
              {type.description}
            </p>
          </button>
        ))}
      </div>

      {selectedType && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <h3 className="text-sm font-semibold text-yellow-400 mb-3">
            {selectedType.chineseName} 详情
          </h3>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-gray-500">前身星</span>
              <span className="text-gray-300">{selectedType.progenitorStar}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">爆发机制</span>
              <span className="text-gray-300">{selectedType.mechanism}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">峰值光度</span>
              <span className="text-gray-300">{selectedType.peakLuminosity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">光谱特征</span>
              <span className="text-gray-300">{selectedType.spectrum}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">残留天体</span>
              <span className="text-gray-300">{selectedType.remnants}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
