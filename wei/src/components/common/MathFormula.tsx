import { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  formula: string;
  displayMode?: boolean;
  className?: string;
}

export default function MathFormula({ formula, displayMode = true, className = '' }: MathFormulaProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      try {
        katex.render(formula, containerRef.current, {
          displayMode,
          throwOnError: false,
          strict: false
        });
      } catch (e) {
        console.error('KaTeX rendering error:', e);
      }
    }
  }, [formula, displayMode]);

  return (
    <div ref={containerRef} className={`${className}`} />
  );
}
