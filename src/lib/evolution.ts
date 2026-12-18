import type { EvolutionDetailLabel, EvolutionNode } from "@/types/pokedex";

export interface EvolutionEdge {
  from: EvolutionNode;
  to: EvolutionNode;
  conditions: EvolutionDetailLabel[];
}

export function isSingleStage(root: EvolutionNode): boolean {
  return root.evolvesTo.length === 0;
}

export function flattenEvolutionEdges(root: EvolutionNode): EvolutionEdge[] {
  const edges: EvolutionEdge[] = [];
  const visited = new Set<number>();

  function walk(node: EvolutionNode): void {
    if (visited.has(node.dexNumber)) return;
    visited.add(node.dexNumber);

    for (const child of node.evolvesTo) {
      edges.push({
        from: node,
        to: child,
        conditions: child.conditions,
      });
      walk(child);
    }
  }

  walk(root);
  return edges;
}
