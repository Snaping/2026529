import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, BookOpen, Sigma } from 'lucide-react';
import katex from 'katex';
import { cn } from '../../lib/utils';
import type { PrincipleSectionProps } from '../../types/components';

export default function PrincipleSection({
  title,
  content,
  formulas,
  isExpanded: initialExpanded = true,
  onToggle
}: PrincipleSectionProps) {
  const [isExpanded, setIsExpanded] = useState(initialExpanded);
  const [renderedFormulas, setRenderedFormulas] = useState<Array<{ html: string; description: string }>>([]);

  useEffect(() => {
    if (formulas) {
      const rendered = formulas.map((f) => ({
        html: katex.renderToString(f.latex, {
          throwOnError: false,
          displayMode: true,
          output: 'html'
        }),
        description: f.description
      }));
      setRenderedFormulas(rendered);
    }
  }, [formulas]);

  const handleToggle = () => {
    setIsExpanded(!isExpanded);
    onToggle?.();
  };

  return (
    <div className="principle-section">
      <div
        className="flex items-start justify-between cursor-pointer"
        onClick={handleToggle}
      >
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-lg bg-star-cyan/10 mt-0.5">
            <BookOpen className="w-5 h-5 text-star-cyan" />
          </div>
          <div>
            <h3 className="font-display text-lg font-semibold text-star-white mb-1">
              {title}
            </h3>
            <p className={cn(
              'text-star-white/70 text-sm leading-relaxed transition-all duration-300',
              !isExpanded && 'line-clamp-2'
            )}>
              {content}
            </p>
          </div>
        </div>
        <button className="p-2 rounded-lg text-star-white/60 hover:text-star-cyan hover:bg-space-700/50 transition-all flex-shrink-0">
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      <div
        className={cn(
          'overflow-hidden transition-all duration-500',
          isExpanded ? 'max-h-[1000px] opacity-100 mt-4' : 'max-h-0 opacity-0'
        )}
      >
        {renderedFormulas.length > 0 && (
          <div className="space-y-4 ml-14">
            {renderedFormulas.map((formula, index) => (
              <div key={index} className="formula-block">
                <div className="flex items-center gap-2 mb-3">
                  <Sigma className="w-4 h-4 text-star-gold" />
                  <span className="text-sm font-medium text-star-gold">{formula.description}</span>
                </div>
                <div
                  className="text-center overflow-x-auto py-2"
                  dangerouslySetInnerHTML={{ __html: formula.html }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
