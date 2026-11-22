export type RoomType = 
  | 'classroom' 
  | 'hod' 
  | 'staff' 
  | 'lab' 
  | 'washroom' 
  | 'seminar' 
  | 'stairs' 
  | 'lift' 
  | 'exit' 
  | 'facility';

export type Department = 
  | 'ECE' 
  | 'ISE' 
  | 'CSE' 
  | 'Math' 
  | 'Chemistry' 
  | 'Physics' 
  | 'Administration' 
  | 'General';

export interface RoomBounds {
  x: number;     // Center X relative to floor origin (meters)
  y: number;     // Center Y / Z depth in 3D (meters)
  width: number; // Width along X axis
  depth: number; // Depth along Y/Z axis
}

export interface Room {
  id: string;
  number: string;
  name: string;
  floor: number; // 0 to 6
  type: RoomType;
  department?: Department;
  doorNodeId: string;
  bounds: RoomBounds;
  verified: boolean;
  confirmReason?: string | null;
  aliases: string[];
  description?: string | null;
  accessible: boolean;
  occupant?: string | null;
  capacity?: number;
}

export type NavNodeType = 'corridor' | 'junction' | 'door' | 'stairs' | 'lift' | 'exit';

export interface NavNode {
  id: string;
  floor: number;
  x: number;
  y: number;
  type: NavNodeType;
  name?: string;
  roomId?: string;
  isExit?: boolean;
  accessible?: boolean;
}

export type EdgeType = 'corridor' | 'stairs' | 'lift' | 'door' | 'exit';

export interface NavEdge {
  id: string;
  from: string;
  to: string;
  distance: number; // in meters (approximate)
  isApproximate: boolean;
  accessible: boolean;
  type: EdgeType;
  bidirectional: boolean;
}

export interface FloorInfo {
  floor: number;
  name: string;
  shortName: string;
  description: string;
  elevation: number; // in meters for 3D stacking
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}

export interface DepartmentInfo {
  id: Department;
  name: string;
  fullName: string;
  description: string;
  color: string;
  floors: number[];
  hodRoomNumber?: string;
}

export interface BuildingData {
  metadata: {
    name: string;
    code: string;
    floorsCount: number;
    groundFloor: number;
    topFloor: number;
    walkingSpeedMps: number;
    units: string;
    approximateDistances: boolean;
  };
  floors: FloorInfo[];
  rooms: Record<string, Room>;
  nodes: Record<string, NavNode>;
  edges: NavEdge[];
  departments: DepartmentInfo[];
}

export type NavigationMode = 'fastest' | 'accessible' | 'avoid-stairs';

export interface RouteStep {
  id: string;
  instruction: string;
  fromNodeId: string;
  toNodeId: string;
  distance: number;
  direction: 'straight' | 'left' | 'right' | 'up-stairs' | 'down-stairs' | 'lift-up' | 'lift-down' | 'arrive';
  floor: number;
  targetFloor?: number;
  landmark?: string;
}

export interface NavigationRoute {
  path: string[];
  nodes: NavNode[];
  totalDistance: number;
  estimatedSeconds: number;
  steps: RouteStep[];
  floorsCovered: number[];
  isAccessible: boolean;
  hasStairs: boolean;
  hasLift: boolean;
  timestamp: number;
}
