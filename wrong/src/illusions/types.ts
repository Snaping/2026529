export type IllusionCategory =
  | "motion"
  | "geometric"
  | "color"
  | "brightness"
  | "depth"
  | "cognitive";

export interface IllusionParameter {
  key: string;
  label: string;
  min: number;
  max: number;
  default: number;
  step: number;
}

export interface Illusion {
  id: string;
  name: string;
  nameEn: string;
  category: IllusionCategory;
  tags: string[];
  description: string;
  phenomenon: string;
  principle: string;
  history: string;
  relatedIds: string[];
  hasReveal: boolean;
  parameters: IllusionParameter[];
}

export interface CategoryConfig {
  id: IllusionCategory;
  name: string;
  nameEn: string;
  color: string;
  description: string;
}

export interface IllusionRenderer {
  render: (canvas: HTMLCanvasElement, params: Record<string, number>) => void;
  animate?: (canvas: HTMLCanvasElement, params: Record<string, number>) => () => void;
  reveal?: (canvas: HTMLCanvasElement) => void;
}
