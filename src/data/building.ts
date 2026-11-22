import rawData from './building.json';
import { BuildingData, Room, NavNode, NavEdge, FloorInfo, DepartmentInfo } from './types';

export const buildingData: BuildingData = rawData as unknown as BuildingData;

export const floors: FloorInfo[] = buildingData.floors;
export const rooms: Record<string, Room> = buildingData.rooms;
export const roomsList: Room[] = Object.values(buildingData.rooms);
export const nodes: Record<string, NavNode> = buildingData.nodes;
export const edges: NavEdge[] = buildingData.edges;
export const departments: DepartmentInfo[] = buildingData.departments;

export function getRoomById(id: string): Room | undefined {
  return rooms[id];
}

export function getRoomByNumber(number: string): Room | undefined {
  const norm = number.trim().toLowerCase();
  return roomsList.find((r) => r.number.toLowerCase() === norm);
}

export function getRoomsByFloor(floor: number): Room[] {
  return roomsList.filter((r) => r.floor === floor);
}

export function getRoomsByDepartment(department: string): Room[] {
  const norm = department.trim().toLowerCase();
  return roomsList.filter((r) => r.department?.toLowerCase() === norm);
}

export function getNodeById(id: string): NavNode | undefined {
  return nodes[id];
}

export function getUnverifiedRooms(): Room[] {
  return roomsList.filter((r) => !r.verified);
}

export function getDepartmentInfo(deptId: string): DepartmentInfo | undefined {
  return departments.find((d) => d.id.toLowerCase() === deptId.toLowerCase());
}
