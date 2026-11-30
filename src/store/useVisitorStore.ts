import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface VisitorSession {
  name: string;
  mobile: string;
  purpose: string;
  department: string;
  hostName?: string;
  destinationRoomId?: string;
  destinationName?: string;
  entryTime: number;
  isRegistered: boolean;
}

interface VisitorState {
  session: VisitorSession | null;
  registerVisitor: (data: Omit<VisitorSession, 'entryTime' | 'isRegistered'>) => void;
  clearVisitor: () => void;
  setDestination: (roomId: string, roomName: string) => void;
}

export const useVisitorStore = create<VisitorState>()(
  persist(
    (set) => ({
      session: null,
      registerVisitor: (data) => {
        set({
          session: {
            ...data,
            entryTime: Date.now(),
            isRegistered: true,
          },
        });
      },
      clearVisitor: () => {
        set({ session: null });
      },
      setDestination: (roomId, roomName) => {
        set((state) => ({
          session: state.session
            ? { ...state.session, destinationRoomId: roomId, destinationName: roomName }
            : null,
        }));
      },
    }),
    {
      name: 'amc_wayfinder_visitor_session_v1',
    }
  )
);
