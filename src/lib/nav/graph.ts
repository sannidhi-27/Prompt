import { NavNode, NavEdge, NavigationMode } from '../../data/types';
import { campusDataService } from '../../services/campusDataService';
import { nodes as defaultBuildingNodes, edges as defaultBuildingEdges } from '../../data/building';
import { BlockedEdge } from '../../store/useNavStore';

export interface AdjacencyItem {
  nodeId: string;
  edge: NavEdge;
  distance: number;
}

export class NavigationGraph {
  nodes: Record<string, NavNode>;
  edges: NavEdge[];
  adjacency: Map<string, AdjacencyItem[]>;

  constructor(
    nodeMap?: Record<string, NavNode>,
    edgeList?: NavEdge[]
  ) {
    this.nodes = nodeMap || campusDataService.getNodes() || defaultBuildingNodes;
    this.edges = edgeList || campusDataService.getEdges() || defaultBuildingEdges;
    this.adjacency = new Map();
    this.buildAdjacency();
  }

  public rebuild(nodeMap?: Record<string, NavNode>, edgeList?: NavEdge[]) {
    this.nodes = nodeMap || campusDataService.getNodes() || defaultBuildingNodes;
    this.edges = edgeList || campusDataService.getEdges() || defaultBuildingEdges;
    this.adjacency.clear();
    this.buildAdjacency();
  }

  private buildAdjacency() {
    for (const nodeId of Object.keys(this.nodes)) {
      this.adjacency.set(nodeId, []);
    }

    for (const edge of this.edges) {
      if (!this.nodes[edge.from] || !this.nodes[edge.to]) continue;

      this.adjacency.get(edge.from)?.push({
        nodeId: edge.to,
        edge,
        distance: edge.distance,
      });

      if (edge.bidirectional) {
        this.adjacency.get(edge.to)?.push({
          nodeId: edge.from,
          edge,
          distance: edge.distance,
        });
      }
    }
  }

  getNeighbors(
    nodeId: string,
    mode: NavigationMode = 'fastest',
    blockedEdges: BlockedEdge[] = []
  ): AdjacencyItem[] {
    const rawNeighbors = this.adjacency.get(nodeId) || [];

    return rawNeighbors.filter(({ nodeId: targetId, edge }) => {
      // 1. Check if edge is blocked
      const isBlocked = blockedEdges.some(
        (b) =>
          (b.from === edge.from && b.to === edge.to) ||
          (b.from === edge.to && b.to === edge.from) ||
          (b.from === nodeId && b.to === targetId) ||
          (b.from === targetId && b.to === nodeId)
      );
      if (isBlocked) return false;

      // 2. Mode restrictions
      if (mode === 'accessible') {
        // In accessible mode: stairs are forbidden
        if (edge.type === 'stairs' || !edge.accessible) {
          return false;
        }
      }

      return true;
    });
  }

  getEdgeWeight(edge: NavEdge, mode: NavigationMode): number {
    let weight = edge.distance;

    if (mode === 'avoid-stairs') {
      if (edge.type === 'stairs') {
        // High penalty for stairs to prioritize lifts
        weight += 80.0;
      } else if (edge.type === 'lift') {
        // Small bias towards lift
        weight *= 0.9;
      }
    } else if (mode === 'fastest') {
      if (edge.type === 'lift') {
        // Realistic lift waiting + door operating time equivalent (about 12 meters walking equivalent)
        weight += 10.0;
      }
    }

    return weight;
  }

  heuristic(nodeAId: string, nodeBId: string): number {
    const a = this.nodes[nodeAId];
    const b = this.nodes[nodeBId];
    if (!a || !b) return 0;

    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = (a.floor - b.floor) * 4.0;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }
}

export const defaultGraph = new NavigationGraph();
