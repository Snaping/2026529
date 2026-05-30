import type { AnimationState, PhenomenonCategory, Difficulty } from './astronomy';

export interface CardProps {
  title: string;
  description: string;
  image?: string;
  onClick?: () => void;
  className?: string;
}

export interface PhenomenonCardProps {
  id?: string;
  name: string;
  category: PhenomenonCategory;
  description: string;
  difficulty: Difficulty;
  previewImage: string;
  route: string;
  delay?: number;
}

export interface ControlPanelProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackSpeed: number;
  onPlayPause: () => void;
  onSpeedChange: (speed: number) => void;
  onSeek: (time: number) => void;
  onReset?: () => void;
  onFullscreen?: () => void;
  children?: React.ReactNode;
  className?: string;
}

export interface SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  label?: string;
  unit?: string;
  onChange: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

export interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  icon?: React.ReactNode;
}

export interface ChartDataPoint {
  x: number;
  y: number;
  label?: string;
}

export interface SpectrumChartProps {
  frequencies: number[];
  magnitudes: number[];
  highlightPeak?: boolean;
  title?: string;
  unit?: string;
  className?: string;
}

export interface FoldDiagramProps {
  foldedData: number[][];
  phase: number[];
  title?: string;
  className?: string;
}

export interface PrincipleSectionProps {
  title: string;
  content: string;
  formulas?: Array<{
    latex: string;
    description: string;
  }>;
  isExpanded?: boolean;
  onToggle?: () => void;
}

export interface StarBackgroundProps {
  starCount?: number;
  interactive?: boolean;
  className?: string;
}

export interface NavbarProps {
  activeRoute?: string;
}

export interface TabItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export interface PulsarAnimationProps {
  period?: number;
  pulseWidth?: number;
  beamAngle?: number;
  isPlaying?: boolean;
  onPulse?: (count: number) => void;
  className?: string;
}

export interface OrbitalAnimationProps {
  showOrbits?: boolean;
  showTrails?: boolean;
  showLabels?: boolean;
  isPlaying?: boolean;
  speed?: number;
  className?: string;
}

export interface EclipseAnimationProps {
  isPlaying?: boolean;
  speed?: number;
  className?: string;
}

export interface GravitationalLensAnimationProps {
  lensMass?: number;
  sourceDistance?: number;
  lensDistance?: number;
  showEinsteinRing?: boolean;
  showLightPaths?: boolean;
  isPlaying?: boolean;
  className?: string;
}
