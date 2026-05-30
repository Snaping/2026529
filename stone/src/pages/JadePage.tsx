import { useRef, useEffect, useCallback } from "react";
import { useJadeStore } from "@/store/animation";
import { jadeStages } from "@/data/stages";
import Navbar from "@/components/Navbar";
import Timeline from "@/components/Timeline";
import AnimationPlayer from "@/components/AnimationPlayer";
import KnowledgeCard from "@/components/KnowledgeCard";
import ParticleBackground from "@/components/ParticleBackground";

interface MagmaParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  hue: number;
}

interface CrystalLine {
  x: number;
  y: number;
  angle: number;
  length: number;
  maxLength: number;
  width: number;
  hue: number;
  branches: CrystalLine[];
}

interface WaterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  opacity: number;
}

interface JadePebble {
  x: number;
  y: number;
  size: number;
  smoothness: number;
  rotation: number;
  hue: number;
}

function drawStage0(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const rockColors = ["#3d2a1a", "#4a3520", "#5e4126", "#3a2d1e", "#2c1f14"];
  const layerH = h / 6;
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = rockColors[i % rockColors.length];
    ctx.fillRect(0, i * layerH, w, layerH + 1);
    for (let x = 0; x < w; x += 3) {
      const ny = Math.sin(x * 0.02 + i * 1.5) * 8;
      ctx.fillStyle = `rgba(0,0,0,0.15)`;
      ctx.fillRect(x, i * layerH + ny, 3, 1);
    }
  }

  const magmaW = w * 0.25;
  const magmaX = w * 0.5 - magmaW / 2;
  const magmaH = h * (0.3 + 0.05 * Math.sin(t * 0.8));
  const magmaY = h - magmaH;

  const magmaGrad = ctx.createLinearGradient(magmaX, h, magmaX, magmaY);
  magmaGrad.addColorStop(0, "#ff4400");
  magmaGrad.addColorStop(0.4, "#ff6622");
  magmaGrad.addColorStop(0.7, "#ff8844");
  magmaGrad.addColorStop(1, "rgba(255,136,68,0.3)");

  ctx.beginPath();
  ctx.moveTo(magmaX, h);
  for (let y = h; y >= magmaY; y -= 4) {
    const progress = (h - y) / (h - magmaY);
    const wave = Math.sin(y * 0.03 + t * 2) * (10 + progress * 15) + Math.sin(y * 0.05 + t * 3) * 5;
    ctx.lineTo(magmaX + wave, y);
  }
  for (let y = magmaY; y <= h; y += 4) {
    const progress = (h - y) / (h - magmaY);
    const wave = Math.sin(y * 0.03 + t * 2 + 1) * (10 + progress * 15) + Math.sin(y * 0.05 + t * 3 + 2) * 5;
    ctx.lineTo(magmaX + magmaW + wave, y);
  }
  ctx.closePath();
  ctx.fillStyle = magmaGrad;
  ctx.fill();

  const glowGrad = ctx.createRadialGradient(w / 2, h * 0.8, magmaW * 0.2, w / 2, h * 0.8, magmaW * 1.5);
  glowGrad.addColorStop(0, "rgba(255,100,30,0.25)");
  glowGrad.addColorStop(0.5, "rgba(255,68,0,0.1)");
  glowGrad.addColorStop(1, "rgba(255,68,0,0)");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(0, 0, w, h);

  for (let i = 0; i < 15; i++) {
    const px = magmaX + Math.sin(t * 1.5 + i * 0.7) * magmaW * 0.4 + magmaW * 0.5;
    const py = h - (h - magmaY) * ((t * 0.3 + i * 0.07) % 1);
    const ps = 2 + Math.sin(t + i) * 1.5;
    const po = 0.3 + 0.3 * Math.sin(t * 2 + i);
    ctx.beginPath();
    ctx.arc(px, py, ps, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,${140 + Math.floor(Math.sin(t + i) * 40)},50,${po})`;
    ctx.fill();
  }

  for (let i = 0; i < 8; i++) {
    const dy = magmaY - 10 - i * 18 + Math.sin(t * 3 + i) * 4;
    if (dy < 0) continue;
    ctx.beginPath();
    ctx.moveTo(magmaX - 30, dy);
    ctx.quadraticCurveTo(w / 2, dy + Math.sin(t * 2 + i) * 6, magmaX + magmaW + 30, dy);
    ctx.strokeStyle = `rgba(255,100,30,${0.08 - i * 0.008})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
}

