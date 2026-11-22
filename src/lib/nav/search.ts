import Fuse, { IFuseOptions } from 'fuse.js';
import { Room } from '../../data/types';
import { roomsList } from '../../data/building';

export interface SearchFilters {
  floor?: number | null;
  department?: string | null;
  type?: string | null;
  accessibleOnly?: boolean;
  verifiedOnly?: boolean;
}

const fuseOptions: IFuseOptions<Room> = {
  keys: [
    { name: 'number', weight: 0.4 },
    { name: 'aliases', weight: 0.3 },
    { name: 'name', weight: 0.2 },
    { name: 'department', weight: 0.1 },
    { name: 'description', weight: 0.05 },
  ],
  threshold: 0.35,
  ignoreLocation: true,
  minMatchCharLength: 1,
  includeScore: true,
};

const fuse = new Fuse(roomsList, fuseOptions);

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

    const fuseResults = fuse.search(trimmed).map((res) => res.item);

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
