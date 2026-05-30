import { useRef, useCallback, useEffect, useMemo } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { FREQUENCY_BANDS } from '@/types/audio';
import { linToDb, smoothValue } from '@/utils/audioMath';

interface SpectrumBarsProps {
  height?: number;
}

export const SpectrumBars = ({ height = 180 }: SpectrumBarsProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const smoothedDryRef = useRef<number[]>([]);
  const smoothedWetRef = useRef<number[]>([]);
  const needsRedrawRef = useRef(true);
  const animationRef = useRef<number>();
  
  const { drySpectrum, wetSpectrum, sampleRate, roomParams } = useAppStore();
  
  const displayBands = useMemo(() => {
    return FREQUENCY_BANDS.filter(b => b.freq <= sampleRate / 2);
  }, [sampleRate]);
  
  const getBandMagnitude = useCallback((spectrum: Float32Array | null, freq: number) => {
    if (!spectrum || spectrum.length === 0) return 0;
    
    const fftSize = spectrum.length * 2;
    const binIndex = Math.round((freq / sampleRate) * fftSize);
    
    if (binIndex >= 0 && binIndex < spectrum.length) {
      return spectrum[binIndex];
    }
    return 0;
  }, [sampleRate]);
  
  const drawSpectrum = useCallback(() => {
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
    
    if (!drySpectrum || !wetSpectrum) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '14px Space Grotesk';
      ctx.textAlign = 'center';
      ctx.fillText('初始化频谱分析...', width / 2, canvasHeight / 2);
      return;
    }
    
    const numBands = displayBands.length;
    const padding = 20;
    const barGap = 8;
    const totalBarWidth = (width - padding * 2 - barGap * (numBands * 2 - 1)) / (numBands * 2);
    const barWidth = Math.max(4, totalBarWidth);
    const maxDb = 0;
    const minDb = -60;
    const dbRange = maxDb - minDb;
    
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    
    for (let i = 0; i <= 6; i++) {
      const db = maxDb - (i / 6) * dbRange;
      const y = padding + (i / 6) * (canvasHeight - padding * 2 - 30);
      ctx.beginPath();
      ctx.moveTo(padding, y);
      ctx.lineTo(width - padding, y);
      ctx.stroke();
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '9px JetBrains Mono';
      ctx.textAlign = 'right';
      ctx.fillText(`${db.toFixed(0)}dB`, padding - 5, y + 3);
    }
    
    if (smoothedDryRef.current.length !== numBands) {
      smoothedDryRef.current = new Array(numBands).fill(0);
      smoothedWetRef.current = new Array(numBands).fill(0);
    }
    
    const smoothing = 0.7;
    
    displayBands.forEach((band, i) => {
      const dryMag = getBandMagnitude(drySpectrum, band.freq);
      const wetMag = getBandMagnitude(wetSpectrum, band.freq);
      
      const dryDb = Math.max(minDb, linToDb(dryMag));
      const wetDb = Math.max(minDb, linToDb(wetMag));
      
      smoothedDryRef.current[i] = smoothValue(smoothedDryRef.current[i], dryDb, smoothing);
      smoothedWetRef.current[i] = smoothValue(smoothedWetRef.current[i], wetDb, smoothing);
    });
    
    const mix = roomParams.wetDryMix / 100;
    const dryGain = Math.cos(mix * Math.PI * 0.5);
    const wetGain = Math.sin(mix * Math.PI * 0.5);
    
    displayBands.forEach((band, i) => {
      const groupX = padding + i * (barWidth * 2 + barGap * 2);
      const dryX = groupX;
      const wetX = groupX + barWidth + barGap;
      
      const dryDb = smoothedDryRef.current[i];
      const wetDb = smoothedWetRef.current[i];
      
      const dryHeight = Math.max(2, ((dryDb - minDb) / dbRange) * (canvasHeight - padding * 2 - 30) * dryGain);
      const wetHeight = Math.max(2, ((wetDb - minDb) / dbRange) * (canvasHeight - padding * 2 - 30) * wetGain);
      
      const dryY = canvasHeight - padding - 30 - dryHeight;
      const wetY = canvasHeight - padding - 30 - wetHeight;
      
      const dryGrad = ctx.createLinearGradient(dryX, dryY, dryX, canvasHeight - padding - 30);
      dryGrad.addColorStop(0, 'rgba(0, 212, 255, 0.9)');
      dryGrad.addColorStop(0.5, 'rgba(0, 212, 255, 0.6)');
      dryGrad.addColorStop(1, 'rgba(0, 212, 255, 0.2)');
      
      ctx.fillStyle = dryGrad;
      ctx.fillRect(dryX, dryY, barWidth, dryHeight);
      
      ctx.shadowColor = 'rgba(0, 212, 255, 0.8)';
      ctx.shadowBlur = 8;
      ctx.fillRect(dryX, dryY, barWidth, 2);
      ctx.shadowBlur = 0;
      
      const wetGrad = ctx.createLinearGradient(wetX, wetY, wetX, canvasHeight - padding - 30);
      wetGrad.addColorStop(0, 'rgba(157, 78, 221, 0.9)');
      wetGrad.addColorStop(0.5, 'rgba(157, 78, 221, 0.6)');
      wetGrad.addColorStop(1, 'rgba(157, 78, 221, 0.2)');
      
      ctx.fillStyle = wetGrad;
      ctx.fillRect(wetX, wetY, barWidth, wetHeight);
      
      ctx.shadowColor = 'rgba(157, 78, 221, 0.8)';
      ctx.shadowBlur = 8;
      ctx.fillRect(wetX, wetY, barWidth, 2);
      ctx.shadowBlur = 0;
      
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.font = '8px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.fillText(band.label, groupX + barWidth + barGap / 2, canvasHeight - padding - 10);
    });
    
    const legendY = 15;
    ctx.fillStyle = '#00d4ff';
    ctx.fillRect(padding, legendY - 6, 12, 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.font = '10px Space Grotesk';
    ctx.textAlign = 'left';
    ctx.fillText('干信号 (Dry)', padding + 16, legendY + 4);
    
    ctx.fillStyle = '#9d4edd';
    ctx.fillRect(padding + 100, legendY - 6, 12, 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillText('湿信号 (Wet)', padding + 116, legendY + 4);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.textAlign = 'right';
    ctx.fillText(`干湿比: ${roomParams.wetDryMix}%`, width - padding, legendY + 4);
    
  }, [drySpectrum, wetSpectrum, displayBands, getBandMagnitude, roomParams]);
  
  const animate = useCallback(() => {
    if (needsRedrawRef.current) {
      drawSpectrum();
      needsRedrawRef.current = false;
    }
    animationRef.current = requestAnimationFrame(animate);
  }, [drawSpectrum]);
  
  useEffect(() => {
    needsRedrawRef.current = true;
  }, [drySpectrum, wetSpectrum, roomParams]);
  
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

export default SpectrumBars;
