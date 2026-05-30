import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface AccordionCardProps {
  title: string;
  subtitle?: string;
  iconColor?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const AccordionCard = ({
  title,
  subtitle,
  iconColor = 'text-neon-cyan',
  children,
  defaultOpen = false,
}: AccordionCardProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden transition-all duration-300 hover:border-white/20">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-white/5 transition-colors"
      >
        <div>
          <h3 className={`text-sm font-semibold ${iconColor}`}>{title}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
        )}
      </button>
      
      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 pb-4 pt-0">
          <div className="h-px bg-gradient-to-r from-transparent via-white/20 to-transparent mb-3" />
          {children}
        </div>
      </div>
    </div>
  );
};

export default AccordionCard;
