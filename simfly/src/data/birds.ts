export interface Bird {
  id: string
  name: string
  nameEn: string
  type: string
  wingspan: number
  wingLoading: number
  flightSpeed: number
  flightMode: string
  flapFreq: number
  aspectRatio: number
  description: string
  color: string
  wingShape: 'soaring' | 'flapping' | 'hovering' | 'rapid'
}

export const birds: Bird[] = [
  {
    id: 'eagle',
    name: '金雕',
    nameEn: 'Golden Eagle',
    type: '猛禽',
    wingspan: 230,
    wingLoading: 65,
    flightSpeed: 80,
    flightMode: '翱翔与滑翔',
    flapFreq: 2.5,
    aspectRatio: 6.5,
    description: '金雕拥有宽大的翅膀和高展弦比，善于利用热气流翱翔。翅膀末端指状羽毛可减少翼尖涡流，提高升力效率。俯冲时速度可达320km/h。',
    color: '#D97706',
    wingShape: 'soaring',
  },
  {
    id: 'hummingbird',
    name: '蜂鸟',
    nameEn: 'Hummingbird',
    type: '蜂鸟科',
    wingspan: 10,
    wingLoading: 25,
    flightSpeed: 50,
    flightMode: '悬停与急速扇翅',
    flapFreq: 80,
    aspectRatio: 4.0,
    description: '蜂鸟是唯一能悬停飞行的鸟类，翅膀呈8字形轨迹运动，频率高达80Hz。这种独特飞行方式使其能够精准悬停在花前采蜜，甚至倒飞。',
    color: '#10B981',
    wingShape: 'hovering',
  },
  {
    id: 'albatross',
    name: '信天翁',
    nameEn: 'Wandering Albatross',
    type: '信天翁科',
    wingspan: 350,
    wingLoading: 45,
    flightSpeed: 60,
    flightMode: '动态滑翔',
    flapFreq: 0.5,
    aspectRatio: 15.0,
    description: '信天翁拥有鸟类中最长的翼展，展弦比极高。它利用海面风速梯度进行动态滑翔，几乎不需扇翅就能连续飞行数千公里，是最高效的滑翔者。',
    color: '#6366F1',
    wingShape: 'soaring',
  },
  {
    id: 'sparrow',
    name: '麻雀',
    nameEn: 'House Sparrow',
    type: '雀形目',
    wingspan: 22,
    wingLoading: 30,
    flightSpeed: 40,
    flightMode: '快速扇翅与短距滑翔',
    flapFreq: 15,
    aspectRatio: 5.0,
    description: '麻雀翅膀短圆，适合快速起飞和灵活机动。虽然滑翔效率不高，但在密林和城市环境中具有出色的飞行灵活性，可快速改变方向。',
    color: '#EF4444',
    wingShape: 'flapping',
  },
  {
    id: 'swift',
    name: '雨燕',
    nameEn: 'Common Swift',
    type: '雨燕科',
    wingspan: 42,
    wingLoading: 20,
    flightSpeed: 110,
    flightMode: '持续高速飞行',
    flapFreq: 8,
    aspectRatio: 10.0,
    description: '雨燕是飞行速度最快的鸟类之一，长镰刀形翅膀提供极高升阻比。它们可以在空中连续飞行数月不落地，甚至空中睡觉和进食。',
    color: '#8B5CF6',
    wingShape: 'soaring',
  },
]

export interface AirfoilData {
  angle: number
  cl: number
  cd: number
  clOverCd: number
}

export function computeAirfoilData(angleDeg: number): AirfoilData {
  const alpha = (angleDeg * Math.PI) / 180
  const cl = 2 * Math.PI * Math.sin(alpha + 0.05)
  const cd0 = 0.008
  const cdInduced = (cl * cl) / (Math.PI * 6 * 0.85)
  const cd = cd0 + cdInduced
  return {
    angle: angleDeg,
    cl: Math.round(cl * 1000) / 1000,
    cd: Math.round(cd * 10000) / 10000,
    clOverCd: cd > 0 ? Math.round((cl / cd) * 10) / 10 : 0,
  }
}

