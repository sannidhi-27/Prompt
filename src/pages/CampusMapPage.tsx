import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  Compass,
  RotateCcw,
  Sparkles,
  Search,
  Navigation,
  Building,
  Layers,
  HelpCircle,
  Play,
  ArrowRight,
} from 'lucide-react';
import { CampusCanvas } from '../three/campus/CampusCanvas';
import { BuildingFocusCard } from '../three/campus/BuildingFocusCard';
import { CampusMinimap } from '../three/campus/CampusMinimap';
import { RealPhotoReferenceWidget } from '../three/campus/RealPhotoReferenceWidget';
import { useCampusStore } from '../store/useCampusStore';
import { useNavStore } from '../store/useNavStore';

export const CampusMapPage: React.FC = () => {
  const navigate = useNavigate();
  const isDayMode = useCampusStore((state) => state.isDayMode);
  const toggleDayNight = useCampusStore((state) => state.toggleDayNight);
  const isTopView = useCampusStore((state) => state.isTopView);
  const toggleTopView = useCampusStore((state) => state.toggleTopView);
  const setFocusedBuildingId = useCampusStore((state) => state.setFocusedBuildingId);
  const setCinematicIntro = useCampusStore((state) => state.setCinematicIntro);
  const enterBuilding = useCampusStore((state) => state.enterBuilding);
  const setCommandPaletteOpen = useNavStore((state) => state.setCommandPaletteOpen);

  return (
    <div className="relative w-full h-[calc(100vh-4rem)] overflow-hidden bg-slate-950">
      {/* 3D R3F Canvas */}
      <CampusCanvas />

      {/* Floating Top Controls (Search & Quick Action) */}
      <div className="absolute top-4 left-4 right-4 md:left-6 md:right-auto z-30 flex items-center gap-3">
        {/* Search Bar pill */}
        <button
          onClick={() => setCommandPaletteOpen(true)}
          className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-[#050B1F]/80 backdrop-blur-xl border border-cyan-500/30 text-gray-300 hover:text-white shadow-lg shadow-black/40 hover:border-cyan-400 transition-all text-sm group"
        >
          <Search className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          <span className="hidden sm:inline font-sans text-xs">Search buildings, rooms, facilities...</span>
          <span className="sm:hidden font-sans text-xs">Search campus...</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono bg-white/10 rounded text-cyan-300 border border-white/10">
            Ctrl+K
          </kbd>
        </button>

        {/* Enter MAB directly button */}
        <button
          onClick={() => {
            enterBuilding('main-academic-block');
            navigate('/indoor');
          }}
          className="hidden sm:flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-semibold backdrop-blur-md shadow-lg transition-all"
        >
          <Layers className="w-4 h-4 text-cyan-400" />
          <span>Indoor 3D Block</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Floating Right Controls (HUD Toolbox) */}
      <div className="absolute top-20 left-4 z-30 flex flex-col gap-2">
        {/* Day / Night Toggle */}
        <button
          onClick={toggleDayNight}
          className="w-10 h-10 rounded-xl bg-[#050B1F]/80 backdrop-blur-md border border-cyan-500/30 text-cyan-300 hover:text-white hover:bg-cyan-500/20 flex items-center justify-center shadow-lg transition-all"
          title={isDayMode ? 'Switch to Night Mode' : 'Switch to Day Mode'}
        >
          {isDayMode ? <Moon className="w-4 h-4 text-amber-300" /> : <Sun className="w-4 h-4 text-cyan-400" />}
        </button>

        {/* 3D / Top View Toggle */}
        <button
          onClick={toggleTopView}
          className={`w-10 h-10 rounded-xl bg-[#050B1F]/80 backdrop-blur-md border border-cyan-500/30 flex items-center justify-center shadow-lg transition-all ${
            isTopView ? 'bg-cyan-500/30 text-cyan-300 border-cyan-400' : 'text-gray-300 hover:text-white'
          }`}
          title={isTopView ? 'Switch to 3D Orbit View' : 'Switch to 2D Top View'}
        >
          <Compass className="w-4 h-4 text-cyan-400" />
        </button>

        {/* Reset Camera */}
        <button
          onClick={() => {
            setFocusedBuildingId(null);
            if (isTopView) toggleTopView();
            window.dispatchEvent(
              new CustomEvent('campus-viewpoint-change', {
                detail: { pos: [92, 88, 112], target: [0, 0, 0] },
              })
            );
          }}
          className="w-10 h-10 rounded-xl bg-[#050B1F]/80 backdrop-blur-md border border-cyan-500/30 text-gray-300 hover:text-white hover:bg-cyan-500/20 flex items-center justify-center shadow-lg transition-all"
          title="Reset Camera to Official Isometric Full View"
        >
          <RotateCcw className="w-4 h-4" />
        </button>

        {/* Replay Cinematic Intro */}
        <button
          onClick={() => setCinematicIntro(true)}
          className="w-10 h-10 rounded-xl bg-[#050B1F]/80 backdrop-blur-md border border-cyan-500/30 text-amber-300 hover:text-amber-200 hover:bg-amber-500/20 flex items-center justify-center shadow-lg transition-all"
          title="Play Cinematic Campus Fly-Over"
        >
          <Play className="w-4 h-4" />
        </button>
      </div>

      {/* Floating Top-Center Viewpoint Selector Pills (Matching Real Official Layout) */}
      <div className="absolute top-20 left-16 right-4 sm:right-auto z-20 overflow-x-auto pb-1 no-scrollbar flex items-center gap-1.5 pointer-events-auto">
        {[
          { label: '🏛️ Campus Full View', pos: [92, 88, 112], target: [0, 0, 0] },
          { label: '🎓 Main & Dome', pos: [-22, 28, -5], target: [-22, 6, -39] },
          { label: '🏏 Cricket Ground', pos: [-22, 34, 30], target: [-22, 2, -10] },
          { label: '🏢 Admin Block', pos: [24, 26, 60], target: [24, 6, 24] },
          { label: '🍲 Canteen', pos: [40, 24, 22], target: [40, 4, -10] },
          { label: '🏠 Hostels Wing', pos: [60, 28, -8], target: [56, 6, -43] },
          { label: '🏀 Basketball Court', pos: [-62, 26, 25], target: [-62, 2, -12] },
          { label: '🚪 AMC Main Gate', pos: [0, 24, 88], target: [0, 4, 54] },
        ].map((v, idx) => (
          <button
            key={idx}
            onClick={() => {
              setFocusedBuildingId(null);
              window.dispatchEvent(
                new CustomEvent('campus-viewpoint-change', {
                  detail: { pos: v.pos, target: v.target },
                })
              );
            }}
            className="px-2.5 py-1 rounded-full bg-[#050B1F]/85 hover:bg-cyan-500/20 border border-cyan-500/30 hover:border-cyan-400 text-[11px] font-mono text-slate-200 hover:text-cyan-300 whitespace-nowrap shadow-md backdrop-blur-md transition-all active:scale-95"
          >
            {v.label}
          </button>
        ))}
      </div>

      {/* Minimap overlay */}
      <CampusMinimap />

      {/* Real Aerial Photo Reference Widget with Interactive Landmark Hotspots */}
      <RealPhotoReferenceWidget />

      {/* Building Detail Overlay Card */}
      <BuildingFocusCard />

      {/* Floating Bottom Status Bar with Keyboard Navigation Hints */}
      <div className="absolute bottom-4 left-4 right-4 md:right-auto z-20 pointer-events-none">
        <div className="inline-flex flex-wrap items-center gap-3 px-4 py-2 rounded-xl bg-[#050B1F]/85 backdrop-blur-md border border-cyan-500/20 text-xs font-mono text-gray-300 shadow-xl">
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-white font-bold">AMC Engineering College • AMC WAYFINDER</span>
          </div>
          <span className="text-gray-600">|</span>
          <span className="text-cyan-400 font-semibold">10 Campus Buildings</span>
          <span className="text-gray-600">|</span>
          <span className="text-slate-400 hidden lg:inline">
            ⌨️ WASD / Arrows to Glide • Drag to Orbit • Two-finger / Right-drag to Pan
          </span>
        </div>
      </div>
    </div>
  );
};
