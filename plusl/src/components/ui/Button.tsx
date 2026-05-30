import { cn } from '../../lib/utils';
import type { ButtonProps } from '../../types/components';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  icon
}: ButtonProps) {
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-star-cyan/50 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-star-cyan text-space-950 hover:bg-star-cyan/90 shadow-glow hover:shadow-glow-lg hover:-translate-y-0.5',
    secondary: 'bg-space-700/60 text-star-white border border-space-500/50 hover:bg-space-600/60 hover:border-star-cyan/50 hover:shadow-glow',
    ghost: 'bg-transparent text-star-white/80 hover:text-star-cyan hover:bg-star-cyan/10'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-base',
    lg: 'px-7 py-3.5 text-lg'
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </button>
  );
}
