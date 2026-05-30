import { Element } from '@/types';

export function getElementStiffnessMatrix(element: Element): number[][] {
  const { E, I, A, L } = element;
  const k = [
    [E * A / L, 0, 0, -E * A / L, 0, 0],
    [0, 12 * E * I / (L * L * L), 6 * E * I / (L * L), 0, -12 * E * I / (L * L * L), 6 * E * I / (L * L)],
    [0, 6 * E * I / (L * L), 4 * E * I / L, 0, -6 * E * I / (L * L), 2 * E * I / L],
    [-E * A / L, 0, 0, E * A / L, 0, 0],
    [0, -12 * E * I / (L * L * L), -6 * E * I / (L * L), 0, 12 * E * I / (L * L * L), -6 * E * I / (L * L)],
    [0, 6 * E * I / (L * L), 2 * E * I / L, 0, -6 * E * I / (L * L), 4 * E * I / L],
  ];
  return k;
}

export function assembleGlobalStiffness(
  elements: Element[],
  nodeCount: number
): number[][] {
  const dofPerNode = 3;
  const totalDof = nodeCount * dofPerNode;
  const K: number[][] = Array(totalDof)
    .fill(null)
    .map(() => Array(totalDof).fill(0));

  elements.forEach((element) => {
    const ke = getElementStiffnessMatrix(element);
    const dofIndices = [
      element.node1 * dofPerNode,
      element.node1 * dofPerNode + 1,
      element.node1 * dofPerNode + 2,
      element.node2 * dofPerNode,
      element.node2 * dofPerNode + 1,
      element.node2 * dofPerNode + 2,
    ];

    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 6; j++) {
        K[dofIndices[i]][dofIndices[j]] += ke[i][j];
      }
    }
  });

  return K;
}

export function applyConstraints(
  K: number[][],
  F: number[],
  fixedDofs: number[]
): { K: number[][]; F: number[] } {
  const n = K.length;
  const Kc = K.map((row) => [...row]);
  const Fc = [...F];

  fixedDofs.forEach((dof) => {
    for (let i = 0; i < n; i++) {
      Kc[dof][i] = 0;
      Kc[i][dof] = 0;
    }
    Kc[dof][dof] = 1;
    Fc[dof] = 0;
  });

  return { K: Kc, F: Fc };
}
