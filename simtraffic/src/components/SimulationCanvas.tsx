import { useEffect, useRef } from 'react';
import type { RoadSegment, Vehicle, Pedestrian, Building, Crosswalk, TrafficLight, IntersectionNode } from '../types';

interface CanvasProps {
  width: number;
  height: number;
  roads: RoadSegment[];
  intersections: IntersectionNode[];
  buildings: Building[];
  crosswalks: Crosswalk[];
  trafficLights: TrafficLight[];
  pedestrians: Pedestrian[];
  sceneType: string;
}

export function SimulationCanvas({
  width, height, roads, intersections, buildings,
  crosswalks, trafficLights, pedestrians, sceneType,
}: CanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.scale(dpr, dpr);

    drawBackground(ctx, width, height);
    drawGrassAreas(ctx, width, height, roads, intersections);
    drawSidewalks(ctx, roads, intersections);
    drawRoads(ctx, roads, intersections);
    drawLaneMarkings(ctx, roads, intersections);
    drawIntersectionAreas(ctx, intersections);
    drawCrosswalks(ctx, crosswalks);
    drawBuildings(ctx, buildings);
    drawTrees(ctx, width, height, roads, buildings);

    for (const p of pedestrians) drawPedestrian(ctx, p);
    for (const road of roads) {
      for (const v of road.vehicles) {
        drawVehicle(ctx, v, road, sceneType);
      }
    }
    for (const light of trafficLights) drawTrafficLight(ctx, light);
  }, [width, height, roads, intersections, buildings, crosswalks, trafficLights, pedestrians, sceneType, dpr]);

  return (
    <canvas
      ref={canvasRef}
      className="rounded-xl shadow-2xl border border-gray-700"
      style={{ maxWidth: '100%', height: 'auto' }}
    />
  );
}

function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.fillStyle = '#1a2a1a';
  ctx.fillRect(0, 0, w, h);
}

function drawGrassAreas(ctx: CanvasRenderingContext2D, w: number, h: number, roads: RoadSegment[], intersections: IntersectionNode[]) {
  ctx.fillStyle = '#2d4a2d';
  ctx.fillRect(0, 0, w, h);

  for (const road of roads) {
    const pad = 18;
    if (road.direction === 'horizontal') {
      ctx.fillStyle = '#2d4a2d';
      ctx.fillRect(road.startX, road.startY - pad, road.endX - road.startX, pad);
      ctx.fillRect(road.startX, road.startY + road.laneWidth, road.endX - road.startX, pad);
    } else {
      ctx.fillStyle = '#2d4a2d';
      ctx.fillRect(road.startX - pad, road.startY, pad, road.endY - road.startY);
      ctx.fillRect(road.startX + road.laneWidth, road.startY, pad, road.endY - road.startY);
    }
  }
}

function drawSidewalks(ctx: CanvasRenderingContext2D, roads: RoadSegment[], intersections: IntersectionNode[]) {
  ctx.fillStyle = '#5a5a5a';
  const sw = 8;

  for (const road of roads) {
    if (road.direction === 'horizontal') {
      ctx.fillRect(road.startX, road.startY - sw, road.endX - road.startX, sw);
      ctx.fillRect(road.startX, road.startY + road.laneWidth, road.endX - road.startX, sw);
    } else {
      ctx.fillRect(road.startX - sw, road.startY, sw, road.endY - road.startY);
      ctx.fillRect(road.startX + road.laneWidth, road.startY, sw, road.endY - road.startY);
    }
  }

  for (const inter of intersections) {
    ctx.fillRect(inter.x - sw, inter.y - sw, inter.width + sw * 2, sw);
    ctx.fillRect(inter.x - sw, inter.y + inter.height, inter.width + sw * 2, sw);
    ctx.fillRect(inter.x - sw, inter.y, sw, inter.height);
    ctx.fillRect(inter.x + inter.width, inter.y, sw, inter.height);
  }
}

function drawRoads(ctx: CanvasRenderingContext2D, roads: RoadSegment[], intersections: IntersectionNode[]) {
  ctx.fillStyle = '#3a3a3a';

  for (const road of roads) {
    if (road.direction === 'horizontal') {
      ctx.fillRect(road.startX, road.startY, road.endX - road.startX, road.laneWidth);
    } else {
      ctx.fillRect(road.startX, road.startY, road.laneWidth, road.endY - road.startY);
    }
  }

  for (const inter of intersections) {
    ctx.fillRect(inter.x, inter.y, inter.width, inter.height);
  }
}

