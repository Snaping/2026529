import { useRef, useCallback, useEffect, useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { FREQUENCY_BANDS } from '@/types/audio';
import { smoothValue } from '@/utils/audioMath';

interface FrequencyCurveProps {
  height?: number;
}

export const FrequencyCurve = ({ height = 120 }: FrequencyCurveProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smoothedResponseRef = useRef<number[]>([]);
  const needsRedrawRef = useRef(true);
  const animationRef = useRef<number>();
  
  const { frequencyResponse, roomParams } = useAppStore();
  
  const displayFreqs = useMemo(() => {
    return FREQUENCY_BANDS.map(b => b.freq);
  }, []);
  
  const drawCurve = useCallback(() => {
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
    
    const padding = { left: 30, right: 20, top: 15, bottom: 25 };
    const plotWidth = width - padding.left - padding.right;
    const plotHeight = canvasHeight - padding.top - padding.bottom;
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 5; i++) {
      const y = padding.top + (i / 5) * plotHeight;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
      
      const db = 20 - i * 15;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '9px JetBrains Mono';
      ctx.textAlign = 'right';
      ctx.fillText(`${db}dB`, padding.left - 5, y + 3);
    }
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.setLineDash([3, 3]);
    
    displayFreqs.forEach((freq, i) => {
      const x = padding.left + (i / (displayFreqs.length - 1)) * plotWidth;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, canvasHeight - padding.bottom);
      ctx.stroke();
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.font = '8px JetBrains Mono';
      ctx.textAlign = 'center';
      
      const band = FREQUENCY_BANDS.find(b => b.freq === freq);
      ctx.fillText(band?.label || `${freq}Hz`, x, canvasHeight - padding.bottom + 15);
    });
    
    ctx.setLineDash([]);
    
    if (!frequencyResponse || frequencyResponse.length === 0) {
      return;
    }
    
    if (smoothedResponseRef.current.length !== frequencyResponse.length) {
      smoothedResponseRef.current = new Array(frequencyResponse.length).fill(0);
    }
    
    const smoothing = 0.85;
    frequencyResponse.forEach((point, i) => {
      smoothedResponseRef.current[i] = smoothValue(
        smoothedResponseRef.current[i],
        point.db,
        smoothing
      );
    });
    
    const maxDb = 20;
    const minDb = -40;
    const dbRange = maxDb - minDb;
    
    const areaGrad = ctx.createLinearGradient(0, padding.top, 0, canvasHeight - padding.bottom);
    areaGrad.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
    areaGrad.addColorStop(0.5, 'rgba(157, 78, 221, 0.2)');
    areaGrad.addColorStop(1, 'rgba(157, 78, 221, 0)');
    
    ctx.beginPath();
    ctx.moveTo(padding.left, canvasHeight - padding.bottom);
    
    frequencyResponse.forEach((point, i) => {
      const x = padding.left + (i / (frequencyResponse.length - 1)) * plotWidth;
      const normDb = Math.max(0, Math.min(1, (smoothedResponseRef.current[i] - minDb) / dbRange));
      const y = canvasHeight - padding.bottom - normDb * plotHeight;
      
      if (i === 0) {
        ctx.lineTo(x, y);
      } else {
        const prevX = padding.left + ((i - 1) / (frequencyResponse.length - 1)) * plotWidth;
        const prevNormDb = Math.max(0, Math.min(1, (smoothedResponseRef.current[i - 1] - minDb) / dbRange));
        const prevY = canvasHeight - padding.bottom - prevNormDb * plotHeight;
        
        const cpX = (prevX + x) / 2;
        ctx.bezierCurveTo(cpX, prevY, cpX, y, x, y);
      }
    });
    
    ctx.lineTo(width - padding.right, canvasHeight - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = areaGrad;
    ctx.fill();
    
    ctx.beginPath();
    
    const lineGrad = ctx.createLinearGradient(padding.left, 0, width - padding.right, 0);
    lineGrad.addColorStop(0, '#00d4ff');
    lineGrad.addColorStop(0.5, '#9d4edd');
    lineGrad.addColorStop(1, '#ff2e9e');
    
    frequencyResponse.forEach((point, i) => {
      const x = padding.left + (i / (frequencyResponse.length - 1)) * plotWidth;
      const normDb = Math.max(0, Math.min(1, (smoothedResponseRef.current[i] - minDb) / dbRange));
      const y = canvasHeight - padding.bottom - normDb * plotHeight;
      
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        const prevX = padding.left + ((i - 1) / (frequencyResponse.length - 1)) * plotWidth;
        const prevNormDb = Math.max(0, Math.min(1, (smoothedResponseRef.current[i - 1] - minDb) / dbRange));
        const prevY = canvasHeight - padding.bottom - prevNormDb * plotHeight;
        
        const cpX = (prevX + x) / 2;
        ctx.bezierCurveTo(cpX, prevY, cpX, y, x, y);
      }
    });
    
    ctx.strokeStyle = lineGrad;
    ctx.lineWidth = 2.5;
    ctx.stroke();
    
    frequencyResponse.forEach((point, i) => {
      const x = padding.left + (i / (frequencyResponse.length - 1)) * plotWidth;
      const normDb = Math.max(0, Math.min(1, (smoothedResponseRef.current[i] - minDb) / dbRange));
      const y = canvasHeight - padding.bottom - normDb * plotHeight;
      
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = '#00d4ff';
      ctx.shadowBlur = 6;
      ctx.fill();
      ctx.shadowBlur = 0;
    });
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.font = '10px Space Grotesk';
    ctx.textAlign = 'left';
    ctx.fillText('频率响应曲线', padding.left, 10);
    
  }, [frequencyResponse, displayFreqs, roomParams]);
  
  const animate = useCallback(() => {
    if (needsRedrawRef.current) {
      drawCurve();
      needsRedrawRef.current = false;
    }
    animationRef.current = requestAnimationFrame(animate);
  }, [drawCurve]);
  
  useEffect(() => {
    needsRedrawRef.current = true;
  }, [frequencyResponse]);
  
  useEffect(() => {
    animationRef.current = requestAnimationFrame(animate);
    
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [animate]);
  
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

export default FrequencyCurve;
