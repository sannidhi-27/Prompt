import { campusDataService } from '../services/campusDataService';
import { Room, NavNode, NavEdge, FloorInfo, Department, Building, Facility } from './types';

const config = campusDataService.getConfig();

export const campusMetadata = config.metadata;
export const buildings: Building[] = config.buildings;
export const floors: FloorInfo[] = config.floors;
export const rooms: Record<string, Room> = config.rooms;
export const roomsList: Room[] = Object.values(config.rooms);
export const nodes: Record<string, NavNode> = config.nodes;
export const edges: NavEdge[] = config.edges;
export const departments: Department[] = config.departments;
export const facilities: Facility[] = config.facilities;

export function getBuildingById(id: string): Building | undefined {
  return buildings.find((b) => b.id === id);
}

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

export function getDepartmentInfo(deptId: string): Department | undefined {
  return departments.find((d) => d.id.toLowerCase() === deptId.toLowerCase());
}
