import { useEffect, useRef } from 'react';
import { Network, DataSet } from 'vis-network/standalone';
import type { GraphNode, GraphEdge } from '../types/graph';

interface GraphCanvasProps {
  nodes: GraphNode[];
  edges: GraphEdge[];
  hiddenEdgeLabels: Set<string>;
  onNodeSelect: (node: GraphNode | null) => void;
  onEdgeSelect: (edge: GraphEdge | null) => void;
}

const COLORS = [
  '#4c6ef5', '#7950f2', '#e64980', '#12b886',
  '#fab005', '#fd7e14', '#20c997', '#845ef7',
  '#339af0', '#ff6b6b', '#51cf66', '#fcc419',
];

function labelColor(label: string): string {
  let hash = 0;
  for (let i = 0; i < label.length; i++) {
    hash = label.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

const NETWORK_OPTIONS = {
  nodes: {
    shape: 'dot',
    size: 20,
    font: { color: '#e5e7eb', size: 12, face: 'Inter, system-ui, sans-serif' },
    borderWidth: 2,
    borderWidthSelected: 3,
    color: {
      border: '#374151',
      highlight: { border: '#fbbf24', background: '#f59e0b' },
    },
  },
  edges: {
    arrows: { to: { enabled: true, scaleFactor: 0.5 } },
    color: { color: '#4b5563', highlight: '#fbbf24' },
    font: { color: '#9ca3af', size: 10, face: 'Inter, system-ui, sans-serif', strokeWidth: 2, strokeColor: '#111827' },
    smooth: { enabled: true, type: 'continuous', roundness: 0.5 },
  },
  physics: {
    solver: 'forceAtlas2Based',
    forceAtlas2Based: { gravitationalConstant: -80, centralGravity: 0.01, springLength: 150, springConstant: 0.08 },
    stabilization: { iterations: 150 },
  },
  interaction: { hover: true, tooltipDelay: 200, zoomView: true, dragView: true },
  layout: { improvedLayout: true },
};

export function GraphCanvas({
  nodes,
  edges,
  hiddenEdgeLabels,
  onNodeSelect,
  onEdgeSelect,
}: GraphCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<Network | null>(null);
  const nodeHolderRef = useRef(new DataSet<any>());
  const edgeHolderRef = useRef(new DataSet<any>());
  const nodesRef = useRef(nodes);
  const edgesRef = useRef(edges);

  nodesRef.current = nodes;
  edgesRef.current = edges;

  // Initialize vis-network once (same as gremlin-visualizer's NetworkGraphComponent)
  useEffect(() => {
    if (!containerRef.current) return;

    const data = {
      nodes: nodeHolderRef.current,
      edges: edgeHolderRef.current,
    };

    const network = new Network(containerRef.current, data, NETWORK_OPTIONS);

    network.on('selectNode', (params: any) => {
      const nodeId = params.nodes?.[0] ?? null;
      if (nodeId !== null) {
        const node = nodesRef.current.find((n) => n.id === nodeId || String(n.id) === String(nodeId));
        onNodeSelect(node || null);
        onEdgeSelect(null);
      }
    });

    network.on('selectEdge', (params: any) => {
      const isNodeSelected = params.nodes && params.nodes.length > 0;
      const edgeId = params.edges?.length === 1 ? params.edges[0] : null;
      if (!isNodeSelected && edgeId !== null) {
        const edge = edgesRef.current.find((e) => e.id === edgeId || String(e.id) === String(edgeId));
        onEdgeSelect(edge || null);
        onNodeSelect(null);
      }
    });

    network.on('deselectNode', () => {
      onNodeSelect(null);
    });

    network.on('deselectEdge', () => {
      onEdgeSelect(null);
    });

    networkRef.current = network;

    return () => {
      network.destroy();
      networkRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Track what's been added (mirrors gremlin-visualizer's reducer state arrays)
  const addedNodeIdsRef = useRef(new Set<string>());
  const addedEdgeKeysRef = useRef(new Set<string>());

  // Sync nodes & edges: ADD-ONLY like gremlin-visualizer (never remove except on clear)
  useEffect(() => {
    const nodeHolder = nodeHolderRef.current;
    const edgeHolder = edgeHolderRef.current;

    // Clear signal
    if (nodes.length === 0) {
      nodeHolder.clear();
      edgeHolder.clear();
      addedNodeIdsRef.current.clear();
      addedEdgeKeysRef.current.clear();
      return;
    }

    // ADD_NODES: same as gremlin-visualizer's getDiffNodes + nodeHolder.add
    const newNodes: any[] = [];
    nodes.forEach((n) => {
      const id = String(n.id);
      if (addedNodeIdsRef.current.has(id)) return;
      addedNodeIdsRef.current.add(id);
      const displayLabel = (n.properties?.resource_type as string) || n.label;
      newNodes.push({
        id: n.id,
        label: displayLabel,
        group: n.label,
        color: { background: labelColor(displayLabel), border: '#374151' },
      });
    });
    if (newNodes.length > 0) {
      nodeHolder.add(newNodes);
    }

    // ADD_EDGES: same as gremlin-visualizer's getDiffEdges + edgeHolder.add
    const newEdges: any[] = [];
    edges.forEach((e) => {
      const key = String(e.id);
      if (addedEdgeKeysRef.current.has(key)) return;
      addedEdgeKeysRef.current.add(key);
      newEdges.push({
        id: e.id,
        from: e.from,
        to: e.to,
        label: e.label,
        type: e.label,
        arrows: { to: { enabled: true, scaleFactor: 0.5 } },
      });
    });
    if (newEdges.length > 0) {
      edgeHolder.add(newEdges);
    }
  }, [nodes, edges]);

  // Separate effect: toggle edge visibility via hiddenEdgeLabels
  useEffect(() => {
    const edgeHolder = edgeHolderRef.current;
    const updates: any[] = [];
    edgeHolder.forEach((edge: any) => {
      const shouldHide = hiddenEdgeLabels.has(edge.label);
      if (edge.hidden !== shouldHide) {
        updates.push({ id: edge.id, hidden: shouldHide });
      }
    });
    if (updates.length > 0) {
      edgeHolder.update(updates);
    }
  }, [hiddenEdgeLabels]);

  return (
    <div className="relative flex-1 bg-gray-950 border border-gray-800 rounded-lg overflow-hidden">
      <div ref={containerRef} className="absolute inset-0" />
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-gray-600 text-sm">
            Execute a query to visualize the graph
          </p>
        </div>
      )}
    </div>
  );
}
