import type { GraphNode, GraphEdge } from '../types/graph';

interface DetailPanelProps {
  selectedNode: GraphNode | null;
  selectedEdge: GraphEdge | null;
  onEdgeTraverse?: (query: string) => void;
}

function PropertyTable({ properties }: { properties: Record<string, unknown> }) {
  const entries = Object.entries(properties);
  if (entries.length === 0) {
    return <p className="text-xs text-gray-600 italic">No properties</p>;
  }

  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="border-b border-gray-800">
          <th className="text-left py-1 pr-3 text-gray-500 font-medium">Key</th>
          <th className="text-left py-1 text-gray-500 font-medium">Value</th>
        </tr>
      </thead>
      <tbody>
        {entries.map(([key, value]) => (
          <tr key={key} className="border-b border-gray-800/50">
            <td className="py-1.5 pr-3 text-brand-400 font-mono">{key}</td>
            <td className="py-1.5 text-gray-300 font-mono break-all">
              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function buildTraversalQuery(node: GraphNode, edge: GraphEdge): string {
  const nodeLabel = node.label;
  const resourceType = node.properties?.resource_type as string | undefined;
  const isOutgoing = String(edge.from) === String(node.id);
  const direction = isOutgoing ? 'out' : 'in';
  const targetId = isOutgoing ? String(edge.to) : String(edge.from);

  let selector = `g.V().hasLabel("${nodeLabel}")`;
  if (resourceType) {
    selector += `.has("resource_type", "${resourceType}")`;
  }
  selector += `.${direction}("${edge.label}")`;
  selector += `.has("id", "${targetId}")`;

  return selector;
}

export function DetailPanel({ selectedNode, selectedEdge, onEdgeTraverse }: DetailPanelProps) {
  if (!selectedNode && !selectedEdge) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 h-full flex items-center justify-center">
        <p className="text-sm text-gray-600">Select a node or edge to view details</p>
      </div>
    );
  }

  if (selectedNode) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 h-full overflow-auto">
        <div className="mb-3">
          <span className="text-xs text-gray-500 uppercase tracking-wider">Node</span>
          <h3 className="text-sm font-semibold text-gray-100 mt-1">
            {selectedNode.label}
          </h3>
          <p className="text-xs text-gray-500 font-mono mt-0.5">
            ID: {String(selectedNode.id)}
          </p>
        </div>
        <div>
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            Properties
          </h4>
          <PropertyTable properties={selectedNode.properties} />
        </div>
        {selectedNode.edges.length > 0 && (
          <div className="mt-4">
            <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">
              Edges ({selectedNode.edges.length})
            </h4>
            <ul className="space-y-1">
              {selectedNode.edges.map((edge) => {
                const isOutgoing = String(edge.from) === String(selectedNode.id);
                const targetId = isOutgoing ? String(edge.to) : String(edge.from);
                return (
                  <li
                    key={edge.id}
                    className="text-xs font-mono rounded overflow-hidden"
                  >
                    <button
                      onClick={() => onEdgeTraverse?.(buildTraversalQuery(selectedNode, edge))}
                      className="w-full text-left px-2 py-1.5 bg-gray-800/50 hover:bg-brand-600/20 hover:text-brand-300 text-gray-400 transition-colors cursor-pointer flex items-center gap-1"
                      title={`Traverse: ${isOutgoing ? 'out' : 'in'}("${edge.label}") → ${targetId}`}
                    >
                      <span className="text-gray-600">{isOutgoing ? '→' : '←'}</span>
                      <span className="text-brand-400/70">[{edge.label}]</span>
                      <span className="truncate">{targetId}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>
    );
  }

  if (selectedEdge) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 h-full overflow-auto">
        <div className="mb-3">
          <span className="text-xs text-gray-500 uppercase tracking-wider">Edge</span>
          <h3 className="text-sm font-semibold text-gray-100 mt-1">
            {selectedEdge.label}
          </h3>
          <p className="text-xs text-gray-500 font-mono mt-0.5">
            ID: {String(selectedEdge.id)}
          </p>
          <p className="text-xs text-gray-500 font-mono mt-0.5">
            {String(selectedEdge.from)} → {String(selectedEdge.to)}
          </p>
        </div>
        <div>
          <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-2">
            Properties
          </h4>
          <PropertyTable properties={selectedEdge.properties} />
        </div>
      </div>
    );
  }

  return null;
}
