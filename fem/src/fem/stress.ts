import { Node, Element } from '@/types';

export function calculateElementStresses(
  elements: Element[],
  nodes: Node[],
  beamHeight: number
): Element[] {
  return elements.map((element) => {
    const node1 = nodes[element.node1];
    const node2 = nodes[element.node2];

    const d1 = node1.dy || 0;
    const d2 = node2.dy || 0;
    const r1 = node1.rotation || 0;
    const r2 = node2.rotation || 0;

    const L = element.L;
    const h = beamHeight;

    const d2u_dx2 = (6 * d1) / (L * L) + (2 * r1) / L - (6 * d2) / (L * L) + (4 * r2) / L;

    const M = element.E * element.I * d2u_dx2;

    const stressTop = (-M * h / 2) / element.I;
    const stressBottom = (M * h / 2) / element.I;

    return {
      ...element,
      stressTop,
      stressBottom,
      stress: Math.max(Math.abs(stressTop), Math.abs(stressBottom)),
    };
  });
}

export function getMaxDeflection(nodes: Node[]): number {
  let maxDy = 0;
  nodes.forEach((node) => {
    const dy = Math.abs(node.dy || 0);
    if (dy > maxDy) {
      maxDy = dy;
    }
  });
  return maxDy;
}

export function getStressRange(elements: Element[]): { maxStress: number; minStress: number } {
  let maxStress = -Infinity;
  let minStress = Infinity;

  elements.forEach((element) => {
    if (element.stressTop !== undefined) {
      maxStress = Math.max(maxStress, element.stressTop);
      minStress = Math.min(minStress, element.stressTop);
    }
    if (element.stressBottom !== undefined) {
      maxStress = Math.max(maxStress, element.stressBottom);
      minStress = Math.min(minStress, element.stressBottom);
    }
  });

  return {
    maxStress: maxStress === -Infinity ? 0 : maxStress,
    minStress: minStress === Infinity ? 0 : minStress,
  };
}