function drawLaneMarkings(ctx: CanvasRenderingContext2D, roads: RoadSegment[], intersections: IntersectionNode[]) {
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.setLineDash([8, 12]);

  for (const road of roads) {
    if (road.laneCount < 2) continue;
    const laneH = road.laneWidth / road.laneCount;

    for (let i = 1; i < road.laneCount; i++) {
      ctx.beginPath();
      if (road.direction === 'horizontal') {
        const y = road.startY + i * laneH;
        ctx.moveTo(road.startX, y);
        ctx.lineTo(road.endX, y);
      } else {
        const x = road.startX + i * laneH;
        ctx.moveTo(x, road.startY);
        ctx.lineTo(x, road.endY);
      }
      ctx.stroke();
    }
  }

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 8]);

  for (const road of roads) {
    ctx.beginPath();
    if (road.direction === 'horizontal') {
      ctx.moveTo(road.startX, road.startY);
      ctx.lineTo(road.endX, road.startY);
      ctx.moveTo(road.startX, road.startY + road.laneWidth);
      ctx.lineTo(road.endX, road.startY + road.laneWidth);
    } else {
      ctx.moveTo(road.startX, road.startY);
      ctx.lineTo(road.startX, road.endY);
      ctx.moveTo(road.startX + road.laneWidth, road.startY);
      ctx.lineTo(road.startX + road.laneWidth, road.endY);
    }
    ctx.stroke();
  }

  ctx.setLineDash([]);
}

function drawIntersectionAreas(ctx: CanvasRenderingContext2D, intersections: IntersectionNode[]) {
  for (const inter of intersections) {
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(inter.x, inter.y, inter.width, inter.height);
  }
}

function drawCrosswalks(ctx: CanvasRenderingContext2D, crosswalks: Crosswalk[]) {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  const stripeW = 3;
  const gap = 4;

  for (const cw of crosswalks) {
    if (cw.direction === 'horizontal') {
      for (let x = cw.x; x < cw.x + cw.width; x += stripeW + gap) {
        ctx.fillRect(x, cw.y, stripeW, cw.height);
      }
    } else {
      for (let y = cw.y; y < cw.y + cw.height; y += stripeW + gap) {
        ctx.fillRect(cw.x, y, cw.width, stripeW);
      }
    }
  }
}

function drawBuildings(ctx: CanvasRenderingContext2D, buildings: Building[]) {
  for (const b of buildings) {
    if (b.width <= 0 || b.height <= 0) continue;

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(b.x - 2, b.y - 2, b.width + 4, b.height + 4);

    ctx.fillStyle = b.color;
    ctx.fillRect(b.x, b.y, b.width, b.height);

    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(b.x, b.y, b.width, b.height);

    const winSize = 4;
    const winGap = 8;
    const cols = Math.max(1, Math.floor((b.width - 6) / winGap));
    const rows = Math.max(1, Math.floor((b.height - 6) / winGap));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const wx = b.x + 4 + c * winGap;
        const wy = b.y + 4 + r * winGap;
        const lit = Math.random() > 0.3;
        ctx.fillStyle = lit ? 'rgba(255, 230, 100, 0.7)' : 'rgba(50, 50, 80, 0.5)';
        ctx.fillRect(wx, wy, winSize, winSize);
      }
    }
  }
}

