import { useEffect, useRef, useState } from 'react';
import GlassCard from '@/components/ui/GlassCard';
import GlowButton from '@/components/ui/GlowButton';
import { X, Play, Pause, RotateCcw } from 'lucide-react';

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: {
    icon: any;
    title: string;
    category: string;
    description: string;
    principle: string;
    color: string;
    stats: { value: string; label: string };
    details: string;
  } | null;
}

export default function ApplicationModal({ isOpen, onClose, application }: ApplicationModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [animationTime, setAnimationTime] = useState(0);
  const isPlayingRef = useRef(true);
  const timeRef = useRef(0);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    if (!isOpen || !application || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d')!;
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;

    const animate = () => {
      if (isPlayingRef.current) {
        timeRef.current += 0.02;
        setAnimationTime(timeRef.current);
      }

      ctx.clearRect(0, 0, width, height);
      drawBackground(ctx, width, height);

      switch (application.title) {
        case '电动机':
          drawMotorAnimation(ctx, centerX, centerY, timeRef.current);
          break;
        case '发电机':
          drawGeneratorAnimation(ctx, centerX, centerY, timeRef.current);
          break;
        case 'MRI核磁共振':
          drawMRIAnimation(ctx, centerX, centerY, timeRef.current, width, height);
          break;
        case '磁悬浮列车':
          drawMaglevAnimation(ctx, centerX, centerY, timeRef.current, width);
          break;
        case '扬声器':
          drawSpeakerAnimation(ctx, centerX, centerY, timeRef.current);
          break;
        case '磁存储技术':
          drawStorageAnimation(ctx, centerX, centerY, timeRef.current, width);
          break;
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [isOpen, application]);

  useEffect(() => {
    if (!isOpen) {
      timeRef.current = 0;
      setAnimationTime(0);
      setIsPlaying(true);
    }
  }, [isOpen]);

  const resetAnimation = () => {
    timeRef.current = 0;
    setAnimationTime(0);
  };

  if (!isOpen || !application) return null;

  const Icon = application.icon;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <GlassCard className="p-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className={`p-4 rounded-2xl bg-gradient-to-br ${application.color} text-white shadow-xl`}>
                <Icon className="w-10 h-10" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">{application.title}</h2>
                <span className="text-sm text-cyan-400">{application.category}</span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-slate-700/50 transition-colors text-slate-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="relative bg-slate-900/80 rounded-2xl overflow-hidden mb-6 aspect-video">
            <canvas
              ref={canvasRef}
              width={800}
              height={450}
              className="w-full h-full"
            />
            
            <div className="absolute bottom-4 left-4 flex gap-2">
              <GlowButton
                variant="secondary"
                size="sm"
                onClick={() => setIsPlaying(!isPlaying)}
              >
                {isPlaying ? <Pause className="w-4 h-4 mr-1" /> : <Play className="w-4 h-4 mr-1" />}
                {isPlaying ? '暂停' : '播放'}
              </GlowButton>
              <GlowButton
                variant="secondary"
                size="sm"
                onClick={resetAnimation}
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                重置
              </GlowButton>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-lg font-bold text-white mb-3">工作原理</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                {application.description}
              </p>
              <div className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 rounded-xl p-4 border border-cyan-500/20">
                <div className="text-xs text-slate-500 mb-1">核心公式</div>
                <div className="text-lg font-mono text-cyan-300">{application.principle}</div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-white mb-3">技术细节</h3>
              <p className="text-slate-400 text-sm leading-relaxed mb-4">
                {(application as any).details || '该技术利用磁场与电流或磁性材料的相互作用，实现能量转换或信息存储。'}
              </p>
              <div className="flex items-center gap-4">
                <div className="bg-slate-800/50 rounded-xl p-4 flex-1 text-center">
                  <div className="text-2xl font-bold text-white">{application.stats.value}</div>
                  <div className="text-xs text-slate-500">{application.stats.label}</div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <GlowButton onClick={onClose}>
              关闭演示
            </GlowButton>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}

function drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const gradient = ctx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, width / 2);
  gradient.addColorStop(0, 'rgba(15, 23, 42, 0.8)');
  gradient.addColorStop(1, 'rgba(2, 6, 23, 1)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.strokeStyle = 'rgba(6, 182, 212, 0.1)';
  ctx.lineWidth = 1;
  for (let i = 0; i < width; i += 50) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, height);
    ctx.stroke();
  }
  for (let i = 0; i < height; i += 50) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(width, i);
    ctx.stroke();
  }
}

