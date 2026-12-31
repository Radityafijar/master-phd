export type DependencyEdge = {
  taskId: string;
  dependsOnId: string;
};

export function wouldCreateCycle(
  edges: DependencyEdge[],
  taskId: string,
  dependsOnId: string,
): boolean {
  if (taskId === dependsOnId) {
    return true;
  }

  const blockers = new Map<string, string[]>();
  for (const edge of edges) {
    const current = blockers.get(edge.taskId) ?? [];
    current.push(edge.dependsOnId);
    blockers.set(edge.taskId, current);
  }

  const stack = [dependsOnId];
  const seen = new Set<string>();
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current === taskId) {
      return true;
    }
    if (seen.has(current)) {
      continue;
    }
    seen.add(current);
    for (const next of blockers.get(current) ?? []) {
      stack.push(next);
    }
  }
  return false;
}

export function incompleteBlockers<T extends { status: string; title: string }>(
  dependencies: Array<{ dependsOn: T }>,
): T[] {
  return dependencies
    .map((item) => item.dependsOn)
    .filter((task) => task.status !== "DONE");
}
