import React from 'react';
import { BeamParams, StructureType } from '@/types';
import { MATERIAL_PRESETS, STRUCTURE_TYPES } from '@/utils/constants';

interface ControlPanelProps {
  params: BeamParams;
  updateParam: <K extends keyof BeamParams>(key: K, value: BeamParams[K]) => void;
  resetParams: () => void;
  structureType: StructureType;
  setStructureType: (type: StructureType) => void;
  showMesh: boolean;
  setShowMesh: (show: boolean) => void;
  showNodes: boolean;
  setShowNodes: (show: boolean) => void;
  showOriginal: boolean;
  setShowOriginal: (show: boolean) => void;
  showStressContour: boolean;
  setShowStressContour: (show: boolean) => void;
  deflectionScale: number;
  setDeflectionScale: (scale: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  params,
  updateParam,
  resetParams,
  structureType,
  setStructureType,
  showMesh,
  setShowMesh,
  showNodes,
  setShowNodes,
  showOriginal,
  setShowOriginal,
  showStressContour,
  setShowStressContour,
  deflectionScale,
  setDeflectionScale,
}) => {
  return (
    <div className="h-full overflow-y-auto bg-slate-800 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">参数控制</h2>
        <button
          onClick={resetParams}
          className="px-3 py-1 text-sm bg-slate-700 hover:bg-slate-600 text-slate-300 rounded transition-colors"
        >
          重置
        </button>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          结构类型
        </h3>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(STRUCTURE_TYPES) as StructureType[]).map((type) => (
            <button
              key={type}
              onClick={() => setStructureType(type)}
              className={`p-2 text-xs rounded transition-all ${
                structureType === type
                  ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-600/30'
                  : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              }`}
            >
              <div className="font-medium">{STRUCTURE_TYPES[type].name}</div>
              <div className="text-[10px] opacity-75">
                {STRUCTURE_TYPES[type].description}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          材料属性
        </h3>
        <div className="space-y-2">
          <select
            value={Object.keys(MATERIAL_PRESETS).find(
              (k) => MATERIAL_PRESETS[k as keyof typeof MATERIAL_PRESETS].E === params.E
            ) || 'steel'}
            onChange={(e) => {
              const material = MATERIAL_PRESETS[e.target.value as keyof typeof MATERIAL_PRESETS];
              updateParam('E', material.E);
              updateParam('nu', material.nu);
            }}
            className="w-full px-3 py-2 bg-slate-700 text-white rounded text-sm border border-slate-600 focus:border-cyan-500 focus:outline-none"
          >
            {Object.entries(MATERIAL_PRESETS).map(([key, value]) => (
              <option key={key} value={key}>
                {value.name}
              </option>
            ))}
          </select>

          <SliderInput
            label="弹性模量 E (GPa)"
            value={params.E / 1e9}
            min={10}
            max={300}
            step={10}
            onChange={(v) => updateParam('E', v * 1e9)}
          />

          <SliderInput
            label="泊松比 ν"
            value={params.nu}
            min={0.1}
            max={0.4}
            step={0.01}
            onChange={(v) => updateParam('nu', v)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          几何参数
        </h3>
        <div className="space-y-2">
          <SliderInput
            label="梁长 L (m)"
            value={params.length}
            min={0.5}
            max={5}
            step={0.1}
            onChange={(v) => updateParam('length', v)}
          />

          <SliderInput
            label="截面宽度 b (mm)"
            value={params.width * 1000}
            min={10}
            max={200}
            step={5}
            onChange={(v) => updateParam('width', v / 1000)}
          />

          <SliderInput
            label="截面高度 h (mm)"
            value={params.height * 1000}
            min={20}
            max={300}
            step={5}
            onChange={(v) => updateParam('height', v / 1000)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          载荷条件
        </h3>
        <div className="space-y-2">
          <div className="flex gap-2">
            {(['end', 'point', 'uniform'] as const).map((type) => (
              <button
                key={type}
                onClick={() => updateParam('loadType', type)}
                className={`flex-1 py-2 text-xs rounded transition-all ${
                  params.loadType === type
                    ? 'bg-orange-500 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {type === 'end' ? '端部' : type === 'point' ? '集中' : '均布'}
              </button>
            ))}
          </div>

          <SliderInput
            label="载荷 F (kN)"
            value={params.load / 1000}
            min={0.1}
            max={50}
            step={0.5}
            onChange={(v) => updateParam('load', v * 1000)}
          />

          {params.loadType === 'point' && (
            <SliderInput
              label="载荷位置 (%)"
              value={params.loadPosition * 100}
              min={10}
              max={90}
              step={5}
              onChange={(v) => updateParam('loadPosition', v / 100)}
            />
          )}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          网格设置
        </h3>
        <SliderInput
          label="单元数量"
          value={params.elementCount}
          min={4}
          max={50}
          step={1}
          onChange={(v) => updateParam('elementCount', Math.round(v))}
        />
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          显示选项
        </h3>
        <div className="space-y-2">
          <ToggleInput
            label="显示应力云图"
            checked={showStressContour}
            onChange={setShowStressContour}
          />
          <ToggleInput label="显示网格" checked={showMesh} onChange={setShowMesh} />
          <ToggleInput label="显示节点" checked={showNodes} onChange={setShowNodes} />
          <ToggleInput
            label="显示原始形状"
            checked={showOriginal}
            onChange={setShowOriginal}
          />

          <SliderInput
            label="变形放大倍数"
            value={deflectionScale}
            min={1}
            max={100}
            step={1}
            onChange={setDeflectionScale}
          />
        </div>
      </div>
    </div>
  );
};

interface SliderInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

const SliderInput: React.FC<SliderInputProps> = ({
  label,
  value,
  min,
  max,
  step,
  onChange,
}) => {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-slate-400">{label}</span>
        <span className="text-cyan-400 font-mono">
          {Number.isInteger(value) ? value : value.toFixed(2)}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-500"
      />
    </div>
  );
};

interface ToggleInputProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

const ToggleInput: React.FC<ToggleInputProps> = ({ label, checked, onChange }) => {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-xs text-slate-400">{label}</span>
      <div
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-5 rounded-full transition-colors ${
          checked ? 'bg-cyan-500' : 'bg-slate-600'
        }`}
      >
        <div
          className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0.5'
          }`}
        />
      </div>
    </label>
  );
};