function drawStage1(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.fillStyle = "#3d2a1a";
  ctx.fillRect(0, 0, w, h * 0.45);

  for (let x = 0; x < w; x += 2) {
    const ny = Math.sin(x * 0.015 + 0.5) * 12;
    ctx.fillStyle = "#5e4126";
    ctx.fillRect(x, h * 0.45 + ny, 2, 4);
  }

  ctx.fillStyle = "#e8ddd0";
  ctx.fillRect(0, h * 0.45, w, h * 0.12);

  for (let x = 0; x < w; x += 6) {
    const my = h * 0.45 + Math.random() * h * 0.12;
    ctx.fillStyle = `rgba(200,195,185,${0.3 + Math.random() * 0.2})`;
    ctx.fillRect(x, my, 4, 2);
  }

  const contactY = h * 0.45;
  const contactH = h * 0.12;
  const contactGrad = ctx.createLinearGradient(0, contactY - 20, 0, contactY + contactH + 20);
  contactGrad.addColorStop(0, `rgba(255,${Math.floor(120 + Math.sin(t) * 30)},30,${0.4 + Math.sin(t * 1.5) * 0.15})`);
  contactGrad.addColorStop(0.5, `rgba(${Math.floor(80 + Math.sin(t) * 20)},${Math.floor(180 + Math.sin(t * 0.7) * 30)},${Math.floor(100 + Math.sin(t * 0.5) * 20)},${0.5 + Math.sin(t * 2) * 0.15})`);
  contactGrad.addColorStop(1, `rgba(45,143,96,${0.3 + Math.sin(t * 1.2) * 0.1})`);
  ctx.fillStyle = contactGrad;
  ctx.fillRect(0, contactY - 20, w, contactH + 40);

  ctx.fillStyle = "#ff6622";
  ctx.fillRect(0, h * 0.57, w, h * 0.43);
  const magmaGrad = ctx.createLinearGradient(0, h * 0.57, 0, h);
  magmaGrad.addColorStop(0, "#ff8844");
  magmaGrad.addColorStop(0.5, "#ff5511");
  magmaGrad.addColorStop(1, "#cc3300");
  ctx.fillStyle = magmaGrad;
  ctx.fillRect(0, h * 0.57, w, h * 0.43);

  for (let i = 0; i < 20; i++) {
    const px = w * 0.1 + (w * 0.8 * i) / 20;
    const direction = i % 2 === 0 ? -1 : 1;
    const py = contactY + Math.sin(t * 1.5 + i * 0.5) * contactH * 0.4 + contactH * 0.5;
    const targetY = py + direction * (20 + Math.sin(t + i) * 10);
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + Math.sin(t + i) * 3, targetY);
    const isUp = direction < 0;
    ctx.strokeStyle = isUp ? `rgba(107,201,154,${0.5 + Math.sin(t * 2 + i) * 0.2})` : `rgba(255,136,68,${0.5 + Math.sin(t * 2 + i) * 0.2})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px + Math.sin(t + i) * 3, targetY, 2, 0, Math.PI * 2);
    ctx.fillStyle = isUp ? `rgba(107,201,154,${0.6 + Math.sin(t * 3 + i) * 0.2})` : `rgba(255,136,68,${0.6 + Math.sin(t * 3 + i) * 0.2})`;
    ctx.fill();
  }

  for (let i = 0; i < 12; i++) {
    const sx = w * 0.15 + Math.sin(t * 4 + i * 2.1) * w * 0.35 + w * 0.35;
    const sy = contactY + Math.cos(t * 3.5 + i * 1.7) * contactH * 0.5 + contactH * 0.5;
    const sparkLife = (t * 2 + i * 0.5) % 1;
    const so = sparkLife < 0.5 ? sparkLife * 2 : 2 - sparkLife * 2;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.5 + so * 2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,200,${so * 0.8})`;
    ctx.fill();
  }
}

