import { Grid, MapPin, Zap, Activity, AlertCircle, Tag, RotateCcw, Trash2 } from 'lucide-react';
import type { DisplayOptions as DisplayOptionsType } from '../../kinematics/types';

interface DisplayOptionsProps {
  options: DisplayOptionsType;
  onChange: (options: Partial<DisplayOptionsType>) => void;
  onClearTrace?: () => void;
}

const toggleOptions: Array<{
  key: keyof DisplayOptionsType;
  label: string;
  icon: React.ReactNode;
  description: string;
}> = [
  {
    key: 'showGrid',
    label: '显示网格',
    icon: <Grid className="w-4 h-4" />,
    description: '显示坐标网格',
  },
  {
    key: 'showTrace',
    label: '显示轨迹',
    icon: <MapPin className="w-4 h-4" />,
    description: '绘制连杆点运动轨迹',
  },
  {
    key: 'showVelocity',
    label: '速度矢量',
    icon: <Zap className="w-4 h-4" />,
    description: '显示关节速度方向',
  },
  {
    key: 'showAcceleration',
    label: '加速度矢量',
    icon: <Activity className="w-4 h-4" />,
    description: '显示关节加速度方向',
  },
  {
    key: 'showCollision',
    label: '干涉检测',
    icon: <AlertCircle className="w-4 h-4" />,
    description: '检测杆件碰撞干涉',
  },
  {
    key: 'showLabels',
    label: '显示标签',
    icon: <Tag className="w-4 h-4" />,
    description: '显示关节点标签',
  },
  {
    key: 'showAngleMarkers',
    label: '角度标记',
    icon: <RotateCcw className="w-4 h-4" />,
    description: '显示关节角度弧线',
  },
];

export default function DisplayOptions({
  options,
  onChange,
  onClearTrace,
}: DisplayOptionsProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">
        显示选项
      </h3>
      
      <div className="space-y-2">
        {toggleOptions.map((option) => (
          <div
            key={option.key}
            className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-700/30 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-md bg-slate-700/50 text-slate-400">
                {option.icon}
              </div>
              <div>
                <div className="text-sm text-slate-300">{option.label}</div>
                <div className="text-xs text-slate-500">{option.description}</div>
              </div>
            </div>
            <div
              className={`toggle-switch ${options[option.key] ? 'active' : ''}`}
              onClick={() => onChange({ [option.key]: !options[option.key] })}
            />
          </div>
        ))}
      </div>

      {options.showTrace && onClearTrace && (
        <button
          onClick={onClearTrace}
          className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 text-slate-300 text-sm transition-colors"
        >
          <Trash2 className="w-4 h-4" />
          清除轨迹
        </button>
      )}
    </div>
  );
}
