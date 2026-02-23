import { useMemo } from 'react';
import type { GraphEdge } from '../types/graph';

interface EdgeFilterProps {
  edges: GraphEdge[];
  hiddenLabels: Set<string>;
  onToggle: (label: string) => void;
}

export function EdgeFilter({ edges, hiddenLabels, onToggle }: EdgeFilterProps) {
  const labelCounts = useMemo(() => {
    const counts = new Map<string, number>();
    edges.forEach((e) => {
      counts.set(e.label, (counts.get(e.label) || 0) + 1);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [edges]);

  if (labelCounts.length === 0) return null;

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
      <div className="px-4 py-2 border-b border-gray-800">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
          Edge Labels
        </h2>
      </div>
      <div className="max-h-48 overflow-y-auto p-2 space-y-1">
        {labelCounts.map(([label, count]) => (
          <label
            key={label}
            className="flex items-center gap-2 px-2 py-1 rounded hover:bg-gray-800 cursor-pointer text-sm"
          >
            <input
              type="checkbox"
              checked={!hiddenLabels.has(label)}
              onChange={() => onToggle(label)}
              className="rounded border-gray-600 bg-gray-800 text-brand-500 focus:ring-brand-500 focus:ring-offset-0"
            />
            <span className="text-gray-300 truncate flex-1">{label}</span>
            <span className="text-gray-600 text-xs">{count}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