function drawStage2(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const bgGrad = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.max(w, h) * 0.6);
  bgGrad.addColorStop(0, "#1a3d2a");
  bgGrad.addColorStop(0.5, "#0f2a1c");
  bgGrad.addColorStop(1, "#081a10");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const crystalCount = 14;

  for (let i = 0; i < crystalCount; i++) {
    const angle = (i / crystalCount) * Math.PI * 2 + Math.sin(t * 0.3) * 0.1;
    const dist = 40 + (i % 3) * 30;
    const bx = cx + Math.cos(angle) * dist;
    const by = cy + Math.sin(angle) * dist * 0.7;
    const cAngle = angle + Math.sin(t * 0.5 + i) * 0.15 - Math.PI / 2;
    const growth = Math.min(1, (Math.sin(t * 0.4 + i * 0.3) + 1) * 0.5 + 0.5);
    const len = (50 + (i % 4) * 20) * growth;
    const wid = 2 + (i % 3);

    const ex = bx + Math.cos(cAngle) * len;
    const ey = by + Math.sin(cAngle) * len;

    const crystalGrad = ctx.createLinearGradient(bx, by, ex, ey);
    crystalGrad.addColorStop(0, "rgba(180,230,200,0.7)");
    crystalGrad.addColorStop(0.5, `rgba(${140 + Math.floor(Math.sin(t + i) * 30)},${220 + Math.floor(Math.sin(t * 0.7 + i) * 20)},${180 + Math.floor(Math.sin(t * 0.5 + i) * 30)},0.8)`);
    crystalGrad.addColorStop(1, "rgba(107,201,154,0.4)");

    ctx.beginPath();
    ctx.moveTo(bx + Math.cos(cAngle + Math.PI / 2) * wid, by + Math.sin(cAngle + Math.PI / 2) * wid);
    ctx.lineTo(ex + Math.cos(cAngle + Math.PI / 2) * 0.5, ey + Math.sin(cAngle + Math.PI / 2) * 0.5);
    ctx.lineTo(ex - Math.cos(cAngle + Math.PI / 2) * 0.5, ey - Math.sin(cAngle + Math.PI / 2) * 0.5);
    ctx.lineTo(bx - Math.cos(cAngle + Math.PI / 2) * wid, by - Math.sin(cAngle + Math.PI / 2) * wid);
    ctx.closePath();
    ctx.fillStyle = crystalGrad;
    ctx.fill();
    ctx.strokeStyle = "rgba(200,255,220,0.3)";
    ctx.lineWidth = 0.5;
    ctx.stroke();

    const shimmerPhase = (t * 3 + i * 1.1) % (Math.PI * 2);
    if (shimmerPhase < 1) {
      const shimmerPt = 0.3 + shimmerPhase * 0.4;
      const shx = bx + (ex - bx) * shimmerPt;
      const shy = by + (ey - by) * shimmerPt;
      const shGrad = ctx.createRadialGradient(shx, shy, 0, shx, shy, 6);
      shGrad.addColorStop(0, `rgba(255,255,255,${0.6 * (1 - shimmerPhase)})`);
      shGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = shGrad;
      ctx.fillRect(shx - 6, shy - 6, 12, 12);
    }
  }

  const jadeGlow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 120 + Math.sin(t) * 20);
  jadeGlow.addColorStop(0, `rgba(107,201,154,${0.15 + Math.sin(t * 1.5) * 0.05})`);
  jadeGlow.addColorStop(0.5, `rgba(45,143,96,${0.08 + Math.sin(t) * 0.03})`);
  jadeGlow.addColorStop(1, "rgba(45,143,96,0)");
  ctx.fillStyle = jadeGlow;
  ctx.fillRect(0, 0, w, h);

  const tpAlpha = 0.5 + Math.sin(t * 0.8) * 0.2;
  ctx.font = "12px monospace";
  ctx.fillStyle = `rgba(255,200,150,${tpAlpha})`;
  ctx.fillText(`T: ${(300 + Math.sin(t * 0.5) * 100).toFixed(0)}°C`, 20, 30);
  ctx.fillText(`P: ${(0.2 + Math.sin(t * 0.3) * 0.15).toFixed(2)} GPa`, 20, 50);

  const barW = 60;
  const tempRatio = (300 + Math.sin(t * 0.5) * 100 - 200) / 400;
  ctx.fillStyle = "rgba(255,100,30,0.3)";
  ctx.fillRect(20, 58, barW * tempRatio, 4);
  ctx.strokeStyle = "rgba(255,100,30,0.5)";
  ctx.strokeRect(20, 58, barW, 4);

  const pressRatio = (0.2 + Math.sin(t * 0.3) * 0.15 - 0.05) / 0.5;
  ctx.fillStyle = "rgba(107,201,154,0.3)";
  ctx.fillRect(20, 78, barW * pressRatio, 4);
  ctx.strokeStyle = "rgba(107,201,154,0.5)";
  ctx.strokeRect(20, 78, barW, 4);
}

