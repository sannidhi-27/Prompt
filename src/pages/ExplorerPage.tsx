import React, { useState } from 'react';
import { 
  Box, 
  Search, 
  Filter, 
  Layers, 
  ChevronRight, 
  Navigation, 
  CheckCircle2, 
  AlertTriangle,
  Sidebar
} from 'lucide-react';
import { BuildingScene } from '../components/3d/BuildingScene';
import { RoomDrawer } from '../components/ui/RoomDrawer';
import { useNavStore } from '../store/useNavStore';
import { getRoomsByFloor, floors } from '../data/building';
import { RoomType } from '../data/types';

export const ExplorerPage: React.FC = () => {
  const {
    selectedFloor,
    setSelectedFloor,
    selectedRoomId,
    setSelectedRoomId,
    setHoveredRoomId,
    setDestinationRoomId,
  } = useNavStore();

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>('All');

  const currentRooms = getRoomsByFloor(selectedFloor).filter((r) => {
    if (typeFilter === 'All') return true;
    return r.type === typeFilter;
  });

  return (
    <div className="relative w-full h-[calc(100vh-65px)] bg-navy-900 flex overflow-hidden">
      {/* Collapsible Left Side Panel: Floor Rooms Directory */}
      <div
        className={`z-20 transition-all duration-300 flex flex-col bg-navy-950/95 backdrop-blur-xl border-r border-cyan/20 ${
          sidebarOpen ? 'w-80 sm:w-96' : 'w-0'
        } overflow-hidden`}
      >
        {/* Panel Header */}
        <div className="p-4 border-b border-cyan/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Box className="w-4 h-4 text-cyan" />
              <h2 className="font-heading font-bold text-slate-100 text-sm">
                Floor {selectedFloor} Directory
              </h2>
            </div>
            <span className="text-xs font-mono text-cyan">
              {currentRooms.length} Rooms
            </span>
          </div>

          {/* Quick Floor Switcher Tabs */}
          <div className="flex gap-1 mt-3 overflow-x-auto pb-1 scrollbar-none">
            {floors.map((f) => (
              <button
                key={f.floor}
                onClick={() => setSelectedFloor(f.floor)}
                className={`px-2.5 py-1 text-xs font-mono rounded transition-all shrink-0 ${
                  selectedFloor === f.floor
                    ? 'bg-cyan text-navy-950 font-bold shadow-md shadow-cyan/20'
                    : 'bg-navy-800 text-slate-300 hover:text-cyan border border-slate-700/60'
                }`}
              >
                L{f.shortName}
              </button>
            ))}
          </div>

          {/* Type Filter Pills */}
          <div className="flex gap-1 mt-2.5 overflow-x-auto pb-1">
            {['All', 'classroom', 'hod', 'staff', 'lab', 'washroom', 'seminar'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-2 py-0.5 text-[10px] font-mono rounded-full capitalize shrink-0 border transition-colors ${
                  typeFilter === t
                    ? 'bg-cyan/20 text-cyan border-cyan font-bold'
                    : 'text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Room List Scrollable */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1.5 divide-y divide-slate-800/40">
          {currentRooms.map((room) => {
            const isSelected = selectedRoomId === room.id;
            return (
              <div
                key={room.id}
                onClick={() => setSelectedRoomId(room.id)}
                onMouseEnter={() => setHoveredRoomId(room.id)}
                onMouseLeave={() => setHoveredRoomId(null)}
                className={`p-2.5 rounded-xl cursor-pointer flex items-center justify-between transition-all pt-2 ${
                  isSelected
                    ? 'bg-cyan/15 border border-cyan/50 text-slate-100 shadow-md'
                    : 'hover:bg-navy-800/70 text-slate-300 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-navy-900 border border-cyan/30 text-cyan shrink-0">
                    {room.number}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate flex items-center gap-1.5">
                      <span>{room.name}</span>
                      {!room.verified && (
                        <span className="text-[9px] font-mono text-amber-400" title={room.confirmReason || 'Unverified'}>
                          [?]
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 flex items-center gap-1.5 capitalize">
                      <span>{room.type}</span>
                      {room.department && (
                        <>
                          <span>•</span>
                          <span className="text-cyan/70">{room.department}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              </div>
            );
          })}
        </div>
      </div>

      {/* Main 3D Canvas Area */}
      <div className="relative flex-1 h-full">
        {/* Toggle Sidebar Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="absolute top-4 left-4 z-20 p-2 rounded-xl blueprint-card text-cyan border border-cyan/30 hover:border-cyan shadow-xl transition-all"
          title="Toggle Room List Drawer"
        >
          <Sidebar className="w-4 h-4" />
        </button>

        {/* 3D Scene */}
        <BuildingScene className="w-full h-full" />

        {/* Bottom Room Drawer */}
        <RoomDrawer />
      </div>
    </div>
  );
};
