export function gaussianElimination(A: number[][], b: number[]): number[] {
  const n = A.length;
  const augmented = A.map((row, i) => [...row, b[i]]);

  for (let pivot = 0; pivot < n - 1; pivot++) {
    let maxRow = pivot;
    for (let row = pivot + 1; row < n; row++) {
      if (Math.abs(augmented[row][pivot]) > Math.abs(augmented[maxRow][pivot])) {
        maxRow = row;
      }
    }
    [augmented[pivot], augmented[maxRow]] = [augmented[maxRow], augmented[pivot]];

    for (let row = pivot + 1; row < n; row++) {
      const factor = augmented[row][pivot] / augmented[pivot][pivot];
      for (let col = pivot; col <= n; col++) {
        augmented[row][col] -= factor * augmented[pivot][col];
      }
    }
  }

  const x = new Array(n).fill(0);
  for (let row = n - 1; row >= 0; row--) {
    let sum = augmented[row][n];
    for (let col = row + 1; col < n; col++) {
      sum -= augmented[row][col] * x[col];
    }
    x[row] = sum / augmented[row][row];
  }

  return x;
}

export function solveDisplacements(
  K: number[][],
  F: number[]
): number[] {
  try {
    return gaussianElimination(K, F);
  } catch (error) {
    console.error('求解失败:', error);
    return new Array(F.length).fill(0);
  }
}

export function calculateReactions(
  K: number[][],
  displacements: number[],
  fixedDofs: number[]
): Map<number, number> {
  const reactions = new Map<number, number>();
  const n = K.length;

  fixedDofs.forEach((dof) => {
    let reaction = 0;
    for (let i = 0; i < n; i++) {
      reaction += K[dof][i] * displacements[i];
    }
    reactions.set(dof, reaction);
  });

  return reactions;
}
