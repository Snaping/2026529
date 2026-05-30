const R = 8.314;
const n = 1;
const GAMMA = 5 / 3;

export interface StatePoint {
  V: number;
  T: number;
  P: number;
  label: string;
}

export interface CycleData {
  A: StatePoint;
  B: StatePoint;
  C: StatePoint;
  D: StatePoint;
  efficiency: number;
  Q_H: number;
  Q_C: number;
  W: number;
}

export function computeCarnotCycle(T_H: number, T_C: number): CycleData {
  const V_A = 1;
  const V_B = 2;

  const P_A = (n * R * T_H) / V_A;
  const P_B = (n * R * T_H) / V_B;

  const V_C = V_B * Math.pow(T_H / T_C, 1 / (GAMMA - 1));
  const P_C = (n * R * T_C) / V_C;

  const V_D = V_A * Math.pow(T_H / T_C, 1 / (GAMMA - 1));
  const P_D = (n * R * T_C) / V_D;

  const efficiency = 1 - T_C / T_H;
  const Q_H = n * R * T_H * Math.log(V_B / V_A);
  const Q_C = n * R * T_C * Math.log(V_C / V_D);
  const W = Q_H - Q_C;

  return {
    A: { V: V_A, T: T_H, P: P_A, label: 'A' },
    B: { V: V_B, T: T_H, P: P_B, label: 'B' },
    C: { V: V_C, T: T_C, P: P_C, label: 'C' },
    D: { V: V_D, T: T_C, P: P_D, label: 'D' },
    efficiency,
    Q_H,
    Q_C,
    W,
  };
}

export function isothermalP(V: number, T: number): number {
  return (n * R * T) / V;
}

export function adiabaticP(V: number, refV: number, refP: number): number {
  return refP * Math.pow(refV / V, GAMMA);
}

export function getIsothermalPoints(
  V_start: number,
  V_end: number,
  T: number,
  steps: number
): { V: number; P: number }[] {
  const points: { V: number; P: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const V = V_start + (V_end - V_start) * (i / steps);
    points.push({ V, P: isothermalP(V, T) });
  }
  return points;
}

export function getAdiabaticPoints(
  V_start: number,
  V_end: number,
  refV: number,
  refP: number,
  steps: number
): { V: number; P: number }[] {
  const points: { V: number; P: number }[] = [];
  for (let i = 0; i <= steps; i++) {
    const V = V_start + (V_end - V_start) * (i / steps);
    points.push({ V, P: adiabaticP(V, refV, refP) });
  }
  return points;
}

export type ProcessPhase = 'AB' | 'BC' | 'CD' | 'DA';

export function getPhaseInfo(phase: ProcessPhase): {
  name: string;
  type: string;
  description: string;
  color: string;
} {
  switch (phase) {
    case 'AB':
      return {
        name: '等温膨胀',
        type: 'isothermal',
        description: '气体从高温热源吸收热量Q_H，在恒温T_H下膨胀对外做功。内能不变，吸收的热量全部转化为功。',
        color: '#06b6d4',
      };
    case 'BC':
      return {
        name: '绝热膨胀',
        type: 'adiabatic',
        description: '气体与外界无热交换，膨胀对外做功。温度从T_H降至T_C，内能减少，减少的内能用于对外做功。',
        color: '#f59e0b',
      };
    case 'CD':
      return {
        name: '等温压缩',
        type: 'isothermal',
        description: '外界对气体做功，气体向低温热源释放热量Q_C，在恒温T_C下被压缩。内能不变，外界做的功全部转化为热量释放。',
        color: '#06b6d4',
      };
    case 'DA':
      return {
        name: '绝热压缩',
        type: 'adiabatic',
        description: '气体与外界无热交换，外界对气体做功使其压缩。温度从T_C升至T_H，内能增加，外界做的功全部转化为内能。',
        color: '#f59e0b',
      };
  }
}

export function getPointOnPhase(
  phase: ProcessPhase,
  t: number,
  cycle: CycleData
): { V: number; P: number } {
  const clamped = Math.max(0, Math.min(1, t));
  switch (phase) {
    case 'AB': {
      const V = cycle.A.V + (cycle.B.V - cycle.A.V) * clamped;
      return { V, P: isothermalP(V, cycle.A.T) };
    }
    case 'BC': {
      const V = cycle.B.V + (cycle.C.V - cycle.B.V) * clamped;
      return { V, P: adiabaticP(V, cycle.B.V, cycle.B.P) };
    }
    case 'CD': {
      const V = cycle.C.V + (cycle.D.V - cycle.C.V) * clamped;
      return { V, P: isothermalP(V, cycle.C.T) };
    }
    case 'DA': {
      const V = cycle.D.V + (cycle.A.V - cycle.D.V) * clamped;
      return { V, P: adiabaticP(V, cycle.D.V, cycle.D.P) };
    }
  }
}
