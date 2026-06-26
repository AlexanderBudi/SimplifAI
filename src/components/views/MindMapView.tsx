"use client";

import { useState, useCallback } from "react";
import {
  ReactFlow,
  Background,
  Panel,
  addEdge,
  useReactFlow,
  applyNodeChanges,
  applyEdgeChanges,
  Handle,
  Position,
  type Node,
  type Edge,
  type OnNodesChange,
  type OnEdgesChange,
  ReactFlowProvider,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Plus,
  Minus,
  GitBranch,
  Circle as CircleIcon,
  Square,
  Ellipse,
  Link2,
  Trash2,
  X,
} from "lucide-react";

// ===== Color Palette =====

const NODE_COLORS = [
  { name: "Purple", value: "#8b5cf6" },
  { name: "Blue", value: "#3b82f6" },
  { name: "Green", value: "#10b981" },
  { name: "Orange", value: "#f59e0b" },
  { name: "Rose", value: "#f43f5e" },
  { name: "Cyan", value: "#06b6d4" },
];

// ===== Custom Node Component =====

function CustomMindMapNode({ data, selected, id }: { data: { label: string; shape?: string; color?: string }; selected?: boolean; id: string }) {
  const { updateNodeData } = useReactFlow();
  const shape = data.shape || "rectangle";
  const color = data.color || "#8b5cf6";
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(data.label);

  const getBorderRadius = () => {
    switch (shape) {
      case "circle":
        return "50%";
      case "ellipse":
        return "24px";
      default:
        return "10px";
    }
  };

  const getSizeStyle = () => {
    switch (shape) {
      case "circle":
        return { width: 80, minWidth: 80, minHeight: 80, height: 80 };
      case "ellipse":
        return { minWidth: 140, minHeight: 60 };
      default:
        return { minWidth: 100, minHeight: 48 };
    }
  };

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditText(data.label);
  };

  const handleBlur = () => {
    setIsEditing(false);
    if (editText.trim()) {
      updateNodeData(id, { label: editText.trim() });
    } else {
      setEditText(data.label);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleBlur();
    }
    if (e.key === "Escape") {
      setEditText(data.label);
      setIsEditing(false);
    }
  };

  // Compute selection styles
  const selectionClasses = selected
    ? "ring-2 ring-white ring-offset-2 ring-offset-[#06060a] shadow-[0_0_15px_rgba(255,255,255,0.3)]"
    : "";

  const selectionBoxShadow = isEditing
    ? `0 0 16px ${color}40`
    : selected
      ? "0 0 20px rgba(255,255,255,0.15)"
      : "0 4px 12px rgba(0, 0, 0, 0.3)";

  return (
    <>
      {/* Centered invisible handles - React Flow draws lines to center */}
      <Handle
        type="target"
        position={Position.Left}
        className="opacity-0"
        style={{ width: 20, height: 20, left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
      />
      <Handle
        type="source"
        position={Position.Right}
        className="opacity-0"
        style={{ width: 20, height: 20, right: "50%", bottom: "50%", transform: "translate(50%, 50%)" }}
      />

      <div
        className={`flex items-center justify-center text-center p-3 cursor-move select-none group/node transition-all duration-200 ${selectionClasses}`}
        onDoubleClick={handleDoubleClick}
        style={{
          borderRadius: getBorderRadius(),
          backgroundColor: `${color}15`,
          color: "#e2e8f0",
          border: `2px solid ${color}40`,
          boxShadow: selectionBoxShadow,
          backdropFilter: "blur(8px)",
          fontSize: 12,
          fontWeight: 500,
          lineHeight: "1.4",
          ...getSizeStyle(),
        }}
      >
        {isEditing ? (
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent text-center text-xs outline-none border-b-2 border-violet-500/50 truncate"
            style={{ color: "#e2e8f0", padding: "2px 4px" }}
            autoFocus
          />
        ) : (
          <span className="pointer-events-none break-words whitespace-pre-line text-[11px]">
            {data.label}
          </span>
        )}
      </div>

      {/* Invisible Source Handle (bottom) - required by React Flow */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="source"
        className="opacity-0"
        style={{ bottom: 0 }}
      />
    </>
  );
}

const nodeTypes = {
  customMindMap: CustomMindMapNode,
};

// ===== Initial Data =====

const initialNodes: Node[] = [
  { id: "n1", type: "customMindMap", position: { x: 0, y: 0 }, data: { label: "Electromagnetic\nTheory", shape: "circle", color: "#8b5cf6" } },
  { id: "n2", type: "customMindMap", position: { x: -250, y: -120 }, data: { label: "Maxwell's\nEquations", shape: "rectangle", color: "#3b82f6" } },
  { id: "n3", type: "customMindMap", position: { x: 250, y: -120 }, data: { label: "Faraday's\nLaw", shape: "ellipse", color: "#10b981" } },
  { id: "n4", type: "customMindMap", position: { x: -250, y: 120 }, data: { label: "Lenz's\nLaw", shape: "circle", color: "#f59e0b" } },
  { id: "n5", type: "customMindMap", position: { x: 250, y: 120 }, data: { label: "EM\nWaves", shape: "rectangle", color: "#f43f5e" } },
  { id: "n6", type: "customMindMap", position: { x: -450, y: -180 }, data: { label: "Gauss's\nLaw", shape: "circle", color: "#06b6d4" } },
  { id: "n7", type: "customMindMap", position: { x: -50, y: -200 }, data: { label: "Wave Eq: ∇²E = μ₀ε₀∂²E/∂t²", shape: "ellipse", color: "#3b82f6" } },
  { id: "n8", type: "customMindMap", position: { x: 450, y: -180 }, data: { label: "Induced\nEMF", shape: "circle", color: "#10b981" } },
  { id: "n9", type: "customMindMap", position: { x: 50, y: 200 }, data: { label: "Cylindrical\nWaves", shape: "circle", color: "#f43f5e" } },
  { id: "n10", type: "customMindMap", position: { x: -450, y: 180 }, data: { label: "Opposes\nChange", shape: "circle", color: "#f59e0b" } },
];

const initialEdges: Edge[] = [
  { id: "l1", source: "n1", target: "n2", type: "straight" },
  { id: "l2", source: "n1", target: "n3", type: "straight" },
  { id: "l3", source: "n1", target: "n4", type: "straight" },
  { id: "l4", source: "n1", target: "n5", type: "straight" },
  { id: "l5", source: "n2", target: "n6", type: "straight" },
  { id: "l6", source: "n2", target: "n7", type: "straight" },
  { id: "l7", source: "n3", target: "n8", type: "straight" },
  { id: "l8", source: "n5", target: "n9", type: "straight" },
  { id: "l9", source: "n4", target: "n10", type: "straight" },
];

const SHAPE_OPTIONS = [
  { value: "circle", label: "Circle", icon: CircleIcon },
  { value: "rectangle", label: "Rectangle", icon: Square },
  { value: "ellipse", label: "Ellipse", icon: Ellipse },
];

// ===== Inner Component (uses useReactFlow hook) =====

function MindMapCanvas() {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);
  const [newNodeShape, setNewNodeShape] = useState("rectangle");
  const [newNodeColor, setNewNodeColor] = useState("#8b5cf6");

  // Connection state
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionSourceId, setConnectionSourceId] = useState<string | null>(null);

  const { zoomTo, updateNodeData } = useReactFlow();

  const onNodesChange: OnNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange: OnEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (params: any) => {
      setEdges((eds) => addEdge({ ...params, type: "straight" }, eds));
    },
    []
  );

  // 2-click connection handler
  const handleNodeClick = useCallback(
    (event: React.MouseEvent, node: Node) => {
      if (!isConnecting) {
        // Normal selection behavior - do nothing, let React Flow handle it
        return;
      }

      if (!connectionSourceId) {
        // First click: set source
        setConnectionSourceId(node.id);
      } else if (connectionSourceId !== node.id) {
        // Second click: create edge
        const newEdge: Edge = {
          id: `edge-${Date.now()}`,
          source: connectionSourceId,
          target: node.id,
          type: "straight",
        };
        setEdges((eds) => [...eds, newEdge]);
        // Reset
        setConnectionSourceId(null);
        setIsConnecting(false);
      }
    },
    [isConnecting, connectionSourceId]
  );

  const handleAddNode = () => {
    const id = `n${Date.now()}`;
    const newNode: Node = {
      id,
      type: "customMindMap",
      position: { x: 0, y: 0 },
      data: { label: "New Idea", shape: newNodeShape, color: newNodeColor },
    };
    setNodes((nds) => [...nds, newNode]);
  };

  const handleResetView = () => {
    zoomTo(1);
  };

  // Delete selected nodes and edges
  const handleDeleteSelected = () => {
    setNodes((nds) => nds.filter((n) => !n.selected));
    setEdges((eds) => eds.filter((e) => !e.selected));
  };

  // Toggle connect mode — auto-detect selected node as source
  const toggleConnectMode = () => {
    if (isConnecting) {
      // Cancel connection
      setIsConnecting(false);
      setConnectionSourceId(null);
    } else {
      // Check if any node is currently selected
      const selectedNode = nodes.find((n) => n.selected);
      setIsConnecting(true);
      if (selectedNode) {
        // Pre-fill source ID from selected node
        setConnectionSourceId(selectedNode.id);
      } else {
        // Fall back to manual click
        setConnectionSourceId(null);
      }
    }
  };

  return (
    <div className="h-full w-full" style={{ minHeight: "100vh" }}>
      {/* Header Bar */}
      <div
        className="px-6 py-3 border-b flex items-center justify-between flex-shrink-0"
        style={{ borderColor: "#1a1a2e", backgroundColor: "#06060a" }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-teal-600 flex items-center justify-center">
            <GitBranch className="w-4 h-4 text-white" />
          </div>
          <div>
            <h1 className="text-white font-bold text-base">Mind Map</h1>
            <p className="text-[10px]" style={{ color: "#64748b" }}>
              {nodes.length} nodes • {edges.length} connections
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-px h-5" style={{ backgroundColor: "#1a1a2e" }} />
          <button
            onClick={() => zoomTo(0.8)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/5 cursor-pointer"
            style={{ color: "#94a3b8" }}
            title="Zoom Out"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => zoomTo(1.2)}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-white/5 cursor-pointer"
            style={{ color: "#94a3b8" }}
            title="Zoom In"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetView}
            className="px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all hover:bg-white/5 cursor-pointer"
            style={{ color: "#64748b" }}
          >
            Reset View
          </button>
        </div>
      </div>

      {/* ReactFlow Canvas */}
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        fitView
        minZoom={0.2}
        maxZoom={3}
        style={{ backgroundColor: "#06060a" }}
      >
        <Background color="#1a1a2e" gap={24} size={1} />

        {/* Right Panel */}
        <Panel position="top-right" className="flex flex-col gap-2 p-3">
          {/* Connect & Delete Buttons */}
          <div className="flex items-center gap-1">
            <button
              onClick={toggleConnectMode}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer ${
                isConnecting ? "ring-2 ring-violet-500" : ""
              }`}
              style={{
                backgroundColor: isConnecting
                  ? "rgba(139,92,246,0.25)"
                  : "rgba(139,92,246,0.1)",
                color: isConnecting ? "#c4b5fd" : "#a78bfa",
                border: isConnecting
                  ? "1px solid rgba(139,92,246,0.5)"
                  : "1px solid rgba(139,92,246,0.2)",
              }}
              title="Toggle 2-click connection mode"
            >
              {isConnecting ? (
                <>
                  <X className="w-3.5 h-3.5" />Cancel
                </>
              ) : (
                <>
                  <Link2 className="w-3.5 h-3.5" />Connect
                </>
              )}
            </button>

            <button
              onClick={handleDeleteSelected}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer"
              style={{
                backgroundColor: "rgba(239,68,68,0.1)",
                color: "#f87171",
                border: "1px solid rgba(239,68,68,0.2)",
              }}
              onMouseEnter={(e) => {
                (e.target as HTMLElement).style.backgroundColor = "rgba(239,68,68,0.2)";
              }}
              onMouseLeave={(e) => {
                (e.target as HTMLElement).style.backgroundColor = "rgba(239,68,68,0.1)";
              }}
              title="Delete selected nodes"
            >
              <Trash2 className="w-3.5 h-3.5" />Delete
            </button>
          </div>

          {/* Connection hint */}
          {isConnecting && (
            <div className="text-[10px] px-1" style={{ color: "#a78bfa" }}>
              {connectionSourceId
                ? "Click target node to connect"
                : "Click source node to start"}
            </div>
          )}

          {/* Shape Selector */}
          <div className="flex items-center gap-1">
            {SHAPE_OPTIONS.map((opt) => {
              const Icon = opt.icon as React.ComponentType<{ className?: string }>;
              return (
                <button
                  key={opt.value}
                  onClick={() => setNewNodeShape(opt.value)}
                  className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-105 cursor-pointer ${
                    newNodeShape === opt.value ? "ring-2 ring-violet-500" : ""
                  }`}
                  style={{
                    backgroundColor:
                      newNodeShape === opt.value
                        ? "rgba(139,92,246,0.2)"
                        : "rgba(26,26,46,0.8)",
                    color: newNodeShape === opt.value ? "#a78bfa" : "#94a3b8",
                    borderColor: "#2a2a3e",
                    borderWidth: "1px",
                  }}
                  title={`Add as ${opt.label}`}
                >
                  <Icon className="w-4 h-4" />
                </button>
              );
            })}
          </div>

          {/* Color Selector */}
          <div className="flex items-center gap-1.5">
            {NODE_COLORS.map((c) => (
              <button
                key={c.value}
                onClick={() => setNewNodeColor(c.value)}
                className={`w-5 h-5 rounded-full transition-all hover:scale-125 cursor-pointer ${
                  newNodeColor === c.value ? "ring-2 ring-white ring-offset-1" : ""
                }`}
                style={{
                  backgroundColor: c.value,
                }}
                title={c.name}
              />
            ))}
          </div>

          {/* Add Node Button */}
          <button
            onClick={handleAddNode}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all hover:scale-105 cursor-pointer"
            style={{
              backgroundColor: "rgba(139,92,246,0.15)",
              color: "#a78bfa",
              border: "1px solid rgba(139,92,246,0.3)",
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Node
          </button>
        </Panel>
      </ReactFlow>
    </div>
  );
}

// ===== Main Component (wrapped in ReactFlowProvider) =====

export default function MindMapView() {
  return (
    <ReactFlowProvider>
      <MindMapCanvas />
    </ReactFlowProvider>
  );
}