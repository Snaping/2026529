import { useEffect, useCallback, useRef } from 'react';
import { usePhotosynthesisStore } from '../store/usePhotosynthesisStore';

export const usePhotosynthesis = () => {
  const {
    animation,
    updateLevels,
    addOxygenDataPoint,
    setTimeOfDay,
  } = usePhotosynthesisStore();

  const dataTimerRef = useRef<number>();
  const autoDayNightRef = useRef<boolean>(false);
  const dayNightTimerRef = useRef<number>();

  const updateData = useCallback(() => {
    const { timeOfDay, speed, isPlaying } = animation;
    if (!isPlaying) return;

    const oxygenChange = timeOfDay === 'day' ? 0.02 * speed : -0.01 * speed;
    const co2Change = timeOfDay === 'day' ? -0.001 * speed : 0.0005 * speed;
    const glucoseChange = timeOfDay === 'day' ? 0.015 * speed : 0;
    const atpChange = timeOfDay === 'day' ? 0.01 * speed : -0.005 * speed;

    const newOxygen = Math.min(25, Math.max(19, animation.oxygenLevel + oxygenChange));
    const newCO2 = Math.min(0.06, Math.max(0.02, animation.co2Level + co2Change));
    const newGlucose = Math.min(100, Math.max(0, animation.glucoseLevel + glucoseChange));
    const newATP = Math.min(100, Math.max(0, animation.atpLevel + atpChange));

    updateLevels({
      oxygenLevel: newOxygen,
      co2Level: newCO2,
      glucoseLevel: newGlucose,
      atpLevel: newATP,
    });

    addOxygenDataPoint({
      time: Date.now(),
      level: newOxygen,
    });
  }, [animation, updateLevels, addOxygenDataPoint]);

  useEffect(() => {
    dataTimerRef.current = window.setInterval(updateData, 500);
    return () => {
      if (dataTimerRef.current) {
        clearInterval(dataTimerRef.current);
      }
    };
  }, [updateData]);

  const toggleAutoDayNight = useCallback(() => {
    autoDayNightRef.current = !autoDayNightRef.current;
    
    if (autoDayNightRef.current) {
      dayNightTimerRef.current = window.setInterval(() => {
        setTimeOfDay(animation.timeOfDay === 'day' ? 'night' : 'day');
      }, 15000);
    } else {
      if (dayNightTimerRef.current) {
        clearInterval(dayNightTimerRef.current);
      }
    }
  }, [animation.timeOfDay, setTimeOfDay]);

  const resetData = useCallback(() => {
    updateLevels({
      oxygenLevel: 21,
      co2Level: 0.04,
      glucoseLevel: 0,
      atpLevel: 0,
    });
  }, [updateLevels]);

  return {
    updateData,
    toggleAutoDayNight,
    resetData,
    isAutoDayNight: autoDayNightRef.current,
  };
};
