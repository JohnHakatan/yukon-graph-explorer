import { useState, useCallback } from 'react';
import { ConnectionPanel } from './components/ConnectionPanel';
import { ProfileSelector } from './components/ProfileSelector';
import { QueryEditor } from './components/QueryEditor';
import { GraphCanvas } from './components/GraphCanvas';
import { DetailPanel } from './components/DetailPanel';
import { QueryHistory } from './components/QueryHistory';
import { SavedQueries } from './components/SavedQueries';
import { EdgeFilter } from './components/EdgeFilter';
import { useGremlinQuery } from './hooks/useGremlinQuery';
import type { ConnectionSettings, GraphNode, GraphEdge } from './types/graph';

const DEFAULT_CONNECTION: ConnectionSettings = {
  host: 'localhost',
  port: '8182',
  useSSL: false,
  ignoreSSLValidation: false,
  username: '',
  password: '',
  traversalSource: 'g',
  path: '/gremlin',
  mimeType: 'application/vnd.gremlin-v3.0+json',
};

export function App() {
  const [connection, setConnection] =
    useState<ConnectionSettings>(DEFAULT_CONNECTION);
  const [query, setQuery] = useState("g.V()");
  const [nodeLimit, setNodeLimit] = useState(50);
  const [timeout, setTimeout] = useState(30000);
  const [history, setHistory] = useState<string[]>([]);
  const [leftWidth, setLeftWidth] = useState(320);
  const [rightWidth, setRightWidth] = useState(288);
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<GraphEdge | null>(null);
  const [hiddenEdgeLabels, setHiddenEdgeLabels] = useState<Set<string>>(new Set());

  const { nodes, edges, loading, error, runQuery, clearGraph } =
    useGremlinQuery(connection);

  const toggleEdgeLabel = useCallback((label: string) => {
    setHiddenEdgeLabels((prev) => {
      const next = new Set(prev);
      if (next.has(label)) next.delete(label);
      else next.add(label);
      return next;
    });
  }, []);

  const handleExecute = useCallback(() => {
    if (!query.trim()) return;
    runQuery(query, nodeLimit, timeout);
    setHistory((prev) => {
      const filtered = prev.filter((q) => q !== query);
      return [query, ...filtered].slice(0, 50);
    });
  }, [query, nodeLimit, timeout, runQuery]);

  const startResize = useCallback(
    (side: 'left' | 'right') => (e: React.MouseEvent) => {
      e.preventDefault();
      const startX = e.clientX;
      const startW = side === 'left' ? leftWidth : rightWidth;
      const onMove = (ev: MouseEvent) => {
        const delta = side === 'left' ? ev.clientX - startX : startX - ev.clientX;
        const newW = Math.max(200, Math.min(600, startW + delta));
        if (side === 'left') setLeftWidth(newW);
        else setRightWidth(newW);
      };
      const onUp = () => {
        document.removeEventListener('mousemove', onMove);
        document.removeEventListener('mouseup', onUp);
      };
      document.addEventListener('mousemove', onMove);
      document.addEventListener('mouseup', onUp);
    },
    [leftWidth, rightWidth]
  );

  const handleEdgeTraverse = useCallback((traversalQuery: string) => {
    setQuery(traversalQuery);
    setHistory((prev) => {
      const filtered = prev.filter((q) => q !== traversalQuery);
      return [traversalQuery, ...filtered].slice(0, 50);
    });
    runQuery(traversalQuery, nodeLimit, timeout);
  }, [nodeLimit, timeout, runQuery]);

  const handleClear = useCallback(() => {
    clearGraph();
    setSelectedNode(null);
    setSelectedEdge(null);
    setHiddenEdgeLabels(new Set());
  }, [clearGraph]);

  return (
    <div className="h-screen flex flex-col bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-gray-800 bg-gray-900/50 backdrop-blur">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white font-bold text-sm">
            Y
          </div>
          <h1 className="text-lg font-semibold tracking-tight">
            Yukon Graph Explorer
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-500">
          <span>
            {nodes.length} nodes / {edges.length} edges
          </span>
        </div>
      </header>

      {/* Main layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left sidebar */}
        <aside style={{ width: leftWidth }} className="flex-shrink-0 border-r border-gray-800 overflow-y-auto p-4 space-y-4 relative">
          <ProfileSelector
            connection={connection}
            onSelect={setConnection}
          />
          <ConnectionPanel
            connection={connection}
            onChange={setConnection}
          />
          <QueryEditor
            query={query}
            onQueryChange={setQuery}
            onExecute={handleExecute}
            onClear={handleClear}
            loading={loading}
            nodeLimit={nodeLimit}
            onNodeLimitChange={setNodeLimit}
            timeout={timeout}
            onTimeoutChange={setTimeout}
          />
          {error && (
            <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-3 text-sm text-red-300 break-words">
              <strong className="text-red-400">Error:</strong> {error}
            </div>
          )}
          <SavedQueries currentQuery={query} onSelect={setQuery} />
          <QueryHistory history={history} onSelect={setQuery} />
          <div
            onMouseDown={startResize('left')}
            className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-brand-600/50 transition-colors"
          />
        </aside>

        {/* Graph canvas */}
        <main className="flex-1 flex flex-col p-4">
          <GraphCanvas
            nodes={nodes}
            edges={edges}
            hiddenEdgeLabels={hiddenEdgeLabels}
            onNodeSelect={setSelectedNode}
            onEdgeSelect={setSelectedEdge}
          />
        </main>

        {/* Right sidebar - detail panel */}
        <aside style={{ width: rightWidth }} className="flex-shrink-0 border-l border-gray-800 p-4 overflow-y-auto relative">
          <div
            onMouseDown={startResize('right')}
            className="absolute top-0 left-0 w-1.5 h-full cursor-col-resize hover:bg-brand-600/50 transition-colors"
          />
          <EdgeFilter
            edges={edges}
            hiddenLabels={hiddenEdgeLabels}
            onToggle={toggleEdgeLabel}
          />
          <DetailPanel
            selectedNode={selectedNode}
            selectedEdge={selectedEdge}
            onEdgeTraverse={handleEdgeTraverse}
          />
        </aside>
      </div>
    </div>
  );
}
