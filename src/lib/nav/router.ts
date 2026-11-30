import { NavNode, NavigationMode, NavigationRoute, RouteStep } from '../../data/types';
import { nodes, getRoomById } from '../../data/building';
import { NavigationGraph, defaultGraph } from './graph';
import { BlockedEdge } from '../../store/useNavStore';

// Simple binary min-heap for priority queue
class PriorityQueue<T> {
  private items: { item: T; priority: number }[] = [];

  push(item: T, priority: number) {
    this.items.push({ item, priority });
    this.bubbleUp(this.items.length - 1);
  }

  pop(): T | undefined {
    if (this.items.length === 0) return undefined;
    const top = this.items[0];
    const bottom = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = bottom;
      this.sinkDown(0);
    }
    return top.item;
  }

  isEmpty(): boolean {
    return this.items.length === 0;
  }

  private bubbleUp(n: number) {
    const element = this.items[n];
    while (n > 0) {
      const parentN = Math.floor((n - 1) / 2);
      const parent = this.items[parentN];
      if (element.priority >= parent.priority) break;
      this.items[n] = parent;
      this.items[parentN] = element;
      n = parentN;
    }
  }

  private sinkDown(n: number) {
    const length = this.items.length;
    const element = this.items[n];
    while (true) {
      const leftChildN = 2 * n + 1;
      const rightChildN = 2 * n + 2;
      let swap: number | null = null;
      let leftScore = 0;

      if (leftChildN < length) {
        leftScore = this.items[leftChildN].priority;
        if (leftScore < element.priority) {
          swap = leftChildN;
        }
      }

      if (rightChildN < length) {
        const rightScore = this.items[rightChildN].priority;
        if (swap === null ? rightScore < element.priority : rightScore < leftScore) {
          swap = rightChildN;
        }
      }

      if (swap === null) break;
      this.items[n] = this.items[swap];
      this.items[swap] = element;
      n = swap;
    }
  }
}

export interface RouteOptions {
  mode?: NavigationMode;
  blockedEdges?: BlockedEdge[];
  destinationRoomId?: string;
  graph?: NavigationGraph;
}

export function findRoute(
  startNodeId: string,
  destinationNodeId: string,
  options: RouteOptions = {}
): NavigationRoute | null {
  const {
    mode = 'fastest',
    blockedEdges = [],
    destinationRoomId,
    graph = defaultGraph,
  } = options;

  const startNode = graph.nodes[startNodeId];
  const destNode = graph.nodes[destinationNodeId];

  if (!startNode || !destNode) {
    return null;
  }

  if (startNodeId === destinationNodeId) {
    return {
      path: [startNodeId],
      nodes: [startNode],
      totalDistance: 0,
      estimatedSeconds: 0,
      steps: [
        {
          id: 'step-0',
          instruction: 'You are already at your destination.',
          fromNodeId: startNodeId,
          toNodeId: destinationNodeId,
          distance: 0,
          direction: 'arrive',
          floor: startNode.floor,
        },
      ],
      floorsCovered: [startNode.floor],
      isAccessible: true,
      hasStairs: false,
      hasLift: false,
      timestamp: Date.now(),
    };
  }

  const openSet = new PriorityQueue<string>();
  const cameFrom = new Map<string, { fromNodeId: string; edgeDistance: number; edgeType: string }>();
  const gScore = new Map<string, number>();
  const fScore = new Map<string, number>();

  gScore.set(startNodeId, 0);
  fScore.set(startNodeId, graph.heuristic(startNodeId, destinationNodeId));
  openSet.push(startNodeId, fScore.get(startNodeId)!);

  const visited = new Set<string>();

  while (!openSet.isEmpty()) {
    const current = openSet.pop()!;

    if (current === destinationNodeId) {
      // Reconstruct path
      return buildRoute(
        startNodeId,
        destinationNodeId,
        cameFrom,
        destinationRoomId,
        mode,
        graph
      );
    }

    if (visited.has(current)) continue;
    visited.add(current);

    const neighbors = graph.getNeighbors(current, mode, blockedEdges);
    const currentG = gScore.get(current) ?? Infinity;

    for (const { nodeId: neighborId, edge, distance } of neighbors) {
      if (visited.has(neighborId)) continue;

      const edgeWeight = graph.getEdgeWeight(edge, mode);
      const tentativeG = currentG + edgeWeight;
      const neighborG = gScore.get(neighborId) ?? Infinity;

      if (tentativeG < neighborG) {
        cameFrom.set(neighborId, {
          fromNodeId: current,
          edgeDistance: distance,
          edgeType: edge.type,
        });
        gScore.set(neighborId, tentativeG);
        const f = tentativeG + graph.heuristic(neighborId, destinationNodeId);
        fScore.set(neighborId, f);
        openSet.push(neighborId, f);
      }
    }
  }

  // No path found
  return null;
}

