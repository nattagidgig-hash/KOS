"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { trpc } from "@/trpc/provider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

interface GraphNode {
  id: string;
  label: string;
  type: string;
  x?: number;
  y?: number;
}

interface GraphEdge {
  source: string;
  target: string;
  type: string;
}

export default function GraphPage() {
  const [query, setQuery] = useState("");
  const [nodes, setNodes] = useState<GraphNode[]>([]);
  const [edges, setEdges] = useState<GraphEdge[]>([]);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;

    const mockNodes: GraphNode[] = [
      { id: "1", label: query, type: "Concept" },
      { id: "2", label: "Related Idea", type: "Concept" },
      { id: "3", label: "Project Alpha", type: "Project" },
      { id: "4", label: "Research Note", type: "Document" },
    ];

    const mockEdges: GraphEdge[] = [
      { source: "1", target: "2", type: "RELATED_TO" },
      { source: "1", target: "3", type: "REFERENCES" },
      { source: "3", target: "4", type: "CREATED_BY" },
    ];

    setNodes(mockNodes);
    setEdges(mockEdges);
  }, [query]);

  const drawGraph = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(offset.x, offset.y);
    ctx.scale(scale, scale);

    const centerX = W / 2 / scale - offset.x / scale;
    const centerY = H / 2 / scale - offset.y / scale;

    const positionedNodes = nodes.map((node, i) => {
      const angle = (i / nodes.length) * Math.PI * 2;
      const radius = 150;
      return {
        ...node,
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      };
    });

    const nodeMap = new Map(positionedNodes.map((n) => [n.id, n]));

    edges.forEach((edge) => {
      const source = nodeMap.get(edge.source);
      const target = nodeMap.get(edge.target);
      if (!source || !target) return;

      ctx.beginPath();
      ctx.moveTo(source.x!, source.y!);
      ctx.lineTo(target.x!, target.y!);
      ctx.strokeStyle = "#d1d5db";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      const midX = (source.x! + target.x!) / 2;
      const midY = (source.y! + target.y!) / 2;
      ctx.fillStyle = "#9ca3af";
      ctx.font = "10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(edge.type, midX, midY - 6);
    });

    positionedNodes.forEach((node) => {
      ctx.beginPath();
      ctx.arc(node.x!, node.y!, 28, 0, Math.PI * 2);
      ctx.fillStyle = node.type === "Concept" ? "#3b82f6" :
        node.type === "Project" ? "#10b981" :
        node.type === "Document" ? "#f59e0b" : "#8b5cf6";
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(node.label.length > 15 ? node.label.slice(0, 13) + "..." : node.label, node.x!, node.y!);
    });

    ctx.restore();
  }, [nodes, edges, scale, offset]);

  useEffect(() => {
    drawGraph();
  }, [drawGraph]);

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = canvas.parentElement?.clientWidth || 800;
      canvas.height = canvas.parentElement?.clientHeight || 600;
      drawGraph();
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [drawGraph]);

  const typeColors: Record<string, string> = {
    Concept: "bg-blue-500",
    Project: "bg-emerald-500",
    Person: "bg-purple-500",
    Organization: "bg-amber-500",
    Document: "bg-orange-500",
    Task: "bg-rose-500",
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-neutral-200 p-4 dark:border-neutral-800">
        <h1 className="text-xl font-bold">Knowledge Graph</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              placeholder="Search graph..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="pl-9 w-64"
            />
          </div>
          <Button size="sm" onClick={handleSearch}>Explore</Button>
        </div>
      </div>

      <div className="flex flex-1">
        <div className="relative flex-1 bg-neutral-50 dark:bg-neutral-900">
          <canvas
            ref={canvasRef}
            className="h-full w-full"
          />
        </div>

        <div className="w-72 border-l border-neutral-200 p-4 dark:border-neutral-800">
          <h3 className="text-sm font-semibold mb-3">Legend</h3>
          <div className="space-y-2">
            {Object.entries(typeColors).map(([type, color]) => (
              <div key={type} className="flex items-center gap-2 text-sm">
                <div className={`h-3 w-3 rounded-full ${color}`} />
                <span className="text-neutral-600 dark:text-neutral-400">{type}</span>
              </div>
            ))}
          </div>

          {selectedNode && (
            <div className="mt-6 p-3 rounded-lg bg-neutral-100 dark:bg-neutral-800">
              <p className="font-medium text-sm">{selectedNode.label}</p>
              <p className="text-xs text-neutral-500 mt-1">Type: {selectedNode.type}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
