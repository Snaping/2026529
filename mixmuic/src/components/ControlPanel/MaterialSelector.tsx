import { WallMaterial } from '@/types/audio';
import { MATERIAL_PRESETS, MATERIAL_LIST } from '@/utils/materialPresets';

interface MaterialSelectorProps {
  value: WallMaterial;
  onChange: (value: WallMaterial) => void;
}

export const MaterialSelector = ({ value, onChange }: MaterialSelectorProps) => {
  return (
    <div className="space-y-3">
      <label className="text-sm text-gray-300 font-medium">墙壁材质</label>
      
      <div className="grid grid-cols-2 gap-2">
        {MATERIAL_LIST.map((material) => {
          const preset = MATERIAL_PRESETS[material];
          const isActive = value === material;
          
          return (
            <button
              key={material}
              onClick={() => onChange(material)}
              className={`group relative p-3 rounded-xl border transition-all duration-300 text-left ${
                isActive
                  ? 'border-neon-cyan/50 bg-neon-cyan/10'
                  : 'border-white/10 bg-white/5 hover:border-white/30 hover:bg-white/10'
              }`}
              style={{
                boxShadow: isActive ? `0 0 20px ${preset.color}40` : 'none',
              }}
            >
              <div className="flex items-center gap-2 mb-1">
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor: preset.color,
                    boxShadow: isActive ? `0 0 8px ${preset.color}` : 'none',
                  }}
                />
                <span className={`text-sm font-semibold ${isActive ? 'text-white' : 'text-gray-300'}`}>
                  {preset.nameZh}
                </span>
              </div>
              
              <div className="text-[10px] text-gray-500 font-mono">
                反射: {(preset.reflection * 100).toFixed(0)}%
              </div>
              
              {isActive && (
                <div
                  className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full"
                  style={{
                    backgroundColor: '#00d4ff',
                    boxShadow: '0 0 8px #00d4ff',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
      
      <div className="p-3 rounded-xl bg-white/5 border border-white/10">
        <div className="text-xs text-gray-400 mb-1">当前材质特性</div>
        <p className="text-xs text-gray-300 leading-relaxed">
          {MATERIAL_PRESETS[value].description}
        </p>
      </div>
    </div>
  );
};

export default MaterialSelector;
