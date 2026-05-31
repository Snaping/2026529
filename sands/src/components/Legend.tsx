import React from 'react';
import { CellState } from '../engine/types';
import { CELL_COLORS, CELL_LABELS } from '../engine/constants';

interface LegendProps {
  brushState: CellState | null;
  setBrushState: (state: CellState | null) => void;
}

export const Legend: React.FC<LegendProps> = ({ brushState, setBrushState }) => {
  const states = [
    CellState.FOREST,
    CellState.GRASSLAND,
    CellState.SEMI_DESERT,
    CellState.DESERT,
    CellState.WATER,
    CellState.CITY,
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-amber-200">
      <h3 className="text-amber-900 font-bold text-sm mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-amber-600"></span>
        地图书例
      </h3>
      <div className="grid grid-cols-2 gap-2">
        {states.map((state) => (
          <button
            key={state}
            onClick={() => setBrushState(brushState === state ? null : state)}
            className={`flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs transition-all ${
              brushState === state
                ? 'bg-amber-100 ring-2 ring-amber-500 shadow-md scale-105'
                : 'hover:bg-amber-50'
            }`}
          >
            <div
              className="w-4 h-4 rounded border border-amber-300 shadow-sm"
              style={{ backgroundColor: CELL_COLORS[state] }}
            />
            <span className="text-amber-900 font-medium">{CELL_LABELS[state]}</span>
          </button>
        ))}
      </div>
      {brushState && (
        <div className="mt-3 pt-3 border-t border-amber-200">
          <p className="text-xs text-amber-700 flex items-center gap-1">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
            点击画布绘制 {CELL_LABELS[brushState]}
          </p>
        </div>
      )}
    </div>
  );
};