export function generateNACAProfile(m: number, p: number, t: number, numPoints: number = 80): { upper: [number, number][]; lower: [number, number][] } {
  const upper: [number, number][] = []
  const lower: [number, number][] = []

  for (let i = 0; i <= numPoints; i++) {
    const x = (i / numPoints)
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.1260 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1015 * x * x * x * x)

    let yc: number
    let dyc: number
    if (x < p) {
      yc = (m / (p * p)) * (2 * p * x - x * x)
      dyc = (2 * m / (p * p)) * (p - x)
    } else {
      yc = (m / ((1 - p) * (1 - p))) * (1 - 2 * p + 2 * p * x - x * x)
      dyc = (2 * m / ((1 - p) * (1 - p))) * (p - x)
    }

    const theta = Math.atan(dyc)
    upper.push([x - yt * Math.sin(theta), yc + yt * Math.cos(theta)])
    lower.push([x + yt * Math.sin(theta), yc - yt * Math.cos(theta)])
  }

  return { upper, lower }
}

export const naca2412 = () => generateNACAProfile(0.02, 0.4, 0.12)

export function computeStreamlines(
  airfoilCenterX: number,
  airfoilCenterY: number,
  chordLength: number,
  angleOfAttack: number,
  canvasWidth: number,
  canvasHeight: number,
  numStreamlines: number = 20
): [number, number][][] {
  const alpha = (angleOfAttack * Math.PI) / 180
  const R = chordLength * 0.28
  const gamma = 4 * Math.PI * R * Math.sin(alpha + 0.05) * 1.2
  const U = 2.0
  const lines: [number, number][][] = []

  const spacing = canvasHeight / (numStreamlines + 1)

  for (let i = 1; i <= numStreamlines; i++) {
    const startY = spacing * i
    const line: [number, number][] = []
    let x = 0
    let y = startY

    const steps = 300
    const dx = canvasWidth / steps

    for (let s = 0; s < steps; s++) {
      line.push([x, y])

      const rx = x - airfoilCenterX
      const ry = y - airfoilCenterY
      const r2 = rx * rx + ry * ry
      const r = Math.sqrt(r2)

      if (r < R * 1.05) break

      const r4 = r2 * r2
      const theta = Math.atan2(ry, rx)

      const vr = U * Math.cos(alpha) * (1 - R * R / r2) * Math.cos(theta) + U * Math.sin(alpha) * (1 - R * R / r2) * Math.sin(theta)
      const vTheta = -U * Math.cos(alpha) * (1 + R * R / r2) * Math.sin(theta) + U * Math.sin(alpha) * (1 + R * R / r2) * Math.cos(theta) + gamma / (2 * Math.PI * r)

      const vx = vr * Math.cos(theta) - vTheta * Math.sin(theta)
      const vy = vr * Math.sin(theta) + vTheta * Math.cos(theta)

      const speed = Math.sqrt(vx * vx + vy * vy)
      if (speed < 0.01) break

      x += (vx / speed) * dx * 1.5
      y += (vy / speed) * dx * 1.5

      if (x > canvasWidth || x < -50 || y < -50 || y > canvasHeight + 50) break
    }

    if (line.length > 5) {
      lines.push(line)
    }
  }

  return lines
}

export function computePressureField(
  airfoilCenterX: number,
  airfoilCenterY: number,
  chordLength: number,
  angleOfAttack: number,
  canvasWidth: number,
  canvasHeight: number,
  resolution: number = 8
): { x: number; y: number; cp: number }[] {
  const alpha = (angleOfAttack * Math.PI) / 180
  const R = chordLength * 0.28
  const gamma = 4 * Math.PI * R * Math.sin(alpha + 0.05) * 1.2
  const U = 2.0
  const points: { x: number; y: number; cp: number }[] = []

  for (let px = 0; px < canvasWidth; px += resolution) {
    for (let py = 0; py < canvasHeight; py += resolution) {
      const rx = px - airfoilCenterX
      const ry = py - airfoilCenterY
      const r2 = rx * rx + ry * ry
      const r = Math.sqrt(r2)

      if (r < R * 1.1) continue

      const theta = Math.atan2(ry, rx)
      const r4 = r2 * r2

      const vr = U * Math.cos(alpha) * (1 - R * R / r2) * Math.cos(theta) + U * Math.sin(alpha) * (1 - R * R / r2) * Math.sin(theta)
      const vTheta = -U * Math.cos(alpha) * (1 + R * R / r2) * Math.sin(theta) + U * Math.sin(alpha) * (1 + R * R / r2) * Math.cos(theta) + gamma / (2 * Math.PI * r)

      const v2 = vr * vr + vTheta * vTheta
      const cp = 1 - v2 / (U * U)

      points.push({ x: px, y: py, cp })
    }
  }

  return points
}
