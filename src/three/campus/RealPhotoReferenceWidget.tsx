import React, { useState } from 'react';
import { Camera, X, Maximize2, Minimize2, Map, Eye, Compass, Layers, CheckCircle2 } from 'lucide-react';
import { useCampusStore } from '../../store/useCampusStore';

interface LandmarkHotspot {
  id: string;
  name: string;
  pos: [number, number, number];
  target: [number, number, number];
  top: string;
  left: string;
  tagColor: string;
}

const LANDMARKS: LandmarkHotspot[] = [
  {
    id: 'main-academic-block',
    name: 'Main Building & Dome',
    pos: [-22, 28, -5],
    target: [-22, 6, -39],
    top: '32%',
    left: '38%',
    tagColor: 'border-cyan-400 text-cyan-300',
  },
  {
    id: 'sports-pavilion',
    name: 'Cricket Ground',
    pos: [-22, 34, 30],
    target: [-22, 2, -10],
    top: '52%',
    left: '44%',
    tagColor: 'border-emerald-400 text-emerald-300',
  },
  {
    id: 'admin-building',
    name: 'Admin Block',
    pos: [24, 26, 60],
    target: [24, 6, 24],
    top: '72%',
    left: '68%',
    tagColor: 'border-sky-400 text-sky-300',
  },
  {
    id: 'student-center-canteen',
    name: 'Canteen',
    pos: [40, 24, 22],
    target: [40, 4, -10],
    top: '46%',
    left: '73%',
    tagColor: 'border-amber-400 text-amber-300',
  },
  {
    id: 'mechanical-building',
    name: 'Mechanical Building',
    pos: [34, 26, -10],
    target: [34, 6, -43],
    top: '22%',
    left: '68%',
    tagColor: 'border-teal-400 text-teal-300',
  },
  {
    id: 'boys-hostel',
    name: "Boys' Hostel",
    pos: [52, 26, -10],
    target: [52, 6, -43],
    top: '22%',
    left: '79%',
    tagColor: 'border-indigo-400 text-indigo-300',
  },
  {
    id: 'girls-hostel',
    name: "Girls' Hostel",
    pos: [68, 26, -10],
    target: [68, 6, -43],
    top: '22%',
    left: '88%',
    tagColor: 'border-rose-400 text-rose-300',
  },
  {
    id: 'central-library',
    name: 'Basketball Ground',
    pos: [-62, 26, 25],
    target: [-62, 2, -12],
    top: '58%',
    left: '11%',
    tagColor: 'border-blue-400 text-blue-300',
  },
  {
    id: 'north-gate',
    name: 'AMC Main Gate',
    pos: [0, 24, 88],
    target: [0, 4, 54],
    top: '91%',
    left: '48%',
    tagColor: 'border-yellow-400 text-yellow-300',
  },
];