function buildRoute(
  startNodeId: string,
  destNodeId: string,
  cameFrom: Map<string, { fromNodeId: string; edgeDistance: number; edgeType: string }>,
  destinationRoomId?: string,
  mode: NavigationMode = 'fastest',
  graph: NavigationGraph = defaultGraph
): NavigationRoute {
  const path: string[] = [destNodeId];
  let curr = destNodeId;
  let totalDistance = 0;
  let hasStairs = false;
  let hasLift = false;

  while (cameFrom.has(curr)) {
    const stepInfo = cameFrom.get(curr)!;
    totalDistance += stepInfo.edgeDistance;
    if (stepInfo.edgeType === 'stairs') hasStairs = true;
    if (stepInfo.edgeType === 'lift') hasLift = true;
    curr = stepInfo.fromNodeId;
    path.unshift(curr);
  }

  const pathNodes = path.map((id) => graph.nodes[id] || nodes[id]).filter(Boolean);
  const floorsCovered = Array.from(new Set(pathNodes.map((n) => n.floor))).sort((a, b) => a - b);
  
  // Turn-by-turn generation
  const steps = generateSteps(pathNodes, destinationRoomId);

  // Approximate walking speed = 1.2 m/s
  // Plus additional 15s per floor change if using lift/stairs
  const floorChanges = Math.abs(pathNodes[pathNodes.length - 1].floor - pathNodes[0].floor);
  const estimatedSeconds = Math.round(totalDistance / 1.2) + floorChanges * 15;

  return {
    path,
    nodes: pathNodes,
    totalDistance: Math.round(totalDistance * 10) / 10,
    estimatedSeconds,
    steps,
    floorsCovered,
    isAccessible: !hasStairs,
    hasStairs,
    hasLift,
    timestamp: Date.now(),
  };
}

