import type {
  Vehicle, Pedestrian, TrafficLight, Building, Crosswalk,
  IntersectionNode, RoadSegment, SimulationConfig, SceneType, RoadDirection,
} from '../types';
import { VEHICLE_COLORS, BUILDING_COLORS } from '../types';

const ROAD_COLOR = '#3a3a3a';
const SIDEWALK_COLOR = '#6b7280';
const GRASS_COLOR = '#2d4a2d';
const LANE_MARKING_COLOR = '#fbbf24';

interface CityState {
  roads: RoadSegment[];
  intersections: IntersectionNode[];
  buildings: Building[];
  crosswalks: Crosswalk[];
  trafficLights: TrafficLight[];
  pedestrians: Pedestrian[];
  vehicleIdCounter: number;
}

export class CitySimulation {
  private state: CityState;
  private config: SimulationConfig;
  private sceneType: SceneType;
  private cellSize: number;

  constructor(sceneType: SceneType, config: SimulationConfig) {
    this.config = config;
    this.sceneType = sceneType;
    this.cellSize = 6;
    this.state = {
      roads: [],
      intersections: [],
      buildings: [],
      crosswalks: [],
      trafficLights: [],
      pedestrians: [],
      vehicleIdCounter: 0,
    };
    this.buildScene();
  }

  private buildScene(): void {
    switch (this.sceneType) {
      case 'singleLane':
        this.buildSingleLaneScene();
        break;
      case 'doubleLane':
        this.buildDoubleLaneScene();
        break;
      case 'intersection':
        this.buildIntersectionScene();
        break;
      case 'cityBlock':
        this.buildCityBlockScene();
        break;
    }
  }

