import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';
import type { PhenomenonCardProps } from '../../types/components';

const difficultyLabels = {
  beginner: '入门',
  intermediate: '中级',
  advanced: '进阶'
};

export default function PhenomenonCard({
  name,
  category,
  description,
  difficulty,
  previewImage,
  route,
  delay = 0
}: PhenomenonCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Link
      to={route}
      className={cn(
        'group relative glass-card-hover overflow-hidden',
        'animate-slide-up opacity-0',
        isLoaded && 'opacity-100'
      )}
      style={{ animationDelay: `${delay}ms` }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative h-48 overflow-hidden rounded-t-2xl">
        <img
          src={previewImage}
          alt={name}
          className={cn(
            'w-full h-full object-cover transition-all duration-700',
            isHovered && 'scale-110'
          )}
          onLoad={() => setIsLoaded(true)}
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-space-950 via-space-950/40 to-transparent" />
        
        <div className="absolute inset-0 bg-star-cyan/0 group-hover:bg-star-cyan/10 transition-colors duration-300" />
        
        <div className="absolute top-4 right-4 flex gap-2">
          <span className={cn(
            'difficulty-badge',
            `difficulty-${difficulty}`
          )}>
            {difficultyLabels[difficulty]}
          </span>
        </div>
        
        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-star-cyan" />
            <span className="text-xs font-medium text-star-cyan uppercase tracking-wider">
              {category}
            </span>
          </div>
          <h3 className="font-display text-xl font-bold text-star-white">
            {name}
          </h3>
        </div>
      </div>
      
      <div className="p-5">
        <p className="text-star-white/70 text-sm leading-relaxed line-clamp-3 mb-4">
          {description}
        </p>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-star-cyan font-medium group-hover:translate-x-1 transition-transform duration-300">
            开始探索
          </span>
          <ArrowRight className={cn(
            'w-5 h-5 text-star-cyan transition-all duration-300',
            isHovered && 'translate-x-2'
          )} />
        </div>
      </div>
      
      <div className={cn(
        'absolute inset-0 border-2 border-star-cyan/0 rounded-2xl pointer-events-none transition-all duration-300',
        isHovered && 'border-star-cyan/30'
      )} />
    </Link>
  );
}
