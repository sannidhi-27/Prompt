import { create } from 'zustand';
import { Building } from '../data/types';
import { campusDataService } from '../services/campusDataService';

interface CampusState {
  viewMode: 'outdoor' | 'indoor';
  focusedBuildingId: string | null;
  focusedRoomId: string | null;
  isDayMode: boolean;
  isTopView: boolean;
  isCinematicIntro: boolean;
  weather: 'clear' | 'foggy' | 'sunset';
  avatarFollowing: boolean;
  avatarProgress: number; // 0 to 1 along active route
  
  // Actions
  setViewMode: (mode: 'outdoor' | 'indoor') => void;
  setFocusedBuildingId: (id: string | null) => void;
  setFocusedRoomId: (id: string | null) => void;
  toggleDayNight: () => void;
  toggleTopView: () => void;
  setCinematicIntro: (active: boolean) => void;
  setAvatarFollowing: (following: boolean) => void;
  setAvatarProgress: (progress: number) => void;
  enterBuilding: (buildingId: string) => void;
  exitToCampus: () => void;
}

export const useCampusStore = create<CampusState>()((set, get) => ({
  viewMode: 'outdoor',
  focusedBuildingId: null,
  focusedRoomId: null,
  isDayMode: true,
  isTopView: false,
  isCinematicIntro: false,
  weather: 'clear',
  avatarFollowing: false,
  avatarProgress: 0,

  setViewMode: (mode) => set({ viewMode: mode }),
  setFocusedBuildingId: (id) => set({ focusedBuildingId: id }),
  setFocusedRoomId: (id) => set({ focusedRoomId: id }),
  toggleDayNight: () => set((state) => ({ isDayMode: !state.isDayMode })),
  toggleTopView: () => set((state) => ({ isTopView: !state.isTopView })),
  setCinematicIntro: (active) => set({ isCinematicIntro: active }),
  setAvatarFollowing: (following) => set({ avatarFollowing: following }),
  setAvatarProgress: (progress) => set({ avatarProgress: progress }),

  enterBuilding: (buildingId) => {
    set({
      viewMode: 'indoor',
      focusedBuildingId: buildingId,
    });
  },

  exitToCampus: () => {
    set({
      viewMode: 'outdoor',
      focusedBuildingId: null,
      focusedRoomId: null,
    });
  },
}));
