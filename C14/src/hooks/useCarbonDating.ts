import { useState, useMemo } from 'react';
import {
  calculateRemainingRatio,
  calculateAge,
  calculateHalfLives,
  formatNumber,
  HALF_LIFE_C14,
} from '@/utils/carbonMath';

export function useCarbonDating() {
  const [selectedYears, setSelectedYears] = useState<number>(2000);
  const [inputRatio, setInputRatio] = useState<number>(50);

  const remainingRatio = useMemo(() => {
    return calculateRemainingRatio(selectedYears);
  }, [selectedYears]);

  const decayedRatio = useMemo(() => {
    return 100 - remainingRatio;
  }, [remainingRatio]);

  const halfLives = useMemo(() => {
    return calculateHalfLives(selectedYears);
  }, [selectedYears]);

  const calculatedAge = useMemo(() => {
    return calculateAge(inputRatio);
  }, [inputRatio]);

  const formattedYears = formatNumber(selectedYears, 0);
  const formattedRatio = formatNumber(remainingRatio, 2);
  const formattedDecayed = formatNumber(decayedRatio, 2);
  const formattedHalfLives = formatNumber(halfLives, 2);
  const formattedAge = isFinite(calculatedAge) ? formatNumber(calculatedAge, 0) : '> 60000';

  return {
    selectedYears,
    setSelectedYears,
    inputRatio,
    setInputRatio,
    remainingRatio,
    decayedRatio,
    halfLives,
    calculatedAge,
    formattedYears,
    formattedRatio,
    formattedDecayed,
    formattedHalfLives,
    formattedAge,
    HALF_LIFE_C14,
  };
}
