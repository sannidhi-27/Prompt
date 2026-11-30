import Fuse, { IFuseOptions } from 'fuse.js';
import { Room, Building } from '../../data/types';
import { roomsList } from '../../data/building';
import { campusDataService } from '../../services/campusDataService';

export interface SearchFilters {
  floor?: number | null;
  department?: string | null;
  type?: string | null;
  accessibleOnly?: boolean;
  verifiedOnly?: boolean;
  category?: 'all' | 'rooms' | 'buildings' | 'faculty' | 'labs' | 'facilities';
}

export interface UnifiedSearchResult {
  id: string;
  kind: 'room' | 'building' | 'facility';
  title: string;
  subtitle: string;
  code?: string;
  badge: string;
  floor?: number;
  doorNodeId?: string;
  room?: Room;
  building?: Building;
}

// 1. Fuse index for Rooms
const roomFuseOptions: IFuseOptions<Room> = {
  keys: [
    { name: 'number', weight: 0.4 },
    { name: 'aliases', weight: 0.3 },
    { name: 'name', weight: 0.2 },
    { name: 'department', weight: 0.1 },
    { name: 'description', weight: 0.05 },
    { name: 'occupant', weight: 0.15 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
  minMatchCharLength: 1,
  includeScore: true,
};
const roomFuse = new Fuse(roomsList, roomFuseOptions);

// 2. Fuse index for Buildings
const buildings = campusDataService.getBuildings();
const buildingFuseOptions: IFuseOptions<Building> = {
  keys: [
    { name: 'name', weight: 0.5 },
    { name: 'code', weight: 0.3 },
    { name: 'description', weight: 0.1 },
    { name: 'amenities', weight: 0.2 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
  minMatchCharLength: 1,
  includeScore: true,
};
const buildingFuse = new Fuse(buildings, buildingFuseOptions);

export function searchUnified(query: string, category: string = 'all'): UnifiedSearchResult[] {
  const trimmed = query.trim().toLowerCase();
  const results: UnifiedSearchResult[] = [];

  // Search buildings if relevant
  if (category === 'all' || category === 'buildings') {
    if (!trimmed) {
      buildings.slice(0, 3).forEach((b) => {
        results.push({
          id: b.id,
          kind: 'building',
          title: b.name,
          subtitle: `${b.floorsCount} Floors • ${b.category}`,
          code: b.code,
          badge: 'BUILDING',
          building: b,
        });
      });
    } else {
      const bRes = buildingFuse.search(trimmed).map((r) => r.item);
      bRes.forEach((b) => {
        results.push({
          id: b.id,
          kind: 'building',
          title: b.name,
          subtitle: `${b.floorsCount} Floors • ${b.category}`,
          code: b.code,
          badge: 'BUILDING',
          building: b,
        });
      });
    }
  }

  // Search rooms
  if (category !== 'buildings') {
    let roomItems: Room[] = [];
    if (!trimmed) {
      roomItems = roomsList.slice(0, 15);
    } else {
      const exactMatch = roomsList.find(
        (r) => r.number.toLowerCase() === trimmed
      );
      const fuseResults = roomFuse.search(trimmed).map((res) => res.item);

      if (exactMatch && !fuseResults.some((r) => r.id === exactMatch.id)) {
        roomItems = [exactMatch, ...fuseResults];
      } else if (exactMatch) {
        roomItems = [exactMatch, ...fuseResults.filter((r) => r.id !== exactMatch.id)];
      } else {
        roomItems = fuseResults;
      }
    }

    // Filter by category
    if (category === 'faculty') {
      roomItems = roomItems.filter((r) => r.type === 'hod' || r.type === 'staff');
    } else if (category === 'labs') {
      roomItems = roomItems.filter((r) => r.type === 'lab');
    } else if (category === 'facilities') {
      roomItems = roomItems.filter((r) => r.type === 'washroom' || r.type === 'canteen' || r.type === 'seminar' || r.type === 'library' || r.type === 'atm');
    }

    roomItems.forEach((r) => {
      let badge = r.type.toUpperCase();
      if (r.type === 'hod') badge = 'HOD OFFICE';
      else if (r.type === 'staff') badge = 'FACULTY';
      else if (r.type === 'washroom') badge = 'RESTROOM';

      results.push({
        id: r.id,
        kind: 'room',
        title: r.name,
        subtitle: `Floor ${r.floor} • ${r.department || 'General'}`,
        code: r.number,
        badge,
        floor: r.floor,
        doorNodeId: r.doorNodeId,
        room: r,
      });
    });
  }

  return results;
}

export function searchRooms(query: string, filters: SearchFilters = {}): Room[] {
  const trimmed = query.trim();
  let results: Room[];

  if (!trimmed) {
    results = [...roomsList];
  } else {
    // Exact room number match boost
    const exactMatch = roomsList.find(
      (r) => r.number.toLowerCase() === trimmed.toLowerCase()
    );

    const fuseResults = roomFuse.search(trimmed).map((res) => res.item);

    if (exactMatch && !fuseResults.some((r) => r.id === exactMatch.id)) {
      results = [exactMatch, ...fuseResults];
    } else if (exactMatch) {
      results = [exactMatch, ...fuseResults.filter((r) => r.id !== exactMatch.id)];
    } else {
      results = fuseResults;
    }
  }

  // Apply filters
  return results.filter((room) => {
    if (filters.floor !== undefined && filters.floor !== null && room.floor !== filters.floor) {
      return false;
    }
    if (
      filters.department &&
      filters.department !== 'All' &&
      room.department?.toLowerCase() !== filters.department.toLowerCase()
    ) {
      return false;
    }
    if (filters.type && filters.type !== 'All' && room.type !== filters.type) {
      return false;
    }
    if (filters.accessibleOnly && !room.accessible) {
      return false;
    }
    if (filters.verifiedOnly && !room.verified) {
      return false;
    }
    return true;
  });
}

export function getQuickSuggestions(limit: number = 6): Room[] {
  // Common key destinations
  const priorityNumbers = ['Exit-Main', '001', '101', '201', '224', 'Seminar-Hall', 'NCL', 'Physics'];
  return priorityNumbers
    .map((num) => roomsList.find((r) => r.number.toLowerCase() === num.toLowerCase()))
    .filter((r): r is Room => Boolean(r))
    .slice(0, limit);
}