  private buildSingleLaneScene(): void {
    const cx = 450, cy = 250, rx = 350, ry = 170;
    const roadW = 30;
    const perimeter = 2 * Math.PI * ((rx + ry) / 2);
    const cellCount = Math.floor(perimeter / this.cellSize);

    this.state.roads = [{
      id: 'ring',
      direction: 'horizontal',
      startX: cx - rx, startY: cy - ry,
      endX: cx + rx, endY: cy + ry,
      laneCount: 1,
      laneWidth: roadW,
      cellCount,
      vehicles: [],
    }];

    const ringCx = cx, ringCy = cy;
    this.state.roads[0].startX = ringCx;
    this.state.roads[0].startY = ringCy;
    (this.state.roads[0] as any).rx = rx;
    (this.state.roads[0] as any).ry = ry;

    this.state.buildings = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const bx = cx + Math.cos(angle) * (rx * 0.45) - 25;
      const by = cy + Math.sin(angle) * (ry * 0.45) - 25;
      this.state.buildings.push({
        x: bx, y: by, width: 50, height: 50,
        color: BUILDING_COLORS[i % BUILDING_COLORS.length], windows: 4,
      });
    }
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2 + 0.2;
      const bx = cx + Math.cos(angle) * (rx + 50) - 20;
      const by = cy + Math.sin(angle) * (ry + 50) - 20;
      this.state.buildings.push({
        x: bx, y: by, width: 40, height: 40,
        color: BUILDING_COLORS[(i + 3) % BUILDING_COLORS.length], windows: 3,
      });
    }

    this.initializeVehicles();
    this.initializePedestrians();
  }

  private buildDoubleLaneScene(): void {
    const cx = 450, cy = 250, rx = 350, ry = 170;
    const roadW = 50;
    const perimeter = 2 * Math.PI * ((rx + ry) / 2);
    const cellCount = Math.floor(perimeter / this.cellSize);

    this.state.roads = [{
      id: 'ring-double',
      direction: 'horizontal',
      startX: cx, startY: cy,
      endX: cx, endY: cy,
      laneCount: 2,
      laneWidth: roadW,
      cellCount,
      vehicles: [],
    }];
    (this.state.roads[0] as any).rx = rx;
    (this.state.roads[0] as any).ry = ry;

    this.state.buildings = [];
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const bx = cx + Math.cos(angle) * (rx * 0.4) - 30;
      const by = cy + Math.sin(angle) * (ry * 0.4) - 30;
      this.state.buildings.push({
        x: bx, y: by, width: 60, height: 60,
        color: BUILDING_COLORS[i % BUILDING_COLORS.length], windows: 6,
      });
    }
    for (let i = 0; i < 10; i++) {
      const angle = (i / 10) * Math.PI * 2;
      const bx = cx + Math.cos(angle) * (rx + 55) - 25;
      const by = cy + Math.sin(angle) * (ry + 55) - 25;
      this.state.buildings.push({
        x: bx, y: by, width: 50, height: 45,
        color: BUILDING_COLORS[(i + 2) % BUILDING_COLORS.length], windows: 4,
      });
    }

    this.initializeVehicles();
    this.initializePedestrians();
  }

  private buildIntersectionScene(): void {
    const cx = 350, cy = 350;
    const roadW = 50;
    const roadLen = 300;
    const cellCount = Math.floor(roadLen / this.cellSize);

    this.state.roads = [
      {
        id: 'h-left', direction: 'horizontal',
        startX: cx - roadLen / 2, startY: cy - roadW / 2,
        endX: cx - roadW / 2, endY: cy + roadW / 2,
        laneCount: 2, laneWidth: roadW / 2, cellCount: cellCount / 2, vehicles: [],
      },
      {
        id: 'h-right', direction: 'horizontal',
        startX: cx + roadW / 2, startY: cy - roadW / 2,
        endX: cx + roadLen / 2, endY: cy + roadW / 2,
        laneCount: 2, laneWidth: roadW / 2, cellCount: cellCount / 2, vehicles: [],
      },
      {
        id: 'v-top', direction: 'vertical',
        startX: cx - roadW / 2, startY: cy - roadLen / 2,
        endX: cx + roadW / 2, endY: cy - roadW / 2,
        laneCount: 2, laneWidth: roadW / 2, cellCount: cellCount / 2, vehicles: [],
      },
      {
        id: 'v-bottom', direction: 'vertical',
        startX: cx - roadW / 2, startY: cy + roadW / 2,
        endX: cx + roadW / 2, endY: cy + roadLen / 2,
        laneCount: 2, laneWidth: roadW / 2, cellCount: cellCount / 2, vehicles: [],
      },
    ];

    this.state.intersections = [{
      id: 'center',
      x: cx - roadW / 2, y: cy - roadW / 2,
      width: roadW, height: roadW,
      horizontalRoads: ['h-left', 'h-right'],
      verticalRoads: ['v-top', 'v-bottom'],
      trafficLight: {
        id: 0, x: cx, y: cy,
        state: 'green', timer: 0,
        greenDuration: 30, redDuration: 30, yellowDuration: 5,
        direction: 'horizontal',
      },
    }];

    this.state.trafficLights = [this.state.intersections[0].trafficLight!];

    this.state.crosswalks = [
      { x: cx - roadW / 2 - 15, y: cy - roadW / 2, width: 15, height: roadW, direction: 'vertical' },
      { x: cx + roadW / 2, y: cy - roadW / 2, width: 15, height: roadW, direction: 'vertical' },
      { x: cx - roadW / 2, y: cy - roadW / 2 - 15, width: roadW, height: 15, direction: 'horizontal' },
      { x: cx - roadW / 2, y: cy + roadW / 2, width: roadW, height: 15, direction: 'horizontal' },
    ];

    const sw = 12;
    this.state.buildings = [
      { x: 50, y: 50, width: cx - roadW / 2 - 50 - sw, height: cy - roadW / 2 - 50 - sw, color: BUILDING_COLORS[0], windows: 8 },
      { x: cx + roadW / 2 + sw, y: 50, width: cx - roadW / 2 - 50 - sw, height: cy - roadW / 2 - 50 - sw, color: BUILDING_COLORS[1], windows: 8 },
      { x: 50, y: cy + roadW / 2 + sw, width: cx - roadW / 2 - 50 - sw, height: cy - roadW / 2 - 50 - sw, color: BUILDING_COLORS[2], windows: 8 },
      { x: cx + roadW / 2 + sw, y: cy + roadW / 2 + sw, width: cx - roadW / 2 - 50 - sw, height: cy - roadW / 2 - 50 - sw, color: BUILDING_COLORS[3], windows: 8 },
    ];

    this.initializeVehicles();
    this.initializePedestrians();
  }

  private buildCityBlockScene(): void {
    const roadW = 44;
    const blockW = 180;
    const margin = 40;
    const sw = 10;
    const roadPositions = [margin, margin + sw + blockW + sw, margin + sw + blockW + sw + roadW + sw + blockW + sw];
    const roadCenters = roadPositions.map(p => p + roadW / 2);

    const cellCountH = Math.floor((roadCenters[2] + roadW / 2 + blockW) / this.cellSize);
    const cellCountV = Math.floor(650 / this.cellSize);

    this.state.roads = [];
    for (let i = 0; i < 3; i++) {
      const y = roadPositions[i];
      this.state.roads.push({
        id: `h-${i}`, direction: 'horizontal',
        startX: 30, startY: y,
        endX: 870, endY: y + roadW,
        laneCount: 2, laneWidth: roadW / 2, cellCount: cellCountH, vehicles: [],
      });
    }
    const vRoadX = [200, 450, 700];
    for (let i = 0; i < 3; i++) {
      const x = vRoadX[i];
      this.state.roads.push({
        id: `v-${i}`, direction: 'vertical',
        startX: x, startY: 30,
        endX: x + roadW, endY: 670,
        laneCount: 2, laneWidth: roadW / 2, cellCount: cellCountV, vehicles: [],
      });
    }

    let lightId = 0;
    for (let ri = 0; ri < 3; ri++) {
      for (let ci = 0; ci < 3; ci++) {
        const ix = vRoadX[ci] + roadW / 2;
        const iy = roadPositions[ri] + roadW / 2;
        const isGreen = (ri + ci) % 2 === 0;
        const light: TrafficLight = {
          id: lightId++, x: ix, y: iy,
          state: isGreen ? 'green' : 'red',
          timer: isGreen ? 0 : 30,
          greenDuration: 30, redDuration: 30, yellowDuration: 5,
          direction: (ri + ci) % 2 === 0 ? 'horizontal' : 'vertical',
        };
        this.state.intersections.push({
          id: `int-${ri}-${ci}`,
          x: vRoadX[ci], y: roadPositions[ri],
          width: roadW, height: roadW,
          horizontalRoads: [`h-${ri}`],
          verticalRoads: [`v-${ci}`],
          trafficLight: light,
        });
        this.state.trafficLights.push(light);
      }
    }

    const bColors = BUILDING_COLORS;
    let bc = 0;
    for (let ri = 0; ri < 2; ri++) {
      for (let ci = 0; ci < 2; ci++) {
        const bx = vRoadX[ci] + roadW + sw;
        const by = roadPositions[ri] + roadW + sw;
        const bw = vRoadX[ci + 1] - vRoadX[ci] - roadW - sw * 2;
        const bh = roadPositions[ri + 1] - roadPositions[ri] - roadW - sw * 2;
        this.state.buildings.push({
          x: bx + 5, y: by + 5, width: bw / 2 - 8, height: bh / 2 - 8,
          color: bColors[bc++ % bColors.length], windows: 6,
        });
        this.state.buildings.push({
          x: bx + bw / 2 + 3, y: by + 5, width: bw / 2 - 8, height: bh / 2 - 8,
          color: bColors[bc++ % bColors.length], windows: 5,
        });
        this.state.buildings.push({
          x: bx + 5, y: by + bh / 2 + 3, width: bw / 2 - 8, height: bh / 2 - 8,
          color: bColors[bc++ % bColors.length], windows: 4,
        });
        this.state.buildings.push({
          x: bx + bw / 2 + 3, y: by + bh / 2 + 3, width: bw / 2 - 8, height: bh / 2 - 8,
          color: bColors[bc++ % bColors.length], windows: 7,
        });
      }
    }

    this.initializeVehicles();
    this.initializePedestrians();
  }

  private initializeVehicles(): void {
    this.state.vehicleIdCounter = 0;
    for (const road of this.state.roads) {
      road.vehicles = [];
      for (let pos = 0; pos < road.cellCount; pos++) {
        if (Math.random() < this.config.vehicleDensity) {
          const lane = Math.floor(Math.random() * road.laneCount);
          road.vehicles.push({
            id: this.state.vehicleIdCounter++,
            cellPosition: pos,
            lane,
            speed: Math.floor(Math.random() * this.config.maxSpeed) + 1,
            maxSpeed: this.config.maxSpeed,
            color: VEHICLE_COLORS[Math.floor(Math.random() * VEHICLE_COLORS.length)],
            roadId: road.id,
            prevCellPosition: pos,
          });
        }
      }
    }
  }

  private initializePedestrians(): void {
    this.state.pedestrians = [];
    for (let i = 0; i < this.config.pedestrianCount; i++) {
      this.state.pedestrians.push(this.createRandomPedestrian(i));
    }
  }

  private createRandomPedestrian(id: number): Pedestrian {
    const road = this.state.roads[Math.floor(Math.random() * this.state.roads.length)];
    const offset = (Math.random() > 0.5 ? 1 : -1) * (road.laneWidth / 2 + 10 + Math.random() * 15);
    let x: number, y: number;
    if (road.direction === 'horizontal') {
      x = road.startX + Math.random() * (road.endX - road.startX);
      y = road.startY + road.laneWidth / 2 + offset;
    } else {
      x = road.startX + road.laneWidth / 2 + offset;
      y = road.startY + Math.random() * (road.endY - road.startY);
    }
    return {
      id, x, y,
      targetX: x + (Math.random() - 0.5) * 200,
      targetY: y + (Math.random() - 0.5) * 200,
      speed: 0.3 + Math.random() * 0.4,
      waiting: false,
      color: `hsl(${Math.random() * 360}, 70%, 75%)`,
      onSidewalk: true,
      crossing: false,
    };
  }

  step(): void {
    this.stepTrafficLights();
    this.stepVehicles();
    this.stepPedestrians();
  }

  private stepTrafficLights(): void {
    for (const light of this.state.trafficLights) {
      light.timer++;
      if (light.state === 'green' && light.timer >= light.greenDuration) {
        light.state = 'yellow';
        light.timer = 0;
      } else if (light.state === 'yellow' && light.timer >= light.yellowDuration) {
        light.state = 'red';
        light.timer = 0;
      } else if (light.state === 'red' && light.timer >= light.redDuration) {
        light.state = 'green';
        light.timer = 0;
      }
    }
  }

  private stepVehicles(): void {
    for (const road of this.state.roads) {
      const isBlocked = this.isRoadBlockedByLight(road);
      const sorted = [...road.vehicles].sort((a, b) => a.cellPosition - b.cellPosition);

      for (let i = 0; i < sorted.length; i++) {
        const v = sorted[i];
        if (v.speed < v.maxSpeed) v.speed++;
      }

      for (let i = 0; i < sorted.length; i++) {
        const v = sorted[i];
        const nextIdx = (i + 1) % sorted.length;
        const front = sorted[nextIdx];
        let gap: number;
        if (i < sorted.length - 1) {
          gap = front.cellPosition - v.cellPosition - 1;
        } else {
          gap = road.cellCount - v.cellPosition + sorted[0].cellPosition - 1;
        }
        if (gap <= v.speed) {
          v.speed = Math.max(0, gap);
        }

        if (isBlocked) {
          const distToIntersection = this.getDistToIntersection(road, v);
          if (distToIntersection >= 0 && distToIntersection <= v.speed + 2) {
            v.speed = Math.min(v.speed, Math.max(0, distToIntersection - 1));
          }
        }
      }

      for (const v of sorted) {
        if (v.speed > 0 && Math.random() < this.config.slowdownProbability) {
          v.speed--;
        }
      }

      for (const v of sorted) {
        v.prevCellPosition = v.cellPosition;
        v.cellPosition = (v.cellPosition + v.speed) % road.cellCount;
      }

      road.vehicles = sorted;
    }
  }

  private isRoadBlockedByLight(road: RoadSegment): boolean {
    for (const intersection of this.state.intersections) {
      const light = intersection.trafficLight;
      if (!light) continue;
      const roadDir = road.direction;
      if (roadDir === 'horizontal' && light.direction === 'vertical' && light.state !== 'green') {
        if (intersection.horizontalRoads.includes(road.id)) return true;
      }
      if (roadDir === 'vertical' && light.direction === 'horizontal' && light.state !== 'green') {
        if (intersection.verticalRoads.includes(road.id)) return true;
      }
    }
    return false;
  }

  private getDistToIntersection(road: RoadSegment, vehicle: Vehicle): number {
    for (const intersection of this.state.intersections) {
      const related = road.direction === 'horizontal'
        ? intersection.horizontalRoads
        : intersection.verticalRoads;
      if (!related.includes(road.id)) continue;

      let interCell: number;
      if (road.direction === 'horizontal') {
        interCell = Math.floor((intersection.x + intersection.width / 2 - road.startX) / this.cellSize);
      } else {
        interCell = Math.floor((intersection.y + intersection.height / 2 - road.startY) / this.cellSize);
      }
      const dist = interCell - vehicle.cellPosition;
      if (dist >= 0 && dist < road.cellCount / 3) return dist;
    }
    return -1;
  }

  private stepPedestrians(): void {
    for (const p of this.state.pedestrians) {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < 3) {
        p.targetX = p.x + (Math.random() - 0.5) * 200;
        p.targetY = p.y + (Math.random() - 0.5) * 200;
        continue;
      }

      const nearCrosswalk = this.isNearCrosswalk(p);
      const canCross = this.canPedestrianCross(nearCrosswalk);

      if (nearCrosswalk && !canCross) {
        p.waiting = true;
        continue;
      }
      p.waiting = false;

      const nx = dx / dist;
      const ny = dy / dist;
      p.x += nx * p.speed;
      p.y += ny * p.speed;
    }
  }

  private isNearCrosswalk(p: Pedestrian): boolean {
    for (const cw of this.state.crosswalks) {
      if (p.x >= cw.x - 10 && p.x <= cw.x + cw.width + 10 &&
          p.y >= cw.y - 10 && p.y <= cw.y + cw.height + 10) {
        return true;
      }
    }
    return false;
  }

  private canPedestrianCross(crosswalkNearby: boolean): boolean {
    if (!crosswalkNearby) return true;
    for (const light of this.state.trafficLights) {
      if (light.state === 'red') return true;
    }
    return this.state.trafficLights.length === 0;
  }

  getRoads(): RoadSegment[] { return this.state.roads; }
  getIntersections(): IntersectionNode[] { return this.state.intersections; }
  getBuildings(): Building[] { return this.state.buildings; }
  getCrosswalks(): Crosswalk[] { return this.state.crosswalks; }
  getTrafficLights(): TrafficLight[] { return this.state.trafficLights; }
  getPedestrians(): Pedestrian[] { return this.state.pedestrians; }

  getStats(): { averageSpeed: number; vehicleCount: number; congestionLength: number; flowRate: number } {
    let totalSpeed = 0, totalVehicles = 0, congested = 0, moving = 0;
    for (const road of this.state.roads) {
      for (const v of road.vehicles) {
        totalSpeed += v.speed;
        totalVehicles++;
        if (v.speed <= 1) congested++;
        if (v.speed > 0) moving++;
      }
    }
    return {
      averageSpeed: totalVehicles > 0 ? totalSpeed / totalVehicles : 0,
      vehicleCount: totalVehicles,
      congestionLength: congested,
      flowRate: totalVehicles > 0 ? moving / totalVehicles : 0,
    };
  }

  updateConfig(config: SimulationConfig): void {
    this.config = config;
    for (const road of this.state.roads) {
      for (const v of road.vehicles) {
        v.maxSpeed = config.maxSpeed;
      }
    }
  }

  getCellSize(): number { return this.cellSize; }
}
