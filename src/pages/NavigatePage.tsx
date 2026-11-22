import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Navigation, 
  MapPin, 
  Clock, 
  Accessibility, 
  Zap, 
  ArrowRight, 
  ChevronRight, 
  Volume2, 
  VolumeX, 
  RotateCcw,
  AlertTriangle,
  Compass,
  CheckCircle2,
  ChevronDown,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  CornerUpLeft,
  CornerUpRight
} from 'lucide-react';
import { useNavStore } from '../store/useNavStore';
import { roomsList, nodes, getRoomById } from '../data/building';
import { findRoute } from '../lib/nav/router';
import { NavigationMode, RouteStep } from '../data/types';
import { BuildingScene } from '../components/3d/BuildingScene';

export const NavigatePage: React.FC = () => {
  const {
    startNodeId,
    setStartNodeId,
    destinationRoomId,
    setDestinationRoomId,
    mode,
    setMode,
    route,
    setRoute,
    currentStepIndex,
    setCurrentStepIndex,
    blockedEdges,
    setSelectedFloor,
    isVoiceGuidanceActive,
    setIsVoiceGuidanceActive,
  } = useNavStore();

  const [startSearch, setStartSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');
  const [startDropdownOpen, setStartDropdownOpen] = useState(false);
  const [destDropdownOpen, setDestDropdownOpen] = useState(false);

  const liveRegionRef = useRef<HTMLDivElement>(null);

  // Set default start to Main Entrance if unset
  useEffect(() => {
    if (!startNodeId) {
      setStartNodeId('node_exit_north', 'Main Entrance');
    }
  }, [startNodeId, setStartNodeId]);

  // Recalculate route whenever start, destination, mode, or blocked edges change
  useEffect(() => {
    if (!startNodeId || !destinationRoomId) {
      setRoute(null);
      return;
    }

    const destRoom = getRoomById(destinationRoomId);
    if (!destRoom) return;

    const calculatedRoute = findRoute(startNodeId, destRoom.doorNodeId, {
      mode,
      blockedEdges,
      destinationRoomId,
    });

    setRoute(calculatedRoute);
    if (calculatedRoute && calculatedRoute.floorsCovered.length > 0) {
      setSelectedFloor(calculatedRoute.floorsCovered[0]);
    }
  }, [startNodeId, destinationRoomId, mode, blockedEdges, setRoute, setSelectedFloor]);

  // Read aloud turn-by-turn instruction when active or step changes
  useEffect(() => {
    if (isVoiceGuidanceActive && route && route.steps[currentStepIndex]) {
      const step = route.steps[currentStepIndex];
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(step.instruction);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        window.speechSynthesis.speak(utterance);
      }
    }
  }, [currentStepIndex, isVoiceGuidanceActive, route]);

  // Filter lists for dropdowns
  const startOptions = useMemo(() => {
    const q = startSearch.trim().toLowerCase();
    const commonExits = [
      { id: 'node_exit_north', name: 'Main North Entrance (Ground)', floor: 0, number: 'Entrance-N' },
      { id: 'node_exit_south', name: 'South Courtyard Exit (Ground)', floor: 0, number: 'Exit-S' },
      { id: 'node_lift_f0', name: 'Ground Floor Central Lift', floor: 0, number: 'Lift-G' },
    ];

    const matchedRooms = roomsList.map((r) => ({
      id: r.doorNodeId,
      name: `${r.number} - ${r.name}`,
      floor: r.floor,
      number: r.number,
    }));

    const all = [...commonExits, ...matchedRooms];
    if (!q) return all.slice(0, 8);
    return all.filter((item) => item.name.toLowerCase().includes(q) || item.number.toLowerCase().includes(q)).slice(0, 8);
  }, [startSearch]);

  const destOptions = useMemo(() => {
    const q = destSearch.trim().toLowerCase();
    if (!q) return roomsList.slice(0, 8);
    return roomsList
      .filter((r) => r.name.toLowerCase().includes(q) || r.number.toLowerCase().includes(q) || r.department?.toLowerCase().includes(q))
      .slice(0, 8);
  }, [destSearch]);

  // Current selected names
  const currentStartName = useMemo(() => {
    if (!startNodeId) return 'Select starting point';
    if (startNodeId === 'node_exit_north') return 'Main North Entrance (Ground)';
    if (startNodeId === 'node_exit_south') return 'South Courtyard Exit (Ground)';
    const room = roomsList.find((r) => r.doorNodeId === startNodeId);
    return room ? `${room.number} - ${room.name}` : (nodes[startNodeId]?.name || startNodeId);
  }, [startNodeId]);

  const currentDestRoom = destinationRoomId ? getRoomById(destinationRoomId) : null;
  const currentDestName = currentDestRoom ? `${currentDestRoom.number} - ${currentDestRoom.name}` : 'Select destination room';

  const handleStepClick = (index: number, step: RouteStep) => {
    setCurrentStepIndex(index);
    setSelectedFloor(step.floor);
  };

  const getStepIcon = (direction: RouteStep['direction']) => {
    switch (direction) {
      case 'left': return <CornerUpLeft className="w-4 h-4 text-cyan" />;
      case 'right': return <CornerUpRight className="w-4 h-4 text-cyan" />;
      case 'lift-up':
      case 'up-stairs': return <ArrowUpRight className="w-4 h-4 text-emerald-400" />;
      case 'lift-down':
      case 'down-stairs': return <ArrowDownRight className="w-4 h-4 text-indigo-400" />;
      case 'arrive': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      default: return <Navigation className="w-4 h-4 text-cyan" />;
    }
  };

  return (
    <div className="min-h-screen bg-navy-900 text-slate-100 p-4 lg:p-8 max-w-7xl mx-auto space-y-6">
      {/* Page Title */}
      <div>
        <div className="text-xs font-mono text-cyan tracking-wider uppercase flex items-center gap-2">
          <Navigation className="w-3.5 h-3.5 text-cyan animate-pulse" />
          <span>A* INDOOR NAVIGATION RADAR</span>
        </div>
        <h1 className="text-3xl font-heading font-extrabold text-slate-100 mt-1">
          Plan Your Campus Route
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Select origin and destination. Step-free accessible routing and turn-by-turn guidance.
        </p>
      </div>

      {/* Origin, Destination & Mode Control Bar */}
      <div className="blueprint-card rounded-2xl p-6 border border-cyan/30 shadow-2xl space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Start Point Input with Dropdown */}
          <div className="md:col-span-5 relative">
            <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5 mb-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              <span>START LOCATION</span>
            </label>
            <div
              onClick={() => {
                setStartDropdownOpen(!startDropdownOpen);
                setDestDropdownOpen(false);
              }}
              className="w-full bg-navy-950/80 border border-slate-700 hover:border-cyan/50 rounded-xl px-4 py-3 text-sm text-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span className="truncate">{currentStartName}</span>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            {startDropdownOpen && (
              <div className="absolute top-full left-0 right-0 z-30 mt-1 blueprint-card rounded-xl shadow-2xl p-2 border border-cyan/40 max-h-60 overflow-y-auto divide-y divide-slate-800/40">
                <input
                  type="text"
                  placeholder="Search starting room or exit..."
                  value={startSearch}
                  onChange={(e) => setStartSearch(e.target.value)}
                  className="w-full bg-navy-950 px-3 py-2 text-xs font-mono text-slate-100 rounded-lg border border-slate-700 mb-2 focus:outline-none focus:border-cyan"
                  autoFocus
                />
                {startOptions.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => {
                      setStartNodeId(opt.id, opt.number);
                      setStartDropdownOpen(false);
                    }}
                    className="p-2 text-xs hover:bg-cyan/15 rounded-lg cursor-pointer flex items-center justify-between"
                  >
                    <span className="text-slate-200">{opt.name}</span>
                    <span className="text-[10px] font-mono text-cyan">Floor {opt.floor}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Swap Button */}
          <div className="md:col-span-2 flex justify-center">
            <button
              onClick={() => {
                if (currentDestRoom && startNodeId) {
                  const oldStart = startNodeId;
                  const oldStartRoom = roomsList.find((r) => r.doorNodeId === oldStart);
                  setStartNodeId(currentDestRoom.doorNodeId, currentDestRoom.number);
                  if (oldStartRoom) {
                    setDestinationRoomId(oldStartRoom.id, oldStartRoom.number);
                  }
                }
              }}
              className="p-2.5 rounded-xl bg-navy-800 hover:bg-cyan/20 text-cyan border border-slate-700 hover:border-cyan/40 transition-all shadow-md"
              title="Reverse origin and destination"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Destination Input with Dropdown */}
          <div className="md:col-span-5 relative">
            <label className="text-xs font-mono text-slate-400 flex items-center gap-1.5 mb-1.5">
              <Navigation className="w-3.5 h-3.5 text-cyan" />
              <span>DESTINATION ROOM</span>
            </label>
            <div
              onClick={() => {
                setDestDropdownOpen(!destDropdownOpen);
                setStartDropdownOpen(false);
              }}
              className="w-full bg-navy-950/80 border border-slate-700 hover:border-cyan/50 rounded-xl px-4 py-3 text-sm text-slate-100 flex items-center justify-between cursor-pointer"
            >
              <span className="truncate">{currentDestName}</span>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </div>

            {destDropdownOpen && (
              <div className="absolute top-full left-0 right-0 z-30 mt-1 blueprint-card rounded-xl shadow-2xl p-2 border border-cyan/40 max-h-60 overflow-y-auto divide-y divide-slate-800/40">
                <input
                  type="text"
                  placeholder="Search destination room..."
                  value={destSearch}
                  onChange={(e) => setDestSearch(e.target.value)}
                  className="w-full bg-navy-950 px-3 py-2 text-xs font-mono text-slate-100 rounded-lg border border-slate-700 mb-2 focus:outline-none focus:border-cyan"
                  autoFocus
                />
                {destOptions.map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => {
                      setDestinationRoomId(opt.id, opt.number);
                      setDestDropdownOpen(false);
                    }}
                    className="p-2 text-xs hover:bg-cyan/15 rounded-lg cursor-pointer flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-cyan">{opt.number}</span>
                      <span className="text-slate-200">{opt.name}</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">Floor {opt.floor}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Mode Toggles */}
        <div className="flex flex-wrap items-center justify-between pt-4 border-t border-cyan/15 gap-3">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-400 mr-1">ROUTING MODE:</span>

            <button
              onClick={() => setMode('fastest')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 border transition-all ${
                mode === 'fastest'
                  ? 'bg-cyan text-navy-950 font-bold border-cyan shadow-md shadow-cyan/25'
                  : 'bg-navy-950/70 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>Fastest</span>
            </button>

            <button
              onClick={() => setMode('accessible')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 border transition-all ${
                mode === 'accessible'
                  ? 'bg-emerald-500 text-navy-950 font-bold border-emerald-400 shadow-md shadow-emerald-500/25'
                  : 'bg-navy-950/70 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Accessibility className="w-3.5 h-3.5" />
              <span>Accessible (Step-Free / Lift Only)</span>
            </button>

            <button
              onClick={() => setMode('avoid-stairs')}
              className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 border transition-all ${
                mode === 'avoid-stairs'
                  ? 'bg-indigo-500 text-white font-bold border-indigo-400 shadow-md shadow-indigo-500/25'
                  : 'bg-navy-950/70 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Avoid Stairs</span>
            </button>
          </div>

          {/* Voice Guidance Toggle */}
          <button
            onClick={() => setIsVoiceGuidanceActive(!isVoiceGuidanceActive)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 transition-all ${
              isVoiceGuidanceActive
                ? 'bg-cyan/20 text-cyan border-cyan font-bold shadow-md shadow-cyan/20'
                : 'bg-navy-950/70 text-slate-400 border-slate-800 hover:border-slate-700'
            }`}
          >
            {isVoiceGuidanceActive ? (
              <>
                <Volume2 className="w-4 h-4 text-cyan animate-pulse" />
                <span>Voice Guidance ON</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-slate-500" />
                <span>Muted Voice</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Grid: Route Guidance & 3D Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Turn-by-Turn Guidance in ARIA Live Region */}
        <div className="lg:col-span-5 space-y-4">
          {route ? (
            <div className="blueprint-card rounded-2xl p-6 border border-cyan/30 space-y-4 shadow-xl">
              {/* Route Summary Metrics */}
              <div className="flex items-center justify-between pb-4 border-b border-cyan/20">
                <div>
                  <div className="text-2xl font-heading font-extrabold text-cyan glow-cyan">
                    {route.totalDistance}m
                  </div>
                  <div className="text-xs font-mono text-slate-400 mt-0.5">
                    Approx. {Math.ceil(route.estimatedSeconds / 60)} min walk (at 1.2 m/s)
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-mono text-slate-300">
                    Floors: {route.floorsCovered.join(' → ')}
                  </div>
                  {route.isAccessible ? (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-emerald-400 mt-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/30">
                      <Accessibility className="w-3 h-3" /> Step-Free Route
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-indigo-400 mt-1 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/30">
                      Uses Stairs
                    </span>
                  )}
                </div>
              </div>

              {/* ARIA Live Region for Screen Readers & Turn-by-Turn Progress */}
              <div
                ref={liveRegionRef}
                aria-live="polite"
                aria-atomic="true"
                className="space-y-2 max-h-[480px] overflow-y-auto pr-1"
              >
                <div className="sr-only">
                  Current navigation step: {route.steps[currentStepIndex]?.instruction}
                </div>

                {route.steps.map((step, idx) => {
                  const isCurrent = idx === currentStepIndex;
                  return (
                    <div
                      key={step.id}
                      onClick={() => handleStepClick(idx, step)}
                      className={`p-3.5 rounded-xl cursor-pointer border transition-all flex items-start gap-3 ${
                        isCurrent
                          ? 'bg-cyan/20 border-cyan text-slate-100 shadow-md shadow-cyan/20'
                          : 'bg-navy-950/60 hover:bg-navy-800 text-slate-300 border-slate-800'
                      }`}
                    >
                      <div className="p-2 rounded-lg bg-navy-900 border border-cyan/30 shrink-0 mt-0.5">
                        {getStepIcon(step.direction)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-0.5">
                          <span>Step {idx + 1} of {route.steps.length}</span>
                          <span>Floor {step.floor}</span>
                        </div>
                        <div className="text-xs sm:text-sm font-semibold leading-relaxed">
                          {step.instruction}
                        </div>
                        {step.distance > 0 && (
                          <div className="text-[11px] font-mono text-cyan/70 mt-1">
                            {step.distance} meters
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Step Navigation Controls */}
              <div className="pt-3 border-t border-cyan/15 flex items-center justify-between">
                <button
                  disabled={currentStepIndex === 0}
                  onClick={() => {
                    const nextIdx = Math.max(0, currentStepIndex - 1);
                    setCurrentStepIndex(nextIdx);
                    setSelectedFloor(route.steps[nextIdx].floor);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-navy-800 hover:bg-slate-800 disabled:opacity-40 text-xs font-mono text-slate-300 border border-slate-700"
                >
                  ← Previous Step
                </button>

                <span className="text-xs font-mono text-cyan">
                  {currentStepIndex + 1} / {route.steps.length}
                </span>

                <button
                  disabled={currentStepIndex === route.steps.length - 1}
                  onClick={() => {
                    const nextIdx = Math.min(route.steps.length - 1, currentStepIndex + 1);
                    setCurrentStepIndex(nextIdx);
                    setSelectedFloor(route.steps[nextIdx].floor);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-cyan text-navy-950 hover:bg-cyan-300 disabled:opacity-40 text-xs font-mono font-bold"
                >
                  Next Step →
                </button>
              </div>
            </div>
          ) : (
            <div className="blueprint-card rounded-2xl p-10 border border-cyan/20 text-center space-y-3">
              <Compass className="w-10 h-10 text-cyan mx-auto animate-pulse" />
              <h3 className="font-heading font-bold text-slate-200 text-base">
                Select Origin & Destination
              </h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto font-mono">
                Choose where you are and where you wish to go to generate an optimized indoor route.
              </p>
            </div>
          )}
        </div>

        {/* Right Column: 3D Visualization */}
        <div className="lg:col-span-7 h-[560px] blueprint-card rounded-2xl overflow-hidden border border-cyan/30 shadow-2xl relative">
          <BuildingScene className="w-full h-full" />
        </div>
      </div>
    </div>
  );
};
