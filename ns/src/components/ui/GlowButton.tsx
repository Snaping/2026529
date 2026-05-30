import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

interface GlowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  glow?: boolean;
}

const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(
  ({ className, variant = 'primary', size = 'md', glow = true, children, ...props }, ref) => {
    const variants = {
      primary: 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:from-cyan-400 hover:to-blue-400',
      secondary: 'bg-slate-700/80 text-slate-200 hover:bg-slate-600/80 border border-slate-600/50',
      ghost: 'bg-transparent text-slate-300 hover:bg-slate-700/50 border border-transparent',
      danger: 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-400 hover:to-orange-400'
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-4 py-2 text-sm',
      lg: 'px-6 py-3 text-base'
    };

    const glowStyles = {
      primary: 'hover:shadow-cyan-500/40 hover:shadow-lg',
      secondary: 'hover:shadow-slate-500/20 hover:shadow-lg',
      ghost: '',
      danger: 'hover:shadow-red-500/40 hover:shadow-lg'
    };

    return (
      <button
        ref={ref}
        className={cn(
          'font-medium rounded-xl',
          'transition-all duration-300 ease-out',
          'transform hover:scale-105 active:scale-95',
          'focus:outline-none focus:ring-2 focus:ring-cyan-500/50',
          'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
          variants[variant],
          sizes[size],
          glow && glowStyles[variant],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

GlowButton.displayName = 'GlowButton';

export default GlowButton;
