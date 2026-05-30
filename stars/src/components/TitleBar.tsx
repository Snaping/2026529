import React from 'react';
import { Sparkles, BookOpen } from 'lucide-react';

interface TitleBarProps {
  onKnowledgeClick: () => void;
}

export const TitleBar: React.FC<TitleBarProps> = ({ onKnowledgeClick }) => {
  return (
    <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
      <div className="glass-panel rounded-full px-8 py-3 flex items-center gap-4">
        <Sparkles size={24} className="text-cyan-400 animate-pulse" />
        <div className="text-center">
          <h1 className="font-orbitron text-xl font-bold text-white glow-text">
            超新星爆发模拟
          </h1>
          <p className="text-xs text-gray-400">
            Supernova Simulation - 探索宇宙最壮观的爆发现象
          </p>
        </div>
        <button
          onClick={onKnowledgeClick}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-all text-sm font-semibold"
        >
          <BookOpen size={16} />
          知识库
        </button>
      </div>
    </div>
  );
};
