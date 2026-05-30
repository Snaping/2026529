import { useState, useEffect, useMemo } from 'react';
import { BeamParams, StructureType, FEMResult } from '@/types';
import { performFEMAnalysis } from '@/fem';
import { DEFAULT_PARAMS } from '@/utils/constants';

export function useFEM() {
  const [params, setParams] = useState<BeamParams>(DEFAULT_PARAMS);
  const [structureType, setStructureType] = useState<StructureType>('cantilever');
  const [animationProgress, setAnimationProgress] = useState(1);
  const [isAnimating, setIsAnimating] = useState(false);

  const fullResult = useMemo(() => {
    return performFEMAnalysis(params, structureType);
  }, [params, structureType]);

  const animatedResult = useMemo(() => {
    if (animationProgress >= 1) {
      return fullResult;
    }

    const progress = animationProgress;
    const animatedNodes = fullResult.nodes.map((node) => ({
      ...node,
      dx: (node.dx || 0) * progress,
      dy: (node.dy || 0) * progress,
      rotation: (node.rotation || 0) * progress,
    }));

    const animatedElements = fullResult.elements.map((element) => ({
      ...element,
      stressTop: (element.stressTop || 0) * progress,
      stressBottom: (element.stressBottom || 0) * progress,
      stress: (element.stress || 0) * progress,
    }));

    return {
      ...fullResult,
      nodes: animatedNodes,
      elements: animatedElements,
      maxDeflection: fullResult.maxDeflection * progress,
      maxStress: fullResult.maxStress * progress,
      minStress: fullResult.minStress * progress,
    } as FEMResult;
  }, [fullResult, animationProgress]);

  const updateParam = <K extends keyof BeamParams>(key: K, value: BeamParams[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }));
  };

  const resetParams = () => {
    setParams(DEFAULT_PARAMS);
  };

  return {
    params,
    setParams,
    updateParam,
    resetParams,
    structureType,
    setStructureType,
    result: animatedResult,
    fullResult,
    animationProgress,
    setAnimationProgress,
    isAnimating,
    setIsAnimating,
  };
}