function drawTrees(ctx: CanvasRenderingContext2D, w: number, h: number, roads: RoadSegment[], buildings: Building[]) {
  const treePositions: Array<{ x: number; y: number }> = [];
  const seed = 42;
  const pseudoRand = (i: number) => {
    const x = Math.sin(seed + i * 127.1) * 43758.5453;
    return x - Math.floor(x);
  };

  let idx = 0;
  for (let x = 20; x < w; x += 40) {
    for (let y = 20; y < h; y += 40) {
      const onRoad = roads.some(r => {
        if (r.direction === 'horizontal') {
          return x >= r.startX - 20 && x <= r.endX + 20 && y >= r.startY - 20 && y <= r.startY + r.laneWidth + 20;
        }
        return y >= r.startY - 20 && y <= r.endY + 20 && x >= r.startX - 20 && x <= r.startX + r.laneWidth + 20;
      });
      const onBuilding = buildings.some(b => x >= b.x - 5 && x <= b.x + b.width + 5 && y >= b.y - 5 && y <= b.y + b.height + 5);

      if (!onRoad && !onBuilding && pseudoRand(idx) > 0.7) {
        treePositions.push({ x: x + pseudoRand(idx + 1) * 20, y: y + pseudoRand(idx + 2) * 20 });
      }
      idx++;
    }
  }

  for (const t of treePositions) {
    ctx.fillStyle = '#1a3a1a';
    ctx.beginPath();
    ctx.arc(t.x, t.y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2a5a2a';
    ctx.beginPath();
    ctx.arc(t.x, t.y, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3a7a3a';
    ctx.beginPath();
    ctx.arc(t.x - 1, t.y - 1, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawVehicle(ctx: CanvasRenderingContext2D, vehicle: Vehicle, road: RoadSegment, sceneType: string) {
  const isRingRoad = sceneType === 'singleLane' || sceneType === 'doubleLane';

  let x: number, y: number, angle: number;

  if (isRingRoad) {
    const rx = (road as any).rx || 350;
    const ry = (road as any).ry || 170;
    const cx = road.startX;
    const cy = road.startY;
    const t = vehicle.cellPosition / road.cellCount;
    angle = t * Math.PI * 2 - Math.PI / 2;
    x = cx + Math.cos(angle) * rx;
    y = cy + Math.sin(angle) * ry;

    const tangentAngle = angle + Math.PI / 2;
    const laneOffset = vehicle.lane * (road.laneWidth / road.laneCount) - road.laneWidth / 2 + (road.laneWidth / road.laneCount) / 2;
    x += Math.cos(tangentAngle + Math.PI / 2) * laneOffset;
    y += Math.sin(tangentAngle + Math.PI / 2) * laneOffset;
    angle = tangentAngle;
  } else {
    const laneH = road.laneWidth / road.laneCount;
    const posInRoad = vehicle.cellPosition * 6;

    if (road.direction === 'horizontal') {
      x = road.startX + posInRoad;
      y = road.startY + vehicle.lane * laneH + laneH / 2;
      angle = 0;
    } else {
      x = road.startX + vehicle.lane * laneH + laneH / 2;
      y = road.startY + posInRoad;
      angle = Math.PI / 2;
    }
  }

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const carLen = 12;
  const carWid = 6;

  const speedRatio = vehicle.maxSpeed > 0 ? vehicle.speed / vehicle.maxSpeed : 0;

  ctx.shadowColor = vehicle.color;
  ctx.shadowBlur = speedRatio * 8;

  ctx.fillStyle = vehicle.color;
  ctx.beginPath();
  ctx.roundRect(-carLen / 2, -carWid / 2, carLen, carWid, 2);
  ctx.fill();

  ctx.shadowBlur = 0;

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.fillRect(carLen / 2 - 2, -carWid / 2 + 1, 2, 2);
  ctx.fillRect(carLen / 2 - 2, carWid / 2 - 3, 2, 2);

  ctx.fillStyle = 'rgba(255,0,0,0.5)';
  ctx.fillRect(-carLen / 2, -carWid / 2 + 1, 2, 2);
  ctx.fillRect(-carLen / 2, carWid / 2 - 3, 2, 2);

  if (vehicle.speed <= 1) {
    ctx.fillStyle = 'rgba(255, 50, 50, 0.25)';
    ctx.beginPath();
    ctx.arc(0, 0, carLen, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawPedestrian(ctx: CanvasRenderingContext2D, p: Pedestrian) {
  ctx.save();

  ctx.fillStyle = p.color;
  ctx.shadowColor = p.waiting ? '#ff6b35' : 'transparent';
  ctx.shadowBlur = p.waiting ? 8 : 2;

  ctx.beginPath();
  ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#333';
  ctx.beginPath();
  ctx.arc(p.x, p.y - 1.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  if (p.waiting) {
    ctx.strokeStyle = '#ff6b35';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawTrafficLight(ctx: CanvasRenderingContext2D, light: TrafficLight) {
  const lx = light.x;
  const ly = light.y;
  const size = 16;
  const offset = 30;

  const positions = [
    { x: lx - offset, y: ly - offset },
    { x: lx + offset, y: ly - offset },
    { x: lx - offset, y: ly + offset },
    { x: lx + offset, y: ly + offset },
  ];

  for (const pos of positions) {
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(pos.x - 5, pos.y - 12, 10, 24);

    const r = 3.5;
    ctx.fillStyle = light.state === 'red' ? '#e74c3c' : '#3a1515';
    ctx.shadowColor = light.state === 'red' ? '#e74c3c' : 'transparent';
    ctx.shadowBlur = light.state === 'red' ? 10 : 0;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y - 7, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = light.state === 'yellow' ? '#f1c40f' : '#3a3515';
    ctx.shadowColor = light.state === 'yellow' ? '#f1c40f' : 'transparent';
    ctx.shadowBlur = light.state === 'yellow' ? 10 : 0;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = light.state === 'green' ? '#2ecc71' : '#153a15';
    ctx.shadowColor = light.state === 'green' ? '#2ecc71' : 'transparent';
    ctx.shadowBlur = light.state === 'green' ? 10 : 0;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y + 7, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.shadowBlur = 0;
}
