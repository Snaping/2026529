import { useRef, useCallback, useEffect, useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { smoothValue } from '@/utils/audioMath';

interface WaveformCanvasProps {
  height?: number;
}

export const WaveformCanvas = ({ height = 200 }: WaveformCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smoothedIRRef = useRef<Float32Array | null>(null);
  const animationRef = useRef<number>();
  const needsRedrawRef = useRef(true);
  const playheadRef = useRef(-1);
  
  const {
    impulseResponse,
    sampleRate,
    roomParams,
    isPlaying,
    animationTime,
    showDirectSound,
    showEarlyReflections,
    showLateReverb,
  } = useAppStore();
  
  const visibleDuration = useMemo(() => {
    return Math.min(roomParams.decayTime * 1.2, 3);
  }, [roomParams.decayTime]);
  
  const drawStaticWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = rect.width;
    const canvasHeight = rect.height;
    
    canvas.width = width * dpr;
    canvas.height = canvasHeight * dpr;
    ctx.scale(dpr, dpr);
    
    ctx.clearRect(0, 0, width, canvasHeight);
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 10; i++) {
      const y = (canvasHeight / 10) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    
    if (!impulseResponse || impulseResponse.length === 0) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '14px Space Grotesk';
      ctx.textAlign = 'center';
      ctx.fillText('加载脉冲响应中...', width / 2, canvasHeight / 2);
      return;
    }
    
    if (!smoothedIRRef.current || smoothedIRRef.current.length !== impulseResponse.length) {
      smoothedIRRef.current = new Float32Array(impulseResponse.length);
    }
    
    const smoothing = 0.85;
    for (let i = 0; i < impulseResponse.length; i++) {
      smoothedIRRef.current[i] = smoothValue(
        smoothedIRRef.current[i],
        impulseResponse[i],
        smoothing
      );
    }
    
    const ir = smoothedIRRef.current;
    
    const preDelaySamples = Math.floor((roomParams.preDelay / 1000) * sampleRate);
    const earlyReflectionEnd = preDelaySamples + Math.floor(0.08 * sampleRate);
    const visibleSamples = Math.floor(visibleDuration * sampleRate);
    const displaySamples = Math.min(ir.length, visibleSamples);
    
    const centerY = canvasHeight / 2;
    const scaleY = (canvasHeight / 2 - 20);
    
    const directSoundSample = preDelaySamples;
    
    const drawRegion = (
      startSample: number,
      endSample: number,
      colorStops: { pos: number; color: string }[],
      enabled: boolean
    ) => {
      if (!enabled) return;
      
      const grad = ctx.createLinearGradient(0, 0, 0, canvasHeight);
      colorStops.forEach(stop => grad.addColorStop(stop.pos, stop.color));
      
      const downsample = Math.max(1, Math.floor(displaySamples / width));
      
      ctx.beginPath();
      ctx.moveTo(0, centerY);
      
      for (let x = 0; x < width; x++) {
        const sampleIdx = Math.floor((x / width) * displaySamples);
        if (sampleIdx < startSample || sampleIdx >= endSample) continue;
        
        let min = 0, max = 0;
        for (let j = 0; j < downsample && sampleIdx + j < displaySamples; j++) {
          const val = ir[sampleIdx + j] || 0;
          min = Math.min(min, val);
          max = Math.max(max, val);
        }
        
        ctx.lineTo(x, centerY - max * scaleY);
      }
      
      for (let x = width - 1; x >= 0; x--) {
        const sampleIdx = Math.floor((x / width) * displaySamples);
        if (sampleIdx < startSample || sampleIdx >= endSample) continue;
        
        let min = 0, max = 0;
        for (let j = 0; j < downsample && sampleIdx + j < displaySamples; j++) {
          const val = ir[sampleIdx + j] || 0;
          min = Math.min(min, val);
          max = Math.max(max, val);
        }
        
        ctx.lineTo(x, centerY - min * scaleY);
      }
      
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    };
    
    if (showDirectSound && directSoundSample < displaySamples) {
      drawRegion(directSoundSample, directSoundSample + 50, [
        { pos: 0, color: 'rgba(0, 212, 255, 0.7)' },
        { pos: 0.5, color: 'rgba(0, 212, 255, 0.25)' },
        { pos: 1, color: 'rgba(0, 212, 255, 0.7)' },
      ], true);
    }
    
    if (showEarlyReflections) {
      drawRegion(
        Math.max(directSoundSample + 50, preDelaySamples + 10),
        earlyReflectionEnd,
        [
          { pos: 0, color: 'rgba(255, 158, 0, 0.6)' },
          { pos: 0.5, color: 'rgba(255, 158, 0, 0.2)' },
          { pos: 1, color: 'rgba(255, 158, 0, 0.6)' },
        ],
        true
      );
    }
    
    if (showLateReverb) {
      drawRegion(earlyReflectionEnd, displaySamples, [
        { pos: 0, color: 'rgba(157, 78, 221, 0.5)' },
        { pos: 0.5, color: 'rgba(157, 78, 221, 0.15)' },
        { pos: 1, color: 'rgba(157, 78, 221, 0.5)' },
      ], true);
    }
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = '10px JetBrains Mono';
    ctx.textAlign = 'center';
    
    const timeMarks = 5;
    for (let i = 0; i <= timeMarks; i++) {
      const x = (i / timeMarks) * width;
      const time = (i / timeMarks) * visibleDuration;
      ctx.fillText(`${time.toFixed(1)}s`, x, canvasHeight - 5);
    }
    
    if (showDirectSound && directSoundSample < displaySamples) {
      const x = (directSoundSample / displaySamples) * width;
      ctx.fillStyle = '#00d4ff';
      ctx.font = 'bold 11px Space Grotesk';
      ctx.textAlign = 'left';
      ctx.fillText('直达声', x + 5, 15);
      
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.5)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, canvasHeight - 20);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    
    if (showEarlyReflections) {
      const x = (earlyReflectionEnd / displaySamples) * width;
      ctx.fillStyle = '#ff9e00';
      ctx.font = 'bold 11px Space Grotesk';
      ctx.textAlign = 'left';
      ctx.fillText('早期反射', Math.min(x + 5, width - 60), 15);
    }
    
    if (showLateReverb) {
      const x = ((earlyReflectionEnd + 100) / displaySamples) * width;
      ctx.fillStyle = '#9d4edd';
      ctx.font = 'bold 11px Space Grotesk';
      ctx.textAlign = 'left';
      ctx.fillText('后期混响', Math.min(x + 5, width - 60), 30);
    }
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    
  }, [impulseResponse, sampleRate, roomParams, visibleDuration, showDirectSound, showEarlyReflections, showLateReverb]);
  
  const drawPlayhead = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const canvasHeight = rect.height;
    
    const newPlayhead = isPlaying 
      ? ((animationTime % visibleDuration) / visibleDuration) * width
      : -1;
    
    if (Math.abs(newPlayhead - playheadRef.current) < 0.5 && !needsRedrawRef.current) {
      animationRef.current = requestAnimationFrame(drawPlayhead);
      return;
    }
    
    if (needsRedrawRef.current) {
      drawStaticWaveform();
      needsRedrawRef.current = false;
    }
    
    if (playheadRef.current >= 0 && playheadRef.current <= width) {
      ctx.clearRect(playheadRef.current - 4, 0, 8, canvasHeight);
      drawStaticWaveform();
    }
    
    playheadRef.current = newPlayhead;
    
    if (newPlayhead >= 0 && newPlayhead <= width) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(newPlayhead, 0);
      ctx.lineTo(newPlayhead, canvasHeight);
      ctx.stroke();
      
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(newPlayhead, canvasHeight - 10, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    
    animationRef.current = requestAnimationFrame(drawPlayhead);
  }, [isPlaying, animationTime, visibleDuration, drawStaticWaveform]);
  
  useEffect(() => {
    needsRedrawRef.current = true;
  }, [impulseResponse, roomParams, showDirectSound, showEarlyReflections, showLateReverb]);
  
  useEffect(() => {
    animationRef.current = requestAnimationFrame(drawPlayhead);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [drawPlayhead]);
  
  useEffect(() => {
    const handleResize = () => {
      needsRedrawRef.current = true;
    };
    
    let resizeTimeout: number;
    const debouncedResize = () => {
      clearTimeout(resizeTimeout);
      resizeTimeout = window.setTimeout(handleResize, 150);
    };
    
    window.addEventListener('resize', debouncedResize);
    return () => {
      window.removeEventListener('resize', debouncedResize);
      clearTimeout(resizeTimeout);
    };
  }, []);
  
  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: `${height}px`,
        display: 'block',
      }}
    />
  );
};

export default WaveformCanvas;
