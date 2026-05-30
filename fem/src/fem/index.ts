import { Node, Element, BeamParams, StructureType, FEMResult } from '@/types';
import { generateNodes, generateElements, applyBoundaryConditions, createLoadVector } from './mesh';
import { assembleGlobalStiffness, applyConstraints } from './stiffness';
import { solveDisplacements, calculateReactions } from './solver';
import { calculateElementStresses, getMaxDeflection, getStressRange } from './stress';

export function performFEMAnalysis(
  params: BeamParams,
  structureType: StructureType
): FEMResult {
  const { length, elementCount, height } = params;

  let nodes: Node[] = generateNodes(length, elementCount);
  nodes = applyBoundaryConditions(nodes, structureType);

  const elements: Element[] = generateElements(nodes, params);

  const F = createLoadVector(nodes, params, structureType);
  let K = assembleGlobalStiffness(elements, nodes.length);

  const fixedDofs: number[] = [];
  const dofPerNode = 3;
  nodes.forEach((node, i) => {
    if (node.fixed?.x) fixedDofs.push(i * dofPerNode);
    if (node.fixed?.y) fixedDofs.push(i * dofPerNode + 1);
    if (node.fixed?.rotation) fixedDofs.push(i * dofPerNode + 2);
  });

  const constrained = applyConstraints(K, F, fixedDofs);
  K = constrained.K;
  const Fc = constrained.F;

  const displacements = solveDisplacements(K, Fc);

  nodes = nodes.map((node, i) => ({
    ...node,
    dx: displacements[i * dofPerNode],
    dy: displacements[i * dofPerNode + 1],
    rotation: displacements[i * dofPerNode + 2],
  }));

  const elementsWithStress = calculateElementStresses(elements, nodes, height);

  const reactions = calculateReactions(K, displacements, fixedDofs);
  const reactionList: { nodeId: number; x: number; y: number; moment: number }[] = [];
  nodes.forEach((node, i) => {
    if (node.fixed?.x || node.fixed?.y || node.fixed?.rotation) {
      reactionList.push({
        nodeId: i,
        x: reactions.get(i * dofPerNode) || 0,
        y: reactions.get(i * dofPerNode + 1) || 0,
        moment: reactions.get(i * dofPerNode + 2) || 0,
      });
    }
  });

  const { maxStress, minStress } = getStressRange(elementsWithStress);

  return {
    nodes,
    elements: elementsWithStress,
    maxDeflection: getMaxDeflection(nodes),
    maxStress,
    minStress,
    reactions: reactionList,
  };
}

export * from './mesh';
export * from './stiffness';
export * from './solver';
export * from './stress';
