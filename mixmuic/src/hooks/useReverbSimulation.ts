import { useEffect, useRef, useMemo, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { generateEarlyReflections } from '@/utils/reverbAlgorithms';
import { lerp } from '@/utils/audioMath';
import { SoundWave, ReflectionRay, Reflection } from '@/types/audio';
import { MATERIAL_PRESETS } from '@/utils/materialPresets';

interface CachedReflection {
  path: { x: number; y: number }[];
  distance: number;
  time: number;
  segmentRatios: number[];
}

export const useReverbSimulation = () => {
  const {
    roomParams,
    sampleRate,
    isPlaying,
    setAnimationTime,
    showDirectSound,
    showEarlyReflections,
  } = useAppStore();
  
  const animationTimeRef = useRef(0);
  
  const roomDimensions = useMemo(() => {
    const baseSize = 100 + roomParams.roomSize * 40;
    return {
      width: baseSize * 1.5,
      height: baseSize,
    };
  }, [roomParams.roomSize]);
  
  const sourcePosition = useMemo(() => ({
    x: roomDimensions.width * 0.3,
    y: roomDimensions.height * 0.4,
  }), [roomDimensions]);
  
  const listenerPosition = useMemo(() => ({
    x: roomDimensions.width * 0.7,
    y: roomDimensions.height * 0.6,
  }), [roomDimensions]);
  
  const earlyReflections = useMemo(() => {
    return generateEarlyReflections(roomParams, sampleRate)
      .filter((r: Reflection) => r.order <= 1)
      .slice(0, 6);
  }, [roomParams, sampleRate]);
  
  const directSoundPath = useMemo(() => {
    const dx = listenerPosition.x - sourcePosition.x;
    const dy = listenerPosition.y - sourcePosition.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const time = distance / 343;
    return { distance, time, angle: Math.atan2(dy, dx) };
  }, [sourcePosition, listenerPosition]);
  
  const calculateSimpleReflection = useCallback((angle: number, order: number): CachedReflection | null => {
    if (order > 1) return null;
    
    const paths: { x: number; y: number }[] = [{ ...sourcePosition }];
    let currentX = sourcePosition.x;
    let currentY = sourcePosition.y;
    let currentAngle = angle;
    
    for (let i = 0; i < order; i++) {
      const dx = Math.cos(currentAngle);
      const dy = Math.sin(currentAngle);
      
      let minT = Infinity;
      let hitX = 0, hitY = 0, nX = 0, nY = 0;
      
      if (dx !== 0) {
        const tLeft = -currentX / dx;
        const tRight = (roomDimensions.width - currentX) / dx;
        if (tLeft > 0.01 && tLeft < minT) {
          minT = tLeft; hitX = 0; hitY = currentY + dy * tLeft; nX = 1; nY = 0;
        }
        if (tRight > 0.01 && tRight < minT) {
          minT = tRight; hitX = roomDimensions.width; hitY = currentY + dy * tRight; nX = -1; nY = 0;
        }
      }
      
      if (dy !== 0) {
        const tTop = -currentY / dy;
        const tBottom = (roomDimensions.height - currentY) / dy;
        if (tTop > 0.01 && tTop < minT) {
          minT = tTop; hitX = currentX + dx * tTop; hitY = 0; nX = 0; nY = 1;
        }
        if (tBottom > 0.01 && tBottom < minT) {
          minT = tBottom; hitX = currentX + dx * tBottom; hitY = roomDimensions.height; nX = 0; nY = -1;
        }
      }
      
      if (minT === Infinity) break;
      
      paths.push({ x: hitX, y: hitY });
      
      const dot = dx * nX + dy * nY;
      currentAngle = Math.atan2(dy - 2 * dot * nY, dx - 2 * dot * nX);
      currentX = hitX;
      currentY = hitY;
    }
    
    paths.push({ ...listenerPosition });
    
    let totalDistance = 0;
    const segmentRatios: number[] = [0];
    
    for (let i = 1; i < paths.length; i++) {
      const d = Math.sqrt(
        Math.pow(paths[i].x - paths[i-1].x, 2) +
        Math.pow(paths[i].y - paths[i-1].y, 2)
      );
      totalDistance += d;
      segmentRatios.push(totalDistance);
    }
    
    for (let i = 0; i < segmentRatios.length && totalDistance > 0; i++) {
      segmentRatios[i] /= totalDistance;
    }
    
    return {
      path: paths,
      distance: totalDistance,
      time: totalDistance / 343,
      segmentRatios,
    };
  }, [sourcePosition, listenerPosition, roomDimensions]);
  
  const cachedReflections = useMemo(() => {
    const cache = new Map<string, CachedReflection | null>();
    earlyReflections.forEach((r: Reflection) => {
      const key = `${r.angle.toFixed(3)}_${r.order}`;
      cache.set(key, calculateSimpleReflection(r.angle, r.order));
    });
    return cache;
  }, [earlyReflections, calculateSimpleReflection]);
  
  const soundWaves = useMemo((): SoundWave[] => {
    if (!isPlaying) return [];
    
    const waves: SoundWave[] = [];
    const cycleTime = Math.min(roomParams.decayTime, 3) * 1.2;
    const localTime = animationTimeRef.current % cycleTime;
    
    const directWaveRadius = localTime * 343;
    if (showDirectSound && directWaveRadius > 0) {
      waves.push({
        x: sourcePosition.x,
        y: sourcePosition.y,
        radius: directWaveRadius,
        maxRadius: Math.max(roomDimensions.width, roomDimensions.height) * 2,
        opacity: Math.max(0, 1 - directWaveRadius / (roomDimensions.width * 1.5)),
        amplitude: 1,
      });
    }
    
    return waves;
  }, [isPlaying, roomParams.decayTime, sourcePosition, roomDimensions, showDirectSound]);
  
  const reflectionRays = useMemo((): ReflectionRay[] => {
    if (!isPlaying) return [];
    
    const rays: ReflectionRay[] = [];
    const cycleTime = Math.min(roomParams.decayTime, 3) * 1.2;
    const localTime = animationTimeRef.current % cycleTime;
    const materialColor = MATERIAL_PRESETS[roomParams.wallMaterial].color;
    
    if (showDirectSound) {
      const directProgress = localTime / directSoundPath.time;
      if (directProgress <= 1 && directProgress >= 0) {
        rays.push({
          startX: sourcePosition.x,
          startY: sourcePosition.y,
          endX: listenerPosition.x,
          endY: listenerPosition.y,
          opacity: 1,
          color: '#00d4ff',
          progress: Math.min(1, directProgress),
        });
      }
    }
    
    if (showEarlyReflections) {
      earlyReflections.forEach((reflection: Reflection) => {
        const key = `${reflection.angle.toFixed(3)}_${reflection.order}`;
        const pathInfo = cachedReflections.get(key);
        if (!pathInfo) return;
        
        const rayProgress = localTime / pathInfo.time;
        if (rayProgress > 1 || rayProgress < 0) return;
        
        for (let i = 0; i < pathInfo.path.length - 1; i++) {
          const segStartRatio = pathInfo.segmentRatios[i];
          const segEndRatio = pathInfo.segmentRatios[i + 1];
          
          if (rayProgress >= segStartRatio && rayProgress <= segEndRatio) {
            const segLength = segEndRatio - segStartRatio;
            const localProgress = segLength > 0 
              ? Math.min(1, Math.max(0, (rayProgress - segStartRatio) / segLength))
              : 0;
            
            rays.push({
              startX: pathInfo.path[i].x,
              startY: pathInfo.path[i].y,
              endX: pathInfo.path[i + 1].x,
              endY: pathInfo.path[i + 1].y,
              opacity: reflection.amplitude * 0.7,
              color: materialColor,
              progress: localProgress,
            });
          }
        }
      });
    }
    
    return rays;
  }, [isPlaying, roomParams, sourcePosition, listenerPosition, showDirectSound, showEarlyReflections, directSoundPath, earlyReflections, cachedReflections]);
  
  useEffect(() => {
    if (!isPlaying) return;
    
    let animationId: number;
    let lastTime = performance.now();
    
    const animate = (currentTime: number) => {
      const deltaTime = (currentTime - lastTime) / 1000;
      lastTime = currentTime;
      
      animationTimeRef.current += deltaTime;
      setAnimationTime(animationTimeRef.current);
      
      animationId = requestAnimationFrame(animate);
    };
    
    animationId = requestAnimationFrame(animate);
    
    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [isPlaying, setAnimationTime]);
  
  return {
    earlyReflections,
    roomDimensions,
    sourcePosition,
    listenerPosition,
    directSoundPath,
    soundWaves,
    reflectionRays,
  };
};

export default useReverbSimulation;
