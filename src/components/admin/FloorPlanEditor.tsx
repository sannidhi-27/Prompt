import React, { useState, useRef } from 'react';
import {
  Layers,
  Move,
  Plus,
  Trash2,
  Lock,
  Unlock,
  CheckCircle2,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Sparkles,
  Info
} from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';
import { getRoomsByFloor, floors } from '../../data/building';
import { campusDataService } from '../../services/campusDataService';
import { NavNode, NavEdge, Room } from '../../data/types';

export const FloorPlanEditor: React.FC = () => {
  const { selectedFloor, setSelectedFloor, blockedEdges, toggleEdgeBlock } = useNavStore();
  const [zoom, setZoom] = useState(1.0);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectingFromId, setConnectingFromId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<string | null>(null);

  // Read live nodes and edges from service
  const allNodes = campusDataService.getNodes();
  const allEdges = campusDataService.getEdges();

  // Filter for current floor
  const floorRooms = getRoomsByFloor(selectedFloor);
  const floorNodes = Object.values(allNodes).filter((n) => n.floor === selectedFloor);
  const floorEdges = allEdges.filter((e) => {
    const nodeA = allNodes[e.from];
    const nodeB = allNodes[e.to];
    return nodeA?.floor === selectedFloor && nodeB?.floor === selectedFloor;
  });

  // Coordinate mapping for SVG: x: -50 to +50 -> 50 to 750, y: -40 to +40 -> 50 to 550
  const canvasWidth = 800;
  const canvasHeight = 600;

  const toSvgX = (x: number) => ((x + 45) / 90) * (canvasWidth - 100) + 50;
  const toSvgY = (y: number) => ((y + 35) / 70) * (canvasHeight - 100) + 50;
  const toWorldX = (svgX: number) => ((svgX - 50) / (canvasWidth - 100)) * 90 - 45;
  const toWorldY = (svgY: number) => ((svgY - 50) / (canvasHeight - 100)) * 70 - 35;

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const svgX = (e.clientX - rect.left) / zoom;
    const svgY = (e.clientY - rect.top) / zoom;

    const node = allNodes[isDragging];
    if (node) {
      const updatedNode: NavNode = {
        ...node,
        x: Math.round(toWorldX(svgX) * 10) / 10,
        y: Math.round(toWorldY(svgY) * 10) / 10,
      };
      campusDataService.saveNode(updatedNode);
    }
  };

  const handleNodeClick = (nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (connectingFromId && connectingFromId !== nodeId) {
      // Create new edge between connectingFromId and nodeId
      const newEdge: NavEdge = {
        id: `edge_${connectingFromId}_${nodeId}`,
        from: connectingFromId,
        to: nodeId,
        distance: 8.0,
        isApproximate: true,
        type: 'corridor',
        accessible: true,
        bidirectional: true,
      };
      campusDataService.saveEdge(newEdge);
      setConnectingFromId(null);
    } else {
      setSelectedNodeId(nodeId);
    }
  };

  const handleAddNode = () => {
    const id = `node_f${selectedFloor}_custom_${Date.now().toString().slice(-4)}`;
    const newNode: NavNode = {
      id,
      floor: selectedFloor,
      x: 0,
      y: 0,
      type: 'corridor',
      accessible: true,
      isExit: false,
      name: `Custom Node F${selectedFloor}`,
    };
    campusDataService.saveNode(newNode);
    setSelectedNodeId(id);
  };

  const handleDeleteSelectedNode = () => {
    if (selectedNodeId) {
      campusDataService.deleteNode(selectedNodeId);
      setSelectedNodeId(null);
    }
  };

  const getNodeColor = (type: NavNode['type']) => {
    switch (type) {
      case 'door': return '#10B981'; // emerald
      case 'stairs': return '#F59E0B'; // amber
      case 'lift': return '#A855F7'; // purple
      case 'exit': return '#EF4444'; // red
      default: return '#22D3EE'; // cyan
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="bg-[#050B1F]/90 backdrop-blur-xl border border-cyan-500/30 rounded-2xl p-4 shadow-xl flex flex-wrap items-center justify-between gap-4">
        {/* Floor switcher */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-cyan-400 font-bold flex items-center gap-1.5">
            <Layers className="w-4 h-4" />
            <span>FLOOR:</span>
          </span>
          <div className="flex gap-1">
            {floors.map((f) => (
              <button
                key={f.floor}
                onClick={() => setSelectedFloor(f.floor)}
                className={`px-3 py-1 text-xs font-mono rounded-lg transition-all ${
                  selectedFloor === f.floor
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/5'
                }`}
              >
                {f.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleAddNode}
            className="py-1.5 px-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold font-mono flex items-center gap-1.5 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Node</span>
          </button>

          {selectedNodeId && (
            <>
              <button
                onClick={() => setConnectingFromId(connectingFromId ? null : selectedNodeId)}
                className={`py-1.5 px-3 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-all ${
                  connectingFromId
                    ? 'bg-amber-500 text-slate-950 animate-pulse'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                <span>{connectingFromId ? 'Click target node...' : 'Connect Edge'}</span>
              </button>

              <button
                onClick={handleDeleteSelectedNode}
                className="p-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-400 text-xs"
                title="Delete Selected Node"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Zoom controls */}
          <div className="flex items-center gap-1 bg-white/5 rounded-xl p-1 border border-white/10">
            <button
              onClick={() => setZoom((z) => Math.max(0.6, z - 0.15))}
              className="p-1 hover:bg-white/10 rounded text-slate-300"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-mono text-slate-400 px-1">{Math.round(zoom * 100)}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(2.0, z + 0.15))}
              className="p-1 hover:bg-white/10 rounded text-slate-300"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoom(1.0)}
              className="p-1 hover:bg-white/10 rounded text-slate-300"
              title="Reset Zoom"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive 2D Canvas Area */}
      <div className="relative bg-[#030712] rounded-2xl border border-cyan-500/30 overflow-hidden shadow-2xl p-4 select-none">
        {/* Instructions helper overlay */}
        <div className="absolute top-4 left-4 z-10 bg-slate-900/80 backdrop-blur-md rounded-xl p-2.5 border border-white/10 text-[11px] font-mono text-slate-300 space-y-1">
          <div className="flex items-center gap-1.5 text-cyan-400 font-bold">
            <Info className="w-3.5 h-3.5" />
            <span>2D FLOOR-PLAN EDITOR • LEVEL {selectedFloor}</span>
          </div>
          <p className="text-slate-400">
            • Drag nodes to reposition • Click edge to toggle blocked corridor • Emerald = Doors, Cyan = Corridors
          </p>
        </div>

        <div className="overflow-auto max-h-[550px] flex justify-center">
          <svg
            width={canvasWidth * zoom}
            height={canvasHeight * zoom}
            viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
            onMouseMove={handleSvgMouseMove}
            onMouseUp={() => setIsDragging(null)}
            className="cursor-crosshair bg-slate-950/70 rounded-xl"
          >
            {/* Blueprint Grid */}
            <defs>
              <pattern id="editorGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#0F172A" strokeWidth="0.8" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#editorGrid)" />

            {/* Central Core & Elevators Indicator */}
            <rect
              x={toSvgX(-8)}
              y={toSvgY(-12)}
              width={toSvgX(8) - toSvgX(-8)}
              height={toSvgY(12) - toSvgY(-12)}
              fill="#1E293B"
              stroke="#A855F7"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              rx={6}
              opacity={0.4}
            />
            <text
              x={canvasWidth / 2}
              y={canvasHeight / 2}
              textAnchor="middle"
              fill="#A855F7"
              fontSize="11"
              fontFamily="monospace"
              opacity={0.6}
            >
              CENTRAL LIFT & CORE
            </text>

            {/* Render Rooms as Blueprint Rectangles */}
            {floorRooms.map((room) => {
              const rx = toSvgX(room.bounds.x - room.bounds.width / 2);
              const ry = toSvgY(room.bounds.y - room.bounds.depth / 2);
              const rw = Math.max(16, toSvgX(room.bounds.x + room.bounds.width / 2) - rx);
              const rh = Math.max(16, toSvgY(room.bounds.y + room.bounds.depth / 2) - ry);

              let roomFill = '#0F172A';
              if (room.type === 'hod') roomFill = '#78350F';
              else if (room.type === 'lab') roomFill = '#064E3B';
              else if (room.type === 'washroom') roomFill = '#0E7490';
              else if (room.type === 'staff') roomFill = '#581C87';

              return (
                <g key={room.id} className="cursor-pointer group">
                  <rect
                    x={rx}
                    y={ry}
                    width={rw}
                    height={rh}
                    fill={roomFill}
                    stroke="#38BDF8"
                    strokeWidth="1"
                    rx={3}
                    opacity={0.7}
                  />
                  <text
                    x={rx + rw / 2}
                    y={ry + rh / 2 + 3}
                    textAnchor="middle"
                    fill="#E2E8F0"
                    fontSize="9"
                    fontFamily="monospace"
                    fontWeight="bold"
                  >
                    {room.number}
                  </text>
                </g>
              );
            })}

            {/* Render Edges */}
            {floorEdges.map((edge) => {
              const nA = allNodes[edge.from];
              const nB = allNodes[edge.to];
              if (!nA || !nB) return null;

              const x1 = toSvgX(nA.x);
              const y1 = toSvgY(nA.y);
              const x2 = toSvgX(nB.x);
              const y2 = toSvgY(nB.y);

              const isBlocked = blockedEdges.some(
                (b) =>
                  (b.from === edge.from && b.to === edge.to) ||
                  (b.from === edge.to && b.to === edge.from)
              );

              return (
                <g
                  key={edge.id}
                  className="cursor-pointer"
                  onClick={() => toggleEdgeBlock(edge.from, edge.to)}
                >
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={isBlocked ? '#EF4444' : '#22D3EE'}
                    strokeWidth={isBlocked ? 3.5 : 2}
                    strokeDasharray={isBlocked ? '4 4' : undefined}
                    opacity={isBlocked ? 0.9 : 0.6}
                  />
                  {isBlocked && (
                    <circle
                      cx={(x1 + x2) / 2}
                      cy={(y1 + y2) / 2}
                      r={5}
                      fill="#EF4444"
                    />
                  )}
                </g>
              );
            })}

            {/* Render Nodes */}
            {floorNodes.map((node) => {
              const cx = toSvgX(node.x);
              const cy = toSvgY(node.y);
              const isSelected = selectedNodeId === node.id;
              const isConnecting = connectingFromId === node.id;

              return (
                <g
                  key={node.id}
                  onMouseDown={(e) => {
                    e.stopPropagation();
                    setIsDragging(node.id);
                  }}
                  onClick={(e) => handleNodeClick(node.id, e)}
                  className="cursor-move"
                >
                  <circle
                    cx={cx}
                    cy={cy}
                    r={isSelected || isConnecting ? 7 : 4.5}
                    fill={getNodeColor(node.type)}
                    stroke={isSelected ? '#FFFFFF' : '#050B1F'}
                    strokeWidth={1.5}
                  />
                  {(isSelected || isConnecting) && (
                    <circle
                      cx={cx}
                      cy={cy}
                      r={11}
                      fill="none"
                      stroke={getNodeColor(node.type)}
                      strokeWidth={1}
                      strokeDasharray="2 2"
                    />
                  )}
                  {isSelected && (
                    <text
                      x={cx}
                      y={cy - 12}
                      textAnchor="middle"
                      fill="#38BDF8"
                      fontSize="9"
                      fontFamily="monospace"
                      fontWeight="bold"
                    >
                      {node.name || node.id}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </div>
  );
};
