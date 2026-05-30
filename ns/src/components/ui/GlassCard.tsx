import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  blur?: 'sm' | 'md' | 'lg';
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, hover = true, blur = 'md', children, ...props }, ref) => {
    const blurClasses = {
      sm: 'backdrop-blur-sm',
      md: 'backdrop-blur-md',
      lg: 'backdrop-blur-xl'
    };

    return (
      <div
        ref={ref}
        className={cn(
          'bg-slate-900/60',
          'border border-slate-600/20',
          'rounded-2xl',
          blurClasses[blur],
          'shadow-lg shadow-black/30',
          'transition-all duration-300',
          hover && 'hover:border-cyan-500/30 hover:shadow-cyan-500/10 hover:shadow-xl',
          className
        )}
        {...props}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = 'GlassCard';

export default GlassCard;
