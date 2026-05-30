import type { GrashofResult, MechanismType } from './types';

export function checkGrashof(
  r1: number,
  r2: number,
  r3: number,
  r4: number
): GrashofResult {
  const lengths = [r1, r2, r3, r4];
  const sorted = [...lengths].sort((a, b) => a - b);
  
  const shortest = sorted[0];
  const longest = sorted[3];
  const sumShortestLongest = shortest + longest;
  const sumOtherTwo = sorted[1] + sorted[2];
  
  const shortestIndex = lengths.indexOf(shortest);
  const isGrashof = sumShortestLongest <= sumOtherTwo;
  
  let mechanismType: MechanismType = 'invalid';
  
  if (isGrashof) {
    if (shortestIndex === 0 || shortestIndex === 2) {
      mechanismType = 'double-crank';
    } else if (shortestIndex === 1 || shortestIndex === 3) {
      mechanismType = 'crank-rocker';
    }
  } else {
    mechanismType = 'double-rocker';
  }
  
  const triangleInequality1 = r1 + r2 > r3 && r1 + r3 > r2 && r2 + r3 > r1;
  const triangleInequality2 = r1 + r4 > r3 && r1 + r3 > r4 && r4 + r3 > r1;
  const isValid = triangleInequality1 && triangleInequality2;
  
  if (!isValid) {
    mechanismType = 'invalid';
  }
  
  return {
    isGrashof,
    mechanismType,
    shortest,
    longest,
    sumShortestLongest,
    sumOtherTwo,
    shortestIndex,
  };
}

export function getMechanismTypeName(type: MechanismType): string {
  const names: Record<MechanismType, string> = {
    'crank-rocker': '曲柄摇杆机构',
    'double-crank': '双曲柄机构',
    'double-rocker': '双摇杆机构',
    'invalid': '无效参数',
  };
  return names[type];
}

export function getMechanismDescription(type: MechanismType): string {
  const descriptions: Record<MechanismType, string> = {
    'crank-rocker': '最短杆为连架杆，一曲柄可整周回转，另一摇杆仅能摆动',
    'double-crank': '最短杆为机架，两连架杆均可作整周回转',
    'double-rocker': '不满足格拉霍夫条件，或最短杆为连杆，两连架杆均只能摆动',
    'invalid': '杆长参数不满足机构存在条件，请调整参数',
  };
  return descriptions[type];
}

export function validateTriangleInequality(
  r1: number, r2: number, r3: number, r4: number
): { valid: boolean; message: string } {
  const sorted = [r1, r2, r3, r4].sort((a, b) => a - b);
  const sumShortestThree = sorted[0] + sorted[1] + sorted[2];
  
  if (sorted[3] >= sumShortestThree) {
    return {
      valid: false,
      message: '最长杆长度大于等于其余三杆长度之和，机构无法形成',
    };
  }
  
  const grashof = checkGrashof(r1, r2, r3, r4);
  if (!grashof.isGrashof && grashof.mechanismType === 'invalid') {
    return {
      valid: false,
      message: '不满足三角形不等式，无法形成有效四杆机构',
    };
  }
  
  return { valid: true, message: '参数有效' };
}

export function getGrashofFormula(): string {
  return 'l_min + l_max ≤ l_1 + l_2';
}

export function getGrashofExplanation(): string {
  return '格拉霍夫定理：在铰链四杆机构中，最短杆与最长杆的长度之和小于或等于其余两杆长度之和时，机构存在曲柄。';
}