function generateSteps(pathNodes: NavNode[], destinationRoomId?: string): RouteStep[] {
  if (pathNodes.length <= 1) {
    return [
      {
        id: 'step-0',
        instruction: 'You have reached your destination.',
        fromNodeId: pathNodes[0]?.id || '',
        toNodeId: pathNodes[0]?.id || '',
        distance: 0,
        direction: 'arrive',
        floor: pathNodes[0]?.floor || 0,
      },
    ];
  }

  const steps: RouteStep[] = [];
  const destRoom = destinationRoomId ? getRoomById(destinationRoomId) : null;
  const destName = destRoom ? `${destRoom.name} (${destRoom.number})` : (pathNodes[pathNodes.length - 1].name || 'Destination');

  let i = 0;
  let stepIndex = 1;

  while (i < pathNodes.length - 1) {
    const current = pathNodes[i];
    const next = pathNodes[i + 1];

    // Floor transition check
    if (current.floor !== next.floor) {
      const isUp = next.floor > current.floor;
      const isLift = current.type === 'lift' || next.type === 'lift';
      const dir = isLift
        ? (isUp ? 'lift-up' : 'lift-down')
        : (isUp ? 'up-stairs' : 'down-stairs');

      const transitName = isLift ? 'Central Lift' : 'stairs';
      const instruction = isLift
        ? `Take the Central Lift ${isUp ? 'UP' : 'DOWN'} to Floor ${next.floor}`
        : `Take the stairs ${isUp ? 'UP' : 'DOWN'} to Floor ${next.floor}`;

      // Calculate vertical segment span if multiple consecutive elevator hops
      let endFloor = next.floor;
      let j = i + 1;
      while (j < pathNodes.length - 1 && pathNodes[j + 1].floor !== pathNodes[j].floor) {
        j++;
        endFloor = pathNodes[j].floor;
      }
      const dist = Math.abs(endFloor - current.floor) * 4.0;

      steps.push({
        id: `step-${stepIndex++}`,
        instruction: isLift
          ? `Take the Central Lift to Floor ${endFloor}`
          : `Take ${current.name || 'stairs'} to Floor ${endFloor}`,
        fromNodeId: current.id,
        toNodeId: pathNodes[j].id,
        distance: dist,
        direction: dir,
        floor: current.floor,
        targetFloor: endFloor,
      });

      i = j;
      continue;
    }

    // Horizontal segment on the same floor
    // Look ahead to group straight line segments along corridors
    let accumulatedDistance = 0;
    let k = i;
    let lastDir: 'straight' | 'left' | 'right' = 'straight';

    // Vector from previous step if available
    let prevVector = i > 0 && pathNodes[i - 1].floor === current.floor
      ? { x: current.x - pathNodes[i - 1].x, y: current.y - pathNodes[i - 1].y }
      : null;

    const currentVector = { x: next.x - current.x, y: next.y - current.y };
    const segDist = Math.sqrt(currentVector.x * currentVector.x + currentVector.y * currentVector.y);
    accumulatedDistance += segDist;

    if (prevVector) {
      // Cross product to find turn direction: v1.x * v2.y - v1.y * v2.x
      const cross = prevVector.x * currentVector.y - prevVector.y * currentVector.x;
      const dot = prevVector.x * currentVector.x + prevVector.y * currentVector.y;
      
      if (Math.abs(cross) > 0.05) {
        lastDir = cross > 0 ? 'left' : 'right';
      } else if (dot < -0.1) {
        lastDir = 'right'; // sharp turn / turnaround
      } else {
        lastDir = 'straight';
      }
    } else {
      lastDir = 'straight';
    }

    // Merge subsequent straight steps on same corridor line
    while (
      k + 2 < pathNodes.length &&
      pathNodes[k + 2].floor === current.floor &&
      pathNodes[k + 2].type !== 'lift' &&
      pathNodes[k + 2].type !== 'stairs'
    ) {
      const vA = { x: pathNodes[k + 1].x - pathNodes[k].x, y: pathNodes[k + 1].y - pathNodes[k].y };
      const vB = { x: pathNodes[k + 2].x - pathNodes[k + 1].x, y: pathNodes[k + 2].y - pathNodes[k + 1].y };
      const cross = vA.x * vB.y - vA.y * vB.x;
      const dot = vA.x * vB.x + vA.y * vB.y;
      
      // If continuing straight (same direction)
      if (Math.abs(cross) < 0.1 && dot > 0) {
        const nextDist = Math.sqrt(vB.x * vB.x + vB.y * vB.y);
        accumulatedDistance += nextDist;
        k++;
      } else {
        break;
      }
    }

    const roundedDist = Math.max(1, Math.round(accumulatedDistance));
    let instruction = '';

    if (i === 0) {
      instruction = `Start from ${current.name || 'current location'}, head straight ${roundedDist}m along the corridor`;
    } else if (lastDir === 'left') {
      instruction = `Turn left and continue ${roundedDist}m down the corridor`;
    } else if (lastDir === 'right') {
      instruction = `Turn right and continue ${roundedDist}m down the corridor`;
    } else {
      instruction = `Continue straight for ${roundedDist}m`;
    }

    // Landmark mention
    let landmark: string | undefined;
    if (pathNodes[k + 1].name && pathNodes[k + 1].name?.includes('Junction')) {
      landmark = pathNodes[k + 1].name;
    }

    steps.push({
      id: `step-${stepIndex++}`,
      instruction,
      fromNodeId: current.id,
      toNodeId: pathNodes[k + 1].id,
      distance: Math.round(accumulatedDistance * 10) / 10,
      direction: lastDir,
      floor: current.floor,
      landmark,
    });

    i = k + 1;
  }

  // Final arrival step
  const lastNode = pathNodes[pathNodes.length - 1];
  steps.push({
    id: `step-${stepIndex}`,
    instruction: `You have arrived at ${destName} on Floor ${lastNode.floor}.`,
    fromNodeId: lastNode.id,
    toNodeId: lastNode.id,
    distance: 0,
    direction: 'arrive',
    floor: lastNode.floor,
  });

  return steps;
}
