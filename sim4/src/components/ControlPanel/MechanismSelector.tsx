import { Settings, Cog, GitBranch, AlertTriangle } from 'lucide-react';
import type { MechanismType } from '../../kinematics/types';
import { getMechanismTypeName } from '../../kinematics/grashof';

interface MechanismSelectorProps {
  selectedType: MechanismType;
  onChange: (type: MechanismType) => void;
  isValid: boolean;
  validationMessage?: string;
}

const mechanismOptions: Array<{
  type: MechanismType;
  name: string;
  icon: React.ReactNode;
  description: string;
}> = [
  {
    type: 'crank-rocker',
    name: '曲柄摇杆机构',
    icon: <Cog className="w-5 h-5" />,
    description: '一曲柄整周回转，一摇杆摆动',
  },
  {
    type: 'double-crank',
    name: '双曲柄机构',
    icon: <Settings className="w-5 h-5" />,
    description: '两连架杆均可整周回转',
  },
  {
    type: 'double-rocker',
    name: '双摇杆机构',
    icon: <GitBranch className="w-5 h-5" />,
    description: '两连架杆均只能摆动',
  },
];

export default function MechanismSelector({
  selectedType,
  onChange,
  isValid,
  validationMessage,
}: MechanismSelectorProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
        机构类型
      </h3>
      
      <div className="grid gap-2">
        {mechanismOptions.map((option) => (
          <button
            key={option.type}
            onClick={() => onChange(option.type)}
            disabled={option.type === 'invalid'}
            className={`p-3 rounded-lg text-left transition-all duration-200 border ${
              selectedType === option.type
                ? 'bg-cyan-500/20 border-cyan-500/50 text-cyan-300'
                : 'bg-slate-700/30 border-slate-600/30 text-slate-300 hover:bg-slate-700/50 hover:border-slate-500/50'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-md ${
                selectedType === option.type ? 'bg-cyan-500/30' : 'bg-slate-600/30'
              }`}>
                {option.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{option.name}</div>
                <div className="text-xs text-slate-500 truncate">{option.description}</div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {!isValid && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-500/10 border border-red-500/30">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <div className="text-sm font-medium text-red-400">参数无效</div>
            <div className="text-xs text-red-300/70 mt-1">
              {validationMessage || '请调整杆长参数以满足机构存在条件'}
            </div>
          </div>
        </div>
      )}

      {isValid && (
        <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
          <div className="text-sm font-medium text-emerald-400">
            当前机构类型：{getMechanismTypeName(selectedType)}
          </div>
        </div>
      )}
    </div>
  );
}
