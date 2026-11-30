export * from './schema';

export type NavigationMode = 'fastest' | 'accessible' | 'avoid-stairs';

export interface RouteStep {
  id: string;
  instruction: string;
  fromNodeId: string;
  toNodeId: string;
  distance: number;
  direction: 'straight' | 'left' | 'right' | 'up-stairs' | 'down-stairs' | 'lift-up' | 'lift-down' | 'enter-building' | 'exit-building' | 'arrive';
  floor: number;
  targetFloor?: number;
  landmark?: string;
  isOutdoor?: boolean;
}

export interface NavigationRoute {
  path: string[];
  nodes: import('./schema').NavNode[];
  totalDistance: number;
  estimatedSeconds: number;
  steps: RouteStep[];
  floorsCovered: number[];
  isAccessible: boolean;
  hasStairs: boolean;
  hasLift: boolean;
  timestamp: number;
}
