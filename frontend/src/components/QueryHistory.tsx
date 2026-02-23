interface QueryHistoryProps {
  history: string[];
  onSelect: (query: string) => void;
}

export function QueryHistory({ history, onSelect }: QueryHistoryProps) {
  if (history.length === 0) {
    return (
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">
          History
        </h2>
        <p className="text-xs text-gray-600 italic">No queries yet</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider mb-2">
        History
      </h2>
      <ul className="space-y-1 max-h-48 overflow-auto">
        {history.map((q, i) => (
          <li key={i}>
            <button
              onClick={() => onSelect(q)}
              className="w-full text-left text-xs font-mono text-gray-400 hover:text-brand-400 bg-gray-800/50 hover:bg-gray-800 rounded px-2 py-1.5 truncate transition-colors"
              title={q}
            >
              {q}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