function drawStage3(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  ctx.fillStyle = "#1a1510";
  ctx.fillRect(0, 0, w, h);

  const vibrate = Math.sin(t * 15) * (1 + Math.sin(t * 0.5) * 0.5);
  ctx.save();
  ctx.translate(vibrate, Math.cos(t * 12) * vibrate * 0.5);

  const plateOffset = Math.sin(t * 0.5) * 20;
  ctx.fillStyle = "#5e4126";
  ctx.beginPath();
  ctx.moveTo(-20, h);
  ctx.lineTo(w * 0.3 + plateOffset, h * 0.5);
  ctx.lineTo(w * 0.35 + plateOffset, h * 0.3);
  ctx.lineTo(w * 0.25 + plateOffset, h * 0.4);
  ctx.lineTo(-20, h * 0.6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#4a3520";
  ctx.beginPath();
  ctx.moveTo(w + 20, h);
  ctx.lineTo(w * 0.7 - plateOffset, h * 0.5);
  ctx.lineTo(w * 0.65 - plateOffset, h * 0.3);
  ctx.lineTo(w * 0.75 - plateOffset, h * 0.4);
  ctx.lineTo(w + 20, h * 0.6);
  ctx.closePath();
  ctx.fill();

  const mountainBase = h * 0.3;
  ctx.beginPath();
  ctx.moveTo(0, mountainBase + 30);
  for (let x = 0; x <= w; x += 20) {
    const mh = Math.sin(x * 0.005 + 0.5) * 80 + Math.sin(x * 0.012 + 1) * 40 + Math.sin(x * 0.003) * 60;
    ctx.lineTo(x, mountainBase - mh);
  }
  ctx.lineTo(w, mountainBase + 30);
  ctx.closePath();
  const mtnGrad = ctx.createLinearGradient(0, mountainBase - 180, 0, mountainBase + 30);
  mtnGrad.addColorStop(0, "#8a7a6a");
  mtnGrad.addColorStop(0.4, "#6a5a4a");
  mtnGrad.addColorStop(1, "#3d2a1a");
  ctx.fillStyle = mtnGrad;
  ctx.fill();

  const snowLine = mountainBase - 140;
  for (let x = 0; x <= w; x += 20) {
    const mh = Math.sin(x * 0.005 + 0.5) * 80 + Math.sin(x * 0.012 + 1) * 40 + Math.sin(x * 0.003) * 60;
    const peak = mountainBase - mh;
    if (peak < snowLine) {
      ctx.fillStyle = "rgba(220,230,240,0.3)";
      ctx.fillRect(x - 8, peak, 16, snowLine - peak);
    }
  }

  for (let layer = 0; layer < 4; layer++) {
    const ly = h * 0.55 + layer * 25;
    const foldAmp = 15 + Math.sin(t * 0.8 + layer) * 5;
    ctx.beginPath();
    ctx.moveTo(0, ly);
    for (let x = 0; x <= w; x += 4) {
      const fy = ly + Math.sin(x * 0.015 + layer * 0.5 + t * 0.3) * foldAmp;
      ctx.lineTo(x, fy);
    }
    ctx.strokeStyle = `rgba(${90 + layer * 20},${70 + layer * 15},${50 + layer * 10},0.6)`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  const veinX = w * 0.48 + Math.sin(t * 0.5) * 10;
  const veinGrad = ctx.createLinearGradient(veinX - 5, h * 0.3, veinX + 5, h * 0.8);
  veinGrad.addColorStop(0, `rgba(107,201,154,${0.6 + Math.sin(t * 2) * 0.2})`);
  veinGrad.addColorStop(0.5, `rgba(45,143,96,${0.8 + Math.sin(t * 2) * 0.15})`);
  veinGrad.addColorStop(1, `rgba(107,201,154,${0.5 + Math.sin(t * 2) * 0.2})`);
  ctx.beginPath();
  ctx.moveTo(veinX - 3, h * 0.3);
  for (let y = h * 0.3; y < h * 0.8; y += 4) {
    ctx.lineTo(veinX + Math.sin(y * 0.03 + t) * 8, y);
  }
  ctx.strokeStyle = veinGrad;
  ctx.lineWidth = 6;
  ctx.stroke();

  const veinGlow = ctx.createRadialGradient(veinX, h * 0.55, 5, veinX, h * 0.55, 40);
  veinGlow.addColorStop(0, `rgba(107,201,154,${0.2 + Math.sin(t * 1.5) * 0.1})`);
  veinGlow.addColorStop(1, "rgba(107,201,154,0)");
  ctx.fillStyle = veinGlow;
  ctx.fillRect(veinX - 40, h * 0.3, 80, h * 0.5);

  ctx.restore();
}

function drawStage4(ctx: CanvasRenderingContext2D, w: number, h: number, t: number) {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.35);
  skyGrad.addColorStop(0, "#1a2a3a");
  skyGrad.addColorStop(1, "#3a5a6a");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, h * 0.35);

  ctx.beginPath();
  ctx.moveTo(0, h * 0.25);
  for (let x = 0; x <= w; x += 15) {
    const mh = Math.sin(x * 0.008 + 1) * 50 + Math.sin(x * 0.02) * 25;
    ctx.lineTo(x, h * 0.2 - mh);
  }
  ctx.lineTo(w, h * 0.35);
  ctx.lineTo(0, h * 0.35);
  ctx.closePath();
  ctx.fillStyle = "#4a5a4a";
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, h * 0.3);
  for (let x = 0; x <= w; x += 12) {
    const mh = Math.sin(x * 0.01 + 0.5) * 35 + Math.sin(x * 0.025 + 2) * 15;
    ctx.lineTo(x, h * 0.28 - mh);
  }
  ctx.lineTo(w, h * 0.35);
  ctx.lineTo(0, h * 0.35);
  ctx.closePath();
  ctx.fillStyle = "#6a7a6a";
  ctx.fill();

  const riverGrad = ctx.createLinearGradient(0, h * 0.35, 0, h);
  riverGrad.addColorStop(0, "rgba(60,120,160,0.8)");
  riverGrad.addColorStop(0.3, "rgba(40,100,140,0.85)");
  riverGrad.addColorStop(1, "rgba(30,80,120,0.9)");
  ctx.fillStyle = riverGrad;
  ctx.fillRect(0, h * 0.35, w, h * 0.65);

  for (let i = 0; i < 25; i++) {
    const fx = ((t * 40 + i * (w / 25)) % (w + 40)) - 20;
    const fy = h * 0.4 + (i % 5) * (h * 0.12);
    const fLen = 20 + (i % 3) * 10;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + fLen, fy + 1);
    ctx.strokeStyle = `rgba(150,200,230,${0.15 + Math.sin(t + i) * 0.05})`;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  const pebbles: JadePebble[] = [];
  for (let i = 0; i < 8; i++) {
    const smoothness = Math.min(1, t * 0.1 + i * 0.1);
    pebbles.push({
      x: ((t * 30 + i * w * 0.12) % (w + 60)) - 30,
      y: h * 0.5 + (i % 3) * h * 0.14,
      size: 8 + (i % 3) * 5,
      smoothness,
      rotation: t * 0.5 + i,
      hue: 140 + (i % 3) * 20,
    });
  }

  for (const p of pebbles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(Math.sin(p.rotation) * 0.2);

    const pGrad = ctx.createRadialGradient(-p.size * 0.2, -p.size * 0.2, 0, 0, 0, p.size);
    const r = p.hue < 160 ? 45 : (p.hue < 180 ? 80 : 30);
    const g = 143 + Math.floor(p.hue - 140);
    const b = p.hue < 160 ? 96 : 80;
    pGrad.addColorStop(0, `rgba(${r + 40},${g + 40},${b + 30},0.9)`);
    pGrad.addColorStop(0.7, `rgba(${r},${g},${b},0.85)`);
    pGrad.addColorStop(1, `rgba(${r - 15},${g - 20},${b - 10},0.8)`);

    ctx.beginPath();
    if (p.smoothness > 0.5) {
      for (let a = 0; a < Math.PI * 2; a += 0.1) {
        const rx = p.size * (0.9 + Math.cos(a * 2 + p.hue) * 0.05 * (1 - p.smoothness));
        const ry = p.size * 0.65 * (0.9 + Math.sin(a * 3 + p.hue) * 0.05 * (1 - p.smoothness));
        const px2 = Math.cos(a) * rx;
        const py2 = Math.sin(a) * ry;
        if (a === 0) ctx.moveTo(px2, py2);
        else ctx.lineTo(px2, py2);
      }
    } else {
      const pts = 6;
      for (let j = 0; j < pts; j++) {
        const a = (j / pts) * Math.PI * 2;
        const jitter = (1 - p.smoothness) * 0.3;
        const rx = p.size * (0.8 + Math.random() * jitter);
        const ry = p.size * 0.6 * (0.8 + Math.random() * jitter);
        const px2 = Math.cos(a) * rx;
        const py2 = Math.sin(a) * ry;
        if (j === 0) ctx.moveTo(px2, py2);
        else ctx.lineTo(px2, py2);
      }
    }
    ctx.closePath();
    ctx.fillStyle = pGrad;
    ctx.fill();

    const hlGrad = ctx.createRadialGradient(-p.size * 0.15, -p.size * 0.15, 0, 0, 0, p.size * 0.6);
    hlGrad.addColorStop(0, `rgba(200,255,220,${0.2 * p.smoothness})`);
    hlGrad.addColorStop(1, "rgba(200,255,220,0)");
    ctx.fillStyle = hlGrad;
    ctx.fill();

    ctx.restore();
  }

  for (let i = 0; i < 40; i++) {
    const px = ((t * 50 + i * 23) % (w + 20)) - 10;
    const py = h * 0.38 + Math.sin(t * 2 + i * 0.7) * 5 + (i % 6) * h * 0.1;
    const po = 0.1 + Math.sin(t * 3 + i) * 0.05;
    ctx.beginPath();
    ctx.arc(px, py, 1, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(150,200,230,${po})`;
    ctx.fill();
  }
}

const stageRenderers = [drawStage0, drawStage1, drawStage2, drawStage3, drawStage4];

function JadeCanvasAnimation({ stage, isPlaying }: { stage: number; isPlaying: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const pausedTimeRef = useRef<number>(0);
  const isPlayingRef = useRef(isPlaying);

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * window.devicePixelRatio;
      canvas.height = rect.height * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();
    window.addEventListener("resize", resize);

    pausedTimeRef.current = 0;
    let lastTimestamp = performance.now();

    const animate = () => {
      const now = performance.now();
      if (isPlayingRef.current) {
        pausedTimeRef.current += (now - lastTimestamp) / 1000;
      }
      lastTimestamp = now;

      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const t = pausedTimeRef.current;

      ctx.save();
      ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const renderer = stageRenderers[stage];
      if (renderer) {
        renderer(ctx, w, h, t);
      }

      ctx.restore();
      rafRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", resize);
      cancelAnimationFrame(rafRef.current);
    };
  }, [stage]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full rounded-lg"
    />
  );
}

export default function JadePage() {
  const {
    currentStage,
    isPlaying,
    togglePlay,
    reset,
    nextStage,
    prevStage,
    setStage,
    totalStages,
    playbackSpeed,
  } = useJadeStore();

  useEffect(() => {
    if (!isPlaying) return;
    if (currentStage >= totalStages - 1) return;

    const interval = setInterval(() => {
      nextStage();
    }, 5000 / playbackSpeed);

    return () => clearInterval(interval);
  }, [isPlaying, currentStage, totalStages, playbackSpeed, nextStage]);

  const handleStageClick = useCallback(
    (id: number) => {
      setStage(id);
    },
    [setStage]
  );

  const stageData = jadeStages[currentStage];

  return (
    <div className="geology-bg grain-overlay relative min-h-screen flex flex-col">
      <ParticleBackground color="#2d8f60" count={20} />
      <Navbar />

      <div className="flex flex-1 pt-16 pb-20">
        <aside className="w-72 shrink-0 border-r border-stone-700/30 bg-stone-900/30 backdrop-blur-sm p-6 overflow-y-auto flex flex-col items-center pt-10">
          <h2 className="text-gradient-jade font-display text-xl font-bold mb-6">
            和田玉形成
          </h2>
          <Timeline
            stages={jadeStages}
            currentStage={currentStage}
            onStageClick={handleStageClick}
            accentColor="jade"
          />
        </aside>

        <main className="flex-1 flex flex-col p-6 gap-5 overflow-y-auto">
          <div className="flex-1 min-h-[400px] relative rounded-lg overflow-hidden border border-stone-700/30 bg-stone-900/40">
            <JadeCanvasAnimation stage={currentStage} isPlaying={isPlaying} />
          </div>

          <KnowledgeCard
            title={stageData.title}
            description={stageData.description}
            details={stageData.details}
            accentColor="jade"
            time={stageData.time}
          />
        </main>
      </div>

      <AnimationPlayer
        isPlaying={isPlaying}
        onTogglePlay={togglePlay}
        onReset={reset}
        onPrev={prevStage}
        onNext={nextStage}
        currentStage={currentStage}
        totalStages={totalStages}
        accentColor="jade"
      />
    </div>
  );
}
