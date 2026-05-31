import { useEffect, useRef } from "react";
import { useAtmosphereStore } from "@/store/useAtmosphereStore";
import { MAX_ALTITUDE } from "@/data/atmosphereData";

export function useAnimationControl() {
  const { isPlaying, speed, currentAltitude, setCurrentAltitude } =
    useAtmosphereStore();
  const animationRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
    if (!isPlaying) {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
      return;
    }

    const animate = (timestamp: number) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = timestamp;
      }

      const deltaTime = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      const altitudeIncrement = deltaTime * speed * 30;
      let newAltitude = currentAltitude + altitudeIncrement;

      if (newAltitude > MAX_ALTITUDE) {
        newAltitude = 0;
      }

      setCurrentAltitude(newAltitude);
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, speed, currentAltitude, setCurrentAltitude]);

  return null;
}
