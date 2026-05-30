import { useState } from 'react';
import { ChevronDown, ChevronUp, Calculator, Atom, Star } from 'lucide-react';
import { KnowledgePoint, KnowledgeCategory } from '../types';
import { COLORS } from '../data/constants';

interface KnowledgeCardProps {
  knowledge: KnowledgePoint;
  isExpanded: boolean;
  onToggle: () => void;
}

const categoryConfig: Record<KnowledgeCategory, { icon: typeof Calculator; color: string; label: string }> = {
  math: { icon: Calculator, color: COLORS.mathCategory, label: '数学' },
  physics: { icon: Atom, color: COLORS.physicsCategory, label: '物理' },
  astronomy: { icon: Star, color: COLORS.astronomyCategory, label: '天文' },
};

export const KnowledgeCard = ({ knowledge, isExpanded, onToggle }: KnowledgeCardProps) => {
  const config = categoryConfig[knowledge.category];
  const Icon = config.icon;

  return (
    <div
      className="rounded-xl overflow-hidden transition-all duration-500 cursor-pointer hover:scale-[1.02]"
      style={{
        background: COLORS.card,
        border: `1px solid ${COLORS.cardBorder}`,
        boxShadow: isExpanded ? `0 0 30px ${config.color}30` : 'none',
      }}
      onClick={onToggle}
    >
      <div className="p-4">
        <div className="flex items-start gap-3">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: `${config.color}20` }}
          >
            <Icon className="w-5 h-5" style={{ color: config.color }} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <span
                className="text-xs font-medium px-2 py-0.5 rounded-full mb-2 inline-block"
                style={{ background: `${config.color}20`, color: config.color }}
              >
                {config.label}
              </span>
              {isExpanded ? (
                <ChevronUp className="w-4 h-4 text-gray-400" />
              ) : (
                <ChevronDown className="w-4 h-4 text-gray-400" />
              )}
            </div>
            <h3 className="text-sm font-semibold text-white mb-1">{knowledge.title}</h3>
            <p className="text-xs text-gray-400 line-clamp-2">{knowledge.summary}</p>
          </div>
        </div>
      </div>

      <div
        className={`overflow-hidden transition-all duration-500 ease-in-out ${
          isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div
          className="px-4 pb-4 border-t pt-4"
          style={{ borderColor: COLORS.cardBorder }}
        >
          <div className="space-y-4">
            <div>
              <h4 className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-2">
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: config.color }}
                />
                原理说明
              </h4>
              <p className="text-xs text-gray-400 leading-relaxed">
                {knowledge.details.principle}
              </p>
            </div>

            {knowledge.details.formula && (
              <div>
                <h4 className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: config.color }}
                  />
                  数学公式
                </h4>
                <pre
                  className="text-xs font-mono p-3 rounded-lg whitespace-pre-wrap"
                  style={{ background: 'rgba(0,0,0,0.3)', color: config.color }}
                >
                  {knowledge.details.formula}
                </pre>
              </div>
            )}

            {knowledge.details.diagram && (
              <div>
                <h4 className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: config.color }}
                  />
                  图示说明
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed">
                  {knowledge.details.diagram}
                </p>
              </div>
            )}

            {knowledge.details.example && (
              <div>
                <h4 className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-2">
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ background: config.color }}
                  />
                  实例
                </h4>
                <p
                  className="text-xs leading-relaxed p-3 rounded-lg"
                  style={{ background: `${config.color}10`, color: config.color }}
                >
                  {knowledge.details.example}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
