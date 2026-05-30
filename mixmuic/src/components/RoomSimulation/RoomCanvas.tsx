import { useRef, useCallback } from 'react';
import { useCanvasAnimation } from '@/hooks/useCanvasAnimation';
import { useReverbSimulation } from '@/hooks/useReverbSimulation';
import { useAppStore } from '@/store/useAppStore';
import { MATERIAL_PRESETS } from '@/utils/materialPresets';
import { lerp } from '@/utils/audioMath';

interface RoomCanvasProps {
  height?: number;
}

export const RoomCanvas = ({ height = 280 }: RoomCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const {
    roomDimensions,
    sourcePosition,
    listenerPosition,
    soundWaves,
    reflectionRays,
  } = useReverbSimulation();
  
  const { roomParams, isPlaying } = useAppStore();
  
  const drawRoom = useCallback((
    ctx: CanvasRenderingContext2D,
    time: number,
    deltaTime: number
  ) => {
    const canvas = ctx.canvas;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width;
    const canvasHeight = rect.height;
    
    ctx.clearRect(0, 0, width, canvasHeight);
    
    const padding = 30;
    const scaleX = (width - padding * 2) / roomDimensions.width;
    const scaleY = (canvasHeight - padding * 2) / roomDimensions.height;
    const scale = Math.min(scaleX, scaleY);
    
    const offsetX = (width - roomDimensions.width * scale) / 2;
    const offsetY = (canvasHeight - roomDimensions.height * scale) / 2;
    
    const toCanvasX = (x: number) => offsetX + x * scale;
    const toCanvasY = (y: number) => offsetY + y * scale;
    
    const bgGrad = ctx.createRadialGradient(
      width / 2, canvasHeight / 2, 0,
      width / 2, canvasHeight / 2, Math.max(width, canvasHeight) / 2
    );
    bgGrad.addColorStop(0, 'rgba(30, 30, 60, 0.3)');
    bgGrad.addColorStop(1, 'rgba(10, 10, 25, 0.1)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, canvasHeight);
    
    const material = MATERIAL_PRESETS[roomParams.wallMaterial];
    
    ctx.shadowColor = material.color;
    ctx.shadowBlur = 15;
    ctx.strokeStyle = material.color;
    ctx.lineWidth = 4;
    ctx.strokeRect(
      toCanvasX(0),
      toCanvasY(0),
      roomDimensions.width * scale,
      roomDimensions.height * scale
    );
    ctx.shadowBlur = 0;
    
    ctx.strokeStyle = `${material.color}33`;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(
      toCanvasX(0) - 6,
      toCanvasY(0) - 6,
      roomDimensions.width * scale + 12,
      roomDimensions.height * scale + 12
    );
    ctx.setLineDash([]);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.fillRect(
      toCanvasX(0),
      toCanvasY(0),
      roomDimensions.width * scale,
      roomDimensions.height * scale
    );
    
    soundWaves.forEach(wave => {
      const x = toCanvasX(wave.x);
      const y = toCanvasY(wave.y);
      const radius = wave.radius * scale;
      
      const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
      grad.addColorStop(0, `rgba(0, 212, 255, 0)`);
      grad.addColorStop(0.7, `rgba(0, 212, 255, ${0.3 * wave.opacity})`);
      grad.addColorStop(0.85, `rgba(157, 78, 221, ${0.5 * wave.opacity})`);
      grad.addColorStop(1, `rgba(157, 78, 221, 0)`);
      
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3 * wave.amplitude;
      ctx.stroke();
      
      for (let i = 1; i <= 2; i++) {
        const innerRadius = radius - i * 15;
        if (innerRadius > 0) {
          ctx.beginPath();
          ctx.arc(x, y, innerRadius, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 212, 255, ${0.15 * wave.opacity * (1 - i * 0.3)})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      }
    });
    
    reflectionRays.forEach(ray => {
      const startX = toCanvasX(ray.startX);
      const startY = toCanvasY(ray.startY);
      const endX = toCanvasX(ray.endX);
      const endY = toCanvasY(ray.endY);
      
      const currentX = lerp(startX, endX, ray.progress);
      const currentY = lerp(startY, endY, ray.progress);
      
      const grad = ctx.createLinearGradient(startX, startY, currentX, currentY);
      grad.addColorStop(0, `${ray.color}00`);
      grad.addColorStop(0.5, `${ray.color}${Math.floor(ray.opacity * 255).toString(16).padStart(2, '0')}`);
      grad.addColorStop(1, `${ray.color}${Math.floor(ray.opacity * 150).toString(16).padStart(2, '0')}`);
      
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(currentX, currentY);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.stroke();
      
      if (ray.progress > 0.05) {
        ctx.beginPath();
        ctx.arc(currentX, currentY, 4, 0, Math.PI * 2);
        ctx.fillStyle = ray.color;
        ctx.shadowColor = ray.color;
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });
    
    const sourceX = toCanvasX(sourcePosition.x);
    const sourceY = toCanvasY(sourcePosition.y);
    
    if (isPlaying) {
      for (let i = 0; i < 3; i++) {
        const pulseRadius = 10 + i * 8 + Math.sin(time * 3 + i) * 3;
        ctx.beginPath();
        ctx.arc(sourceX, sourceY, pulseRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 212, 255, ${0.3 - i * 0.08})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    
    ctx.beginPath();
    ctx.arc(sourceX, sourceY, 12, 0, Math.PI * 2);
    const sourceGrad = ctx.createRadialGradient(sourceX, sourceY, 0, sourceX, sourceY, 12);
    sourceGrad.addColorStop(0, '#ffffff');
    sourceGrad.addColorStop(0.3, '#00d4ff');
    sourceGrad.addColorStop(1, '#0088aa');
    ctx.fillStyle = sourceGrad;
    ctx.shadowColor = '#00d4ff';
    ctx.shadowBlur = isPlaying ? 20 : 10;
    ctx.fill();
    ctx.shadowBlur = 0;
    
    ctx.beginPath();
    ctx.arc(sourceX, sourceY, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    
    ctx.fillStyle = '#00d4ff';
    ctx.font = 'bold 10px Space Grotesk';
    ctx.textAlign = 'center';
    ctx.fillText('声源', sourceX, sourceY - 20);
    
    const listenerX = toCanvasX(listenerPosition.x);
    const listenerY = toCanvasY(listenerPosition.y);
    
    ctx.beginPath();
    ctx.arc(listenerX, listenerY, 12, 0, Math.PI * 2);
    const listenerGrad = ctx.createRadialGradient(listenerX, listenerY, 0, listenerX, listenerY, 12);
    listenerGrad.addColorStop(0, '#ffffff');
    listenerGrad.addColorStop(0.3, '#9d4edd');
    listenerGrad.addColorStop(1, '#6b2fa0');
    ctx.fillStyle = listenerGrad;
    ctx.shadowColor = '#9d4edd';
    ctx.shadowBlur = 15;
    ctx.fill();
    ctx.shadowBlur = 0;
    
    ctx.beginPath();
    ctx.moveTo(listenerX - 6, listenerY);
    ctx.lineTo(listenerX + 6, listenerY - 4);
    ctx.lineTo(listenerX + 6, listenerY + 4);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    
    ctx.fillStyle = '#9d4edd';
    ctx.font = 'bold 10px Space Grotesk';
    ctx.textAlign = 'center';
    ctx.fillText('听者', listenerX, listenerY - 20);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.font = '9px JetBrains Mono';
    ctx.textAlign = 'left';
    ctx.fillText(`房间尺寸: ${roomDimensions.width.toFixed(0)} × ${roomDimensions.height.toFixed(0)}`, padding, 15);
    
    ctx.fillStyle = material.color;
    ctx.textAlign = 'right';
    ctx.fillText(`墙壁材质: ${material.nameZh}`, width - padding, 15);
    
    const sizeIndicator = (roomParams.roomSize / 10) * 100;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.textAlign = 'left';
    ctx.fillText(`房间大小: ${sizeIndicator.toFixed(0)}%`, padding, canvasHeight - 8);
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.textAlign = 'right';
    ctx.fillText(`声速: 343 m/s`, width - padding, canvasHeight - 8);
    
  }, [roomDimensions, sourcePosition, listenerPosition, soundWaves, reflectionRays, roomParams, isPlaying]);
  
  useCanvasAnimation(canvasRef, drawRoom, {
    enabled: true,
    maxFps: 60,
  });
  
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

export default RoomCanvas;
