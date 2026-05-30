import { Node, Element, BeamParams, StructureType } from '@/types';

export function generateNodes(length: number, elementCount: number): Node[] {
  const nodes: Node[] = [];
  const dx = length / elementCount;
  for (let i = 0; i <= elementCount; i++) {
    nodes.push({
      id: i,
      x: i * dx,
      y: 0,
      dx: 0,
      dy: 0,
      rotation: 0,
      fixed: { x: false, y: false, rotation: false },
    });
  }
  return nodes;
}

export function generateElements(
  nodes: Node[],
  params: BeamParams
): Element[] {
  const elements: Element[] = [];
  const { E, width, height } = params;
  const I = (width * Math.pow(height, 3)) / 12;
  const A = width * height;

  for (let i = 0; i < nodes.length - 1; i++) {
    const node1 = nodes[i];
    const node2 = nodes[i + 1];
    const L = Math.abs(node2.x - node1.x);
    elements.push({
      id: i,
      node1: i,
      node2: i + 1,
      E,
      I,
      A,
      L,
    });
  }
  return elements;
}

export function applyBoundaryConditions(
  nodes: Node[],
  structureType: StructureType
): Node[] {
  const updatedNodes = nodes.map((n) => ({ ...n, fixed: { ...n.fixed } }));
  const lastIndex = updatedNodes.length - 1;

  switch (structureType) {
    case 'cantilever':
      updatedNodes[0].fixed = { x: true, y: true, rotation: true };
      break;
    case 'simple':
      updatedNodes[0].fixed = { x: true, y: true, rotation: false };
      updatedNodes[lastIndex].fixed = { x: false, y: true, rotation: false };
      break;
    case 'fixed-fixed':
      updatedNodes[0].fixed = { x: true, y: true, rotation: true };
      updatedNodes[lastIndex].fixed = { x: true, y: true, rotation: true };
      break;
    case 'overhang': {
      const midIndex = Math.floor(updatedNodes.length * 0.3);
      updatedNodes[0].fixed = { x: false, y: true, rotation: false };
      updatedNodes[midIndex].fixed = { x: true, y: true, rotation: false };
      break;
    }
  }

  return updatedNodes;
}

export function createLoadVector(
  nodes: Node[],
  params: BeamParams,
  structureType: StructureType
): number[] {
  const { load, loadPosition, loadType, length } = params;
  const dofPerNode = 3;
  const totalDof = nodes.length * dofPerNode;
  const F = new Array(totalDof).fill(0);

  switch (loadType) {
    case 'end': {
      let loadNodeIndex: number;
      if (structureType === 'cantilever' || structureType === 'overhang') {
        loadNodeIndex = nodes.length - 1;
      } else {
        loadNodeIndex = Math.floor(nodes.length * loadPosition);
      }
      F[loadNodeIndex * dofPerNode + 1] = -load;
      break;
    }
    case 'point': {
      const loadX = length * loadPosition;
      let loadNodeIndex = 0;
      let minDist = Infinity;
      nodes.forEach((node, i) => {
        const dist = Math.abs(node.x - loadX);
        if (dist < minDist) {
          minDist = dist;
          loadNodeIndex = i;
        }
      });
      F[loadNodeIndex * dofPerNode + 1] = -load;
      break;
    }
    case 'uniform': {
      const loadPerNode = (load * length) / (nodes.length - 1);
      for (let i = 0; i < nodes.length; i++) {
        F[i * dofPerNode + 1] = -loadPerNode;
      }
      break;
    }
  }

  return F;
}