function drawMotorAnimation(ctx: CanvasRenderingContext2D, cx: number, cy: number, time: number) {
  const rotorRadius = 80;
  const statorRadius = 120;
  
  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = 'rgba(59, 130, 246, 0.3)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2 + time * 0.5;
    ctx.beginPath();
    ctx.arc(Math.cos(angle) * statorRadius, Math.sin(angle) * statorRadius, 15, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.save();
  ctx.rotate(time * 2);
  
  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.moveTo(-10, -rotorRadius);
  ctx.lineTo(10, -rotorRadius);
  ctx.lineTo(5, 0);
  ctx.lineTo(-5, 0);
  ctx.closePath();
  ctx.fill();
  
  ctx.fillStyle = '#3b82f6';
  ctx.beginPath();
  ctx.moveTo(-10, rotorRadius);
  ctx.lineTo(10, rotorRadius);
  ctx.lineTo(5, 0);
  ctx.lineTo(-5, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();

  ctx.fillStyle = '#f97316';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -statorRadius - 25);
  ctx.fillStyle = '#3b82f6';
  ctx.fillText('S', 0, statorRadius + 40);

  const arrowAngle = time * 2 + Math.PI / 2;
  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 50, arrowAngle - 0.5, arrowAngle + 0.5);
  ctx.stroke();
  
  ctx.fillStyle = '#06b6d4';
  ctx.beginPath();
  ctx.moveTo(Math.cos(arrowAngle + 0.5) * 50, Math.sin(arrowAngle + 0.5) * 50);
  ctx.lineTo(Math.cos(arrowAngle + 0.3) * 60, Math.sin(arrowAngle + 0.3) * 60);
  ctx.lineTo(Math.cos(arrowAngle + 0.7) * 60, Math.sin(arrowAngle + 0.7) * 60);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.fillText('通电线圈在磁场中受力旋转', 0, 180);
  
  ctx.restore();
}

function drawGeneratorAnimation(ctx: CanvasRenderingContext2D, cx: number, cy: number, time: number) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.strokeStyle = '#3b82f6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-150, -80);
  ctx.lineTo(-150, 80);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(150, -80);
  ctx.lineTo(150, 80);
  ctx.stroke();

  ctx.fillStyle = 'rgba(59, 130, 246, 0.2)';
  for (let i = -3; i <= 3; i++) {
    ctx.fillRect(-145, -75 + i * 25, 290, 3);
  }

  ctx.fillStyle = '#f97316';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N极', -170, 0);
  ctx.fillStyle = '#3b82f6';
  ctx.fillText('S极', 170, 0);

  ctx.save();
  ctx.rotate(time * 1.5);
  
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.rect(-50, -20, 100, 40);
  ctx.stroke();

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-45, -15 + i * 7);
    ctx.lineTo(45, -15 + i * 7);
    ctx.stroke();
  }
  
  ctx.restore();

  const current = Math.sin(time * 3) * 30;
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -100);
  ctx.lineTo(0, -150);
  ctx.lineTo(200, -150);
  ctx.stroke();
  
  ctx.beginPath();
  ctx.moveTo(0, 100);
  ctx.lineTo(0, 150);
  ctx.lineTo(200, 150);
  ctx.stroke();

  ctx.fillStyle = '#10b981';
  ctx.fillRect(200, -150 - current / 2, 10, current);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.fillText('感应电流', 210, -160);
  ctx.fillText('线圈旋转切割磁感线', 0, 180);
  
  ctx.restore();
}

