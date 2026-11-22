import { create } from 'zustand';
import { NavigationMode, NavigationRoute } from '../data/types';

export interface BlockedEdge {
  from: string;
  to: string;
}

interface NavState {
  // Navigation Selection
  selectedFloor: number;
  isolateFloor: boolean;
  explode: number; // 0 (compact) to 1 (fully exploded)
  
  startNodeId: string | null;
  startRoomNumber: string | null;
  destinationRoomId: string | null;
  destinationRoomNumber: string | null;
  
  mode: NavigationMode;
  route: NavigationRoute | null;
  currentStepIndex: number;
  
  // Dynamic obstacles / corridor blocks
  blockedEdges: BlockedEdge[];
  
  // Selection & UI highlights
  hoveredRoomId: string | null;
  selectedRoomId: string | null;
  commandPaletteOpen: boolean;
  
  // Voice Navigation
  isVoiceGuidanceActive: boolean;
  isSpeechRecognitionActive: boolean;

  // Actions
  setSelectedFloor: (floor: number) => void;
  setIsolateFloor: (isolate: boolean) => void;
  setExplode: (explode: number) => void;
  setStartNodeId: (nodeId: string | null, roomNumber?: string | null) => void;
  setDestinationRoomId: (roomId: string | null, roomNumber?: string | null) => void;
  setMode: (mode: NavigationMode) => void;
  setRoute: (route: NavigationRoute | null) => void;
  setCurrentStepIndex: (index: number) => void;
  toggleEdgeBlock: (from: string, to: string) => void;
  clearBlockedEdges: () => void;
  isEdgeBlocked: (from: string, to: string) => boolean;
  setHoveredRoomId: (roomId: string | null) => void;
  setSelectedRoomId: (roomId: string | null) => void;
  setCommandPaletteOpen: (open: boolean) => void;
  setIsVoiceGuidanceActive: (active: boolean) => void;
  setIsSpeechRecognitionActive: (active: boolean) => void;
  resetNavigation: () => void;
}

export const useNavStore = create<NavState>()((set, get) => ({
  selectedFloor: 0,
  isolateFloor: false,
  explode: 0,
  
  startNodeId: null,
  startRoomNumber: null,
  destinationRoomId: null,
  destinationRoomNumber: null,
  
  mode: 'fastest',
  route: null,
  currentStepIndex: 0,
  
  blockedEdges: [],
  
  hoveredRoomId: null,
  selectedRoomId: null,
  commandPaletteOpen: false,
  
  isVoiceGuidanceActive: false,
  isSpeechRecognitionActive: false,

  setSelectedFloor: (floor: number) => set({ selectedFloor: Math.max(0, Math.min(6, floor)) }),
  setIsolateFloor: (isolate: boolean) => set({ isolateFloor: isolate }),
  setExplode: (explode: number) => set({ explode: Math.max(0, Math.min(1, explode)) }),
  
  setStartNodeId: (nodeId: string | null, roomNumber: string | null = null) => 
    set({ startNodeId: nodeId, startRoomNumber: roomNumber }),
    
  setDestinationRoomId: (roomId: string | null, roomNumber: string | null = null) => 
    set({ destinationRoomId: roomId, destinationRoomNumber: roomNumber }),
    
  setMode: (mode: NavigationMode) => set({ mode }),
  setRoute: (route: NavigationRoute | null) => set({ route, currentStepIndex: 0 }),
  setCurrentStepIndex: (index: number) => set({ currentStepIndex: index }),
  
  toggleEdgeBlock: (from: string, to: string) => {
    const { blockedEdges } = get();
    const exists = blockedEdges.some(
      (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from)
    );
    if (exists) {
      set({
        blockedEdges: blockedEdges.filter(
          (e) => !(e.from === from && e.to === to) && !(e.from === to && e.to === from)
        ),
      });
    } else {
      set({ blockedEdges: [...blockedEdges, { from, to }] });
    }
  },
  
  clearBlockedEdges: () => set({ blockedEdges: [] }),
  
  isEdgeBlocked: (from: string, to: string) => {
    const { blockedEdges } = get();
    return blockedEdges.some(
      (e) => (e.from === from && e.to === to) || (e.from === to && e.to === from)
    );
  },
  
  setHoveredRoomId: (roomId: string | null) => set({ hoveredRoomId: roomId }),
  setSelectedRoomId: (roomId: string | null) => set({ selectedRoomId: roomId }),
  setCommandPaletteOpen: (open: boolean) => set({ commandPaletteOpen: open }),
  setIsVoiceGuidanceActive: (active: boolean) => set({ isVoiceGuidanceActive: active }),
  setIsSpeechRecognitionActive: (active: boolean) => set({ isSpeechRecognitionActive: active }),
  
  resetNavigation: () => set({
    startNodeId: null,
    startRoomNumber: null,
    destinationRoomId: null,
    destinationRoomNumber: null,
    route: null,
    currentStepIndex: 0,
  }),
}));
