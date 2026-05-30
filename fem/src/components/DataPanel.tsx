import React from 'react';
import { FEMResult, BeamParams, StructureType } from '@/types';
import { STRUCTURE_TYPES, MATERIAL_PRESETS } from '@/utils/constants';
import { formatStress, formatLength, formatNumber } from '@/utils/colors';

interface DataPanelProps {
  result: FEMResult;
  fullResult: FEMResult;
  params: BeamParams;
  structureType: StructureType;
  animationProgress: number;
}

export const DataPanel: React.FC<DataPanelProps> = ({
  result,
  fullResult,
  params,
  structureType,
  animationProgress,
}) => {
  const currentMaterial = Object.values(MATERIAL_PRESETS).find(
    (m) => m.E === params.E
  ) || MATERIAL_PRESETS.steel;

  const utilizationRatio = Math.abs(fullResult.maxStress) / currentMaterial.yieldStrength;

  return (
    <div className="h-full overflow-y-auto bg-slate-800 p-4 space-y-4">
      <h2 className="text-lg font-bold text-white">计算结果</h2>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          当前状态
        </h3>
        <div className="space-y-2">
          <DataRow
            label="结构类型"
            value={STRUCTURE_TYPES[structureType].name}
            highlight
          />
          <DataRow
            label="材料"
            value={currentMaterial.name}
          />
          <DataRow
            label="加载进度"
            value={`${(animationProgress * 100).toFixed(0)}%`}
          />
          <div className="w-full h-2 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
              style={{ width: `${animationProgress * 100}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          位移结果
        </h3>
        <div className="space-y-2">
          <DataRow
            label="最大挠度"
            value={formatLength(result.maxDeflection)}
            highlight
          />
          <DataRow
            label="理论值"
            value={formatLength(calculateTheoreticalDeflection(params, structureType))}
            isSecondary
          />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          应力结果
        </h3>
        <div className="space-y-2">
          <DataRow
            label="最大拉应力"
            value={formatStress(result.maxStress)}
            highlight
            colorClass="text-red-400"
          />
          <DataRow
            label="最大压应力"
            value={formatStress(result.minStress)}
            highlight
            colorClass="text-blue-400"
          />
          <DataRow
            label="材料屈服强度"
            value={formatStress(currentMaterial.yieldStrength)}
            isSecondary
          />
          <div className="pt-2">
            <div className="flex justify-between text-xs mb-1">
              <span className="text-slate-400">应力利用率</span>
              <span
                className={`font-mono ${
                  utilizationRatio > 0.9
                    ? 'text-red-400'
                    : utilizationRatio > 0.7
                    ? 'text-yellow-400'
                    : 'text-green-400'
                }`}
              >
                {(utilizationRatio * 100).toFixed(1)}%
              </span>
            </div>
            <div className="w-full h-3 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  utilizationRatio > 0.9
                    ? 'bg-red-500'
                    : utilizationRatio > 0.7
                    ? 'bg-yellow-500'
                    : 'bg-green-500'
                }`}
                style={{ width: `${Math.min(utilizationRatio * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          支座反力
        </h3>
        <div className="space-y-2">
          {result.reactions.map((reaction, i) => (
            <div key={i} className="bg-slate-700/50 rounded p-2 space-y-1">
              <div className="text-xs text-slate-400">节点 {reaction.nodeId}</div>
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-slate-500">Fx:</span>{' '}
                  <span className="text-white font-mono">
                    {formatNumber(reaction.x, 1)}N
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">Fy:</span>{' '}
                  <span className="text-white font-mono">
                    {formatNumber(reaction.y, 1)}N
                  </span>
                </div>
                <div>
                  <span className="text-slate-500">M:</span>{' '}
                  <span className="text-white font-mono">
                    {formatNumber(reaction.moment, 1)}Nm
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-cyan-400 border-b border-slate-700 pb-1">
          模型信息
        </h3>
        <div className="space-y-2">
          <DataRow label="节点数量" value={result.nodes.length.toString()} />
          <DataRow label="单元数量" value={result.elements.length.toString()} />
          <DataRow
            label="截面惯性矩"
            value={`${formatNumber(calculateMomentOfInertia(params), 2)}m⁴`}
          />
          <DataRow
            label="截面面积"
            value={`${(params.width * params.height * 1e6).toFixed(0)} mm²`}
          />
        </div>
      </div>

      <div className="mt-4 p-3 bg-slate-700/30 rounded-lg border border-slate-600">
        <h4 className="text-xs font-semibold text-slate-300 mb-2">💡 提示</h4>
        <p className="text-xs text-slate-400 leading-relaxed">
          {utilizationRatio > 0.9
            ? '警告：应力已接近材料屈服强度，结构可能发生破坏！'
            : utilizationRatio > 0.7
            ? '注意：应力水平较高，建议增加截面尺寸或降低载荷。'
            : '应力处于安全范围内，结构设计合理。'}
        </p>
      </div>
    </div>
  );
};

interface DataRowProps {
  label: string;
  value: string;
  highlight?: boolean;
  isSecondary?: boolean;
  colorClass?: string;
}

const DataRow: React.FC<DataRowProps> = ({
  label,
  value,
  highlight = false,
  isSecondary = false,
  colorClass,
}) => {
  return (
    <div className="flex justify-between items-center">
      <span className={`text-xs ${isSecondary ? 'text-slate-500' : 'text-slate-400'}`}>
        {label}
      </span>
      <span
        className={`font-mono text-xs ${
          highlight ? 'text-white font-semibold' : 'text-slate-300'
        } ${colorClass || ''}`}
      >
        {value}
      </span>
    </div>
  );
};

function calculateMomentOfInertia(params: BeamParams): number {
  return (params.width * Math.pow(params.height, 3)) / 12;
}

function calculateTheoreticalDeflection(
  params: BeamParams,
  structureType: StructureType
): number {
  const { E, length: L, load: F, width, height } = params;
  const I = (width * Math.pow(height, 3)) / 12;

  switch (structureType) {
    case 'cantilever':
      return (F * Math.pow(L, 3)) / (3 * E * I);
    case 'simple':
      return (F * Math.pow(L, 3)) / (48 * E * I);
    case 'fixed-fixed':
      return (F * Math.pow(L, 3)) / (192 * E * I);
    case 'overhang':
      return (F * Math.pow(L * 0.7, 3)) / (3 * E * I);
    default:
      return 0;
  }
}