function drawMRIAnimation(ctx: CanvasRenderingContext2D, cx: number, cy: number, time: number, width: number, height: number) {
  ctx.save();
  ctx.translate(cx, cy);

  const gradient = ctx.createLinearGradient(-200, -120, 200, -120);
  gradient.addColorStop(0, '#3b82f6');
  gradient.addColorStop(0.5, '#6366f1');
  gradient.addColorStop(1, '#8b5cf6');
  
  ctx.fillStyle = gradient;
  ctx.fillRect(-150, -100, 300, 20);
  ctx.fillRect(-150, 80, 300, 20);
  ctx.fillRect(-150, -100, 20, 200);
  ctx.fillRect(130, -100, 20, 200);

  ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const yOffset = -60 + i * 20;
    ctx.beginPath();
    ctx.moveTo(-120, yOffset);
    
    for (let x = -120; x <= 120; x += 5) {
      const wave = Math.sin(x / 30 + time * 2 + i) * 5;
      ctx.lineTo(x, yOffset + wave);
    }
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(0, 0);
  ctx.fillStyle = '#fbbf24';
  
  for (let i = 0; i < 20; i++) {
    const angle = (i / 20) * Math.PI * 2 + time;
    const r = 40 + (i % 3) * 15;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r * 0.5;
    
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * 3 + i);
    
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(4, 8);
    ctx.lineTo(-4, 8);
    ctx.closePath();
    ctx.fill();
    
    ctx.restore();
  }
  ctx.restore();

  ctx.strokeStyle = '#06b6d4';
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.arc(0, 0, 55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const rfPulse = Math.sin(time * 10) > 0.8;
  if (rfPulse) {
    ctx.fillStyle = 'rgba(236, 72, 153, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 80, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('静磁场 B₀', 0, -115);
  ctx.fillText('氢原子核进动', 0, 120);
  ctx.fillText('RF脉冲激发', 180, 0);
  
  ctx.restore();
}

function drawMaglevAnimation(ctx: CanvasRenderingContext2D, cx: number, cy: number, time: number, width: number) {
  ctx.save();
  ctx.translate(cx, cy);

  const floatOffset = Math.sin(time * 2) * 3;

  ctx.fillStyle = '#475569';
  ctx.fillRect(-250, 60, 500, 30);
  
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  for (let i = -200; i < 200; i += 40) {
    ctx.beginPath();
    ctx.moveTo(i, 60);
    ctx.lineTo(i, 90);
    ctx.stroke();
  }

  const coilColors = ['#3b82f6', '#f97316', '#10b981', '#8b5cf6', '#06b6d4'];
  for (let i = 0; i < 5; i++) {
    const x = -180 + i * 90;
    const phase = (time * 2 + i * 0.5) % (Math.PI * 2);
    const intensity = (Math.sin(phase) + 1) / 2;
    
    ctx.strokeStyle = coilColors[i];
    ctx.lineWidth = 1 + intensity * 2;
    ctx.beginPath();
    for (let j = 0; j < 4; j++) {
      ctx.moveTo(x - 15, 65 + j * 5);
      ctx.lineTo(x + 15, 65 + j * 5);
    }
    ctx.stroke();

    if (intensity > 0.3) {
      ctx.strokeStyle = `rgba(6, 182, 212, ${intensity * 0.5})`;
      ctx.lineWidth = 1;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.arc(x, 55, 20 + k * 15 + intensity * 10, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  ctx.save();
  ctx.translate(Math.sin(time * 0.5) * 30, -40 + floatOffset);
  
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-120, 0);
  ctx.lineTo(-100, -30);
  ctx.lineTo(100, -30);
  ctx.lineTo(120, 0);
  ctx.lineTo(110, 25);
  ctx.lineTo(-110, 25);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(6, 182, 212, 0.6)';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(-85 + i * 30, -25, 20, 15);
  }

  for (let i = -1; i <= 1; i += 2) {
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(i * 60 - 10, 5, 20, 15);
    
    const pulseIntensity = (Math.sin(time * 3 + i) + 1) / 2;
    ctx.strokeStyle = `rgba(59, 130, 246, ${pulseIntensity * 0.8})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(i * 50, 20);
    ctx.lineTo(i * 50, 50);
    ctx.stroke();
  }
  
  ctx.restore();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('轨道线圈产生移动磁场', 0, -100);
  ctx.fillText('悬浮间隙 ~10mm', 0, 110);
  
  ctx.restore();
}

function drawSpeakerAnimation(ctx: CanvasRenderingContext2D, cx: number, cy: number, time: number) {
  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-120, -80);
  ctx.lineTo(-80, 60);
  ctx.lineTo(80, 60);
  ctx.lineTo(120, -80);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, 20, 50, 0, Math.PI * 2);
  ctx.fill();

  const vibration = Math.sin(time * 8) * 8;
  
  ctx.fillStyle = '#64748b';
  ctx.beginPath();
  ctx.arc(0, 20 + vibration, 45, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(0, 20 + vibration, 20 + i * 6, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#f97316';
  ctx.fillRect(-60, -60, 15, 80);
  ctx.fillStyle = '#3b82f6';
  ctx.fillRect(45, -60, 15, 80);

  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 20 + vibration, 30, 0, Math.PI * 2);
  ctx.stroke();

  const waveAmplitude = Math.abs(vibration) * 0.5;
  ctx.strokeStyle = 'rgba(6, 182, 212, 0.6)';
  ctx.lineWidth = 2;
  
  for (let side = -1; side <= 1; side += 2) {
    for (let i = 0; i < 4; i++) {
      const dist = 80 + i * 25 + (time * 50) % 25;
      ctx.beginPath();
      for (let angle = -0.5; angle <= 0.5; angle += 0.05) {
        const r = dist + Math.sin(angle * 10 + time * 5) * waveAmplitude * (1 - i * 0.2);
        const x = side * r * Math.cos(angle);
        const y = 20 + vibration + side * r * Math.sin(angle) * 0.3;
        if (angle === -0.5) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('音圈在磁场中受力振动', 0, -90);
  ctx.fillText('声波传播', -150, 0);
  ctx.fillText('声波传播', 150, 0);
  
  ctx.restore();
}

function drawStorageAnimation(ctx: CanvasRenderingContext2D, cx: number, cy: number, time: number, width: number) {
  ctx.save();
  ctx.translate(cx, cy);

  const rotation = time * 0.5;
  
  ctx.save();
  ctx.rotate(rotation);
  
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(0, 0, 100, 0, Math.PI * 2);
  ctx.fill();

  const tracks = 8;
  const sectors = 16;
  
  for (let t = 0; t < tracks; t++) {
    for (let s = 0; s < sectors; s++) {
      const angle = (s / sectors) * Math.PI * 2;
      const r = 30 + t * 8;
      const dataValue = Math.sin(t * 3 + s * 2 + time) > 0 ? 1 : 0;
      
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      
      if (dataValue === 1) {
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();

  const armAngle = Math.sin(time * 0.3) * 0.4 - 0.2;
  ctx.save();
  ctx.translate(0, 0);
  ctx.rotate(armAngle);
  
  ctx.fillStyle = '#64748b';
  ctx.fillRect(80, -5, 80, 10);
  
  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.moveTo(160, 0);
  ctx.lineTo(180, -8);
  ctx.lineTo(180, 8);
  ctx.closePath();
  ctx.fill();
  
  ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(170, -15);
  ctx.lineTo(170, -30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(170, 15);
  ctx.lineTo(170, 30);
  ctx.stroke();
  
  ctx.restore();

  ctx.fillStyle = '#f97316';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', -30, -110);
  ctx.fillStyle = '#3b82f6';
  ctx.fillText('S', 30, -110);

  const dataBits = [1, 0, 1, 1, 0, 1, 0, 1];
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-180, -150, 360, 30);
  
  dataBits.forEach((bit, i) => {
    const x = -160 + i * 40;
    ctx.fillStyle = bit === 1 ? '#10b981' : '#64748b';
    ctx.fillRect(x, -142, 30, 14);
    
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(bit.toString(), x + 15, -132);
  });

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('磁盘旋转 7200 RPM', 0, 130);
  ctx.fillText('读写磁头', 200, 10);
  ctx.fillText('数据流', 0, -165);
  
  ctx.restore();
}