export const RealPhotoReferenceWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeTab, setActiveTab] = useState<'3d_map' | 'real_photo'>('3d_map');
  const setFocusedBuildingId = useCampusStore((state) => state.setFocusedBuildingId);

  const handleFlyTo = (landmark: LandmarkHotspot) => {
    setFocusedBuildingId(landmark.id);
    window.dispatchEvent(
      new CustomEvent('campus-viewpoint-change', {
        detail: { pos: landmark.pos, target: landmark.target },
      })
    );
  };

  const handleFullView = () => {
    setFocusedBuildingId(null);
    window.dispatchEvent(
      new CustomEvent('campus-viewpoint-change', {
        detail: { pos: [92, 88, 112], target: [0, 0, 0] },
      })
    );
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-16 right-4 sm:bottom-20 z-30 flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#050B1F]/90 hover:bg-cyan-950 text-cyan-300 border border-cyan-500/40 shadow-2xl backdrop-blur-md text-xs font-mono font-bold transition-all hover:scale-105 active:scale-95"
        title="Open Real AMC Campus Reference & Full View Guide"
      >
        <Camera className="w-4 h-4 text-cyan-400 animate-pulse" />
        <span>Real AMC Photo & 3D Map</span>
      </button>
    );
  }

  const currentImgSrc =
    activeTab === '3d_map'
      ? `${import.meta.env.BASE_URL}amc_campus_3d_map.jpg`
      : `${import.meta.env.BASE_URL}amc_aerial.jpg`;

  return (
    <div
      className={`fixed z-30 transition-all duration-300 ${
        isExpanded
          ? 'inset-3 sm:inset-8 z-50 flex flex-col'
          : 'top-20 right-4 sm:right-6 w-80 sm:w-96'
      }`}
    >
      <div className="bg-[#050B1F]/95 border border-cyan-500/40 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)] backdrop-blur-xl overflow-hidden flex flex-col h-full max-h-[88vh]">
        {/* Top Header */}
        <div className="flex items-center justify-between px-3.5 py-2.5 bg-slate-900/95 border-b border-cyan-500/30">
          <div className="flex items-center gap-2">
            <Camera className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="text-xs font-heading font-bold text-white tracking-wide">
                AMC Engineering College
              </div>
              <div className="text-[10px] font-mono text-cyan-400/80">
                Official Campus Reference Guide
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handleFullView}
              className="px-2 py-1 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-[10px] font-mono font-bold text-cyan-300 transition-colors"
              title="Align 3D view to full overview of all buildings"
            >
              Full View
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              title={isExpanded ? 'Restore window size' : 'Expand full screen'}
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-white/10 transition-colors"
              title="Close reference guide"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Tab Switcher: 3D Isometric Map vs Real Drone Photo */}
        <div className="flex items-center border-b border-slate-800 bg-slate-950/80 px-2 pt-1 gap-1">
          <button
            onClick={() => setActiveTab('3d_map')}
            className={`flex-1 py-1.5 px-2 text-[11px] font-mono font-bold rounded-t-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === '3d_map'
                ? 'bg-cyan-500/20 text-cyan-300 border-b-2 border-cyan-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Map className="w-3.5 h-3.5 text-cyan-400" />
            <span>3D Isometric Map</span>
          </button>
          <button
            onClick={() => setActiveTab('real_photo')}
            className={`flex-1 py-1.5 px-2 text-[11px] font-mono font-bold rounded-t-lg transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'real_photo'
                ? 'bg-cyan-500/20 text-cyan-300 border-b-2 border-cyan-400'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-3.5 h-3.5 text-amber-400" />
            <span>Real Aerial Drone Photo</span>
          </button>
        </div>

        {/* Reference Image Container with Interactive Hotspots */}
        <div className={`relative bg-black overflow-hidden ${isExpanded ? 'flex-1' : 'aspect-[16/10]'}`}>
          <img
            src={currentImgSrc}
            alt="AMC Engineering College Campus Reference"
            className="w-full h-full object-contain object-center select-none"
            onError={(e) => {
              (e.target as HTMLImageElement).src =
                activeTab === '3d_map'
                  ? '/campusnav-3d/amc_campus_3d_map.jpg'
                  : '/campusnav-3d/amc_aerial.jpg';
            }}
          />

          {/* Hotspots overlay (shown when on 3D Isometric map) */}
          {activeTab === '3d_map' &&
            LANDMARKS.map((lm, idx) => (
              <button
                key={idx}
                onClick={() => handleFlyTo(lm)}
                style={{ top: lm.top, left: lm.left }}
                className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center pointer-events-auto z-10"
                title={`Click to focus 3D view on ${lm.name}`}
              >
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 ring-4 ring-cyan-400/40 group-hover:scale-125 transition-transform" />
                <span
                  className={`mt-0.5 px-1.5 py-0.2 rounded text-[8px] sm:text-[9px] font-mono font-bold bg-[#050B1F]/95 border shadow-lg whitespace-nowrap opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all ${lm.tagColor}`}
                >
                  {lm.name}
                </span>
              </button>
            ))}

          {/* Bottom Overlay Hint */}
          <div className="absolute bottom-2 left-2 text-[9px] font-mono text-cyan-300 bg-black/75 px-2 py-0.5 rounded border border-white/20 backdrop-blur-md">
            Click pins to fly 3D view • Toggle tabs for real photo
          </div>
        </div>

        {/* Bottom Quick Landmark Toolbar */}
        <div className="p-2 bg-slate-950/95 border-t border-cyan-500/20 flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
          <span className="text-slate-400 px-1">Buildings:</span>
          {LANDMARKS.slice(0, 6).map((lm, idx) => (
            <button
              key={idx}
              onClick={() => handleFlyTo(lm)}
              className="px-2 py-0.5 rounded bg-slate-900 hover:bg-cyan-500/20 border border-slate-700 hover:border-cyan-400 text-slate-300 hover:text-cyan-300 transition-colors"
            >
              {lm.name.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
