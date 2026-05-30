import { useState, useMemo, useCallback } from 'react';
import { dynasties, getDynastyById, getDynastyIndex, getTotalDynasties } from '../data';
import { Dynasty } from '../types';

export const useDynasty = () => {
  const [currentDynastyId, setCurrentDynastyId] = useState<string | null>(null);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  const currentDynasty = useMemo(() => {
    return currentDynastyId ? getDynastyById(currentDynastyId) : null;
  }, [currentDynastyId]);

  const currentIndex = useMemo(() => {
    return currentDynastyId ? getDynastyIndex(currentDynastyId) : -1;
  }, [currentDynastyId]);

  const totalDynasties = useMemo(() => getTotalDynasties(), []);

  const hasNext = useMemo(() => {
    return currentIndex < totalDynasties - 1;
  }, [currentIndex, totalDynasties]);

  const hasPrev = useMemo(() => {
    return currentIndex > 0;
  }, [currentIndex]);

  const setCurrentDynasty = useCallback((dynasty: Dynasty | string | null) => {
    if (typeof dynasty === 'string') {
      setCurrentDynastyId(dynasty);
    } else if (dynasty) {
      setCurrentDynastyId(dynasty.id);
    } else {
      setCurrentDynastyId(null);
    }
  }, []);

  const goToNext = useCallback(() => {
    if (hasNext) {
      const nextDynasty = dynasties[currentIndex + 1];
      setCurrentDynastyId(nextDynasty.id);
    }
  }, [hasNext, currentIndex]);

  const goToPrev = useCallback(() => {
    if (hasPrev) {
      const prevDynasty = dynasties[currentIndex - 1];
      setCurrentDynastyId(prevDynasty.id);
    }
  }, [hasPrev, currentIndex]);

  const goToFirst = useCallback(() => {
    if (totalDynasties > 0) {
      setCurrentDynastyId(dynasties[0].id);
    }
  }, [totalDynasties]);

  const goToLast = useCallback(() => {
    if (totalDynasties > 0) {
      setCurrentDynastyId(dynasties[totalDynasties - 1].id);
    }
  }, [totalDynasties]);

  const toggleAutoPlay = useCallback(() => {
    setIsAutoPlaying(prev => !prev);
  }, []);

  const getDynastyColor = useCallback((dynastyId: string) => {
    const dynasty = getDynastyById(dynastyId);
    return dynasty ? dynasty.primaryColor : '#333';
  }, []);

  return {
    dynasties,
    currentDynasty,
    currentDynastyId,
    currentIndex,
    totalDynasties,
    hasNext,
    hasPrev,
    isAutoPlaying,
    setCurrentDynasty,
    goToNext,
    goToPrev,
    goToFirst,
    goToLast,
    toggleAutoPlay,
    getDynastyColor,
  };
};

export const useDynastyTimeline = () => {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const totalDuration = useMemo(() => {
    return dynasties.reduce((acc, d) => acc + d.duration, 0);
  }, []);

  const getDynastyPosition = useCallback((index: number) => {
    if (index < 0 || index >= dynasties.length) return 0;
    let position = 0;
    for (let i = 0; i < index; i++) {
      position += (dynasties[i].duration / totalDuration) * 100;
    }
    return position;
  }, [totalDuration]);

  const getDynastyWidth = useCallback((index: number) => {
    if (index < 0 || index >= dynasties.length) return 0;
    return (dynasties[index].duration / totalDuration) * 100;
  }, [totalDuration]);

  return {
    dynasties,
    activeIndex,
    hoveredIndex,
    totalDuration,
    setActiveIndex,
    setHoveredIndex,
    getDynastyPosition,
    getDynastyWidth,
  };
};

export const formatYear = (year: number): string => {
  if (year < 0) {
    return `公元前${Math.abs(year)}年`;
  }
  return `公元${year}年`;
};
