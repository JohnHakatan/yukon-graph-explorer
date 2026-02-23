import { useCallback } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import { oneDark } from '@codemirror/theme-one-dark';

interface QueryEditorProps {
  query: string;
  onQueryChange: (query: string) => void;
  onExecute: () => void;
  onClear: () => void;
  loading: boolean;
  nodeLimit: number;
  onNodeLimitChange: (limit: number) => void;
  timeout: number;
  onTimeoutChange: (timeout: number) => void;
}

export function QueryEditor({
  query,
  onQueryChange,
  onExecute,
  onClear,
  loading,
  nodeLimit,
  onNodeLimitChange,
  timeout,
  onTimeoutChange,
}: QueryEditorProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        onExecute();
      }
    },
    [onExecute]
  );

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
          Query
        </h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs text-gray-500">
            Limit
            <input
              type="number"
              value={nodeLimit}
              onChange={(e) => onNodeLimitChange(parseInt(e.target.value) || 0)}
              className="w-16 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-gray-100 focus:outline-none focus:border-brand-500"
              min={0}
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-gray-500">
            Timeout (ms)
            <input
              type="number"
              value={timeout}
              onChange={(e) => onTimeoutChange(parseInt(e.target.value) || 0)}
              className="w-20 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-gray-100 focus:outline-none focus:border-brand-500"
              min={0}
              step={5000}
            />
          </label>
        </div>
      </div>

      <div onKeyDown={handleKeyDown} className="max-h-48 overflow-y-auto">
        <CodeMirror
          value={query}
          onChange={onQueryChange}
          theme={oneDark}
          extensions={[javascript()]}
          placeholder="g.V().hasLabel('person')..."
          basicSetup={{
            lineNumbers: true,
            foldGutter: false,
            highlightActiveLine: true,
          }}
          height="auto"
        />
      </div>

      <div className="flex items-center gap-2 px-4 py-2 border-t border-gray-800">
        <button
          onClick={onExecute}
          disabled={loading || !query.trim()}
          className="px-4 py-1.5 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-sm font-medium rounded transition-colors"
        >
          {loading ? 'Running...' : 'Execute'}
        </button>
        <button
          onClick={onClear}
          className="px-4 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium rounded border border-gray-700 transition-colors"
        >
          Clear Graph
        </button>
        <span className="text-xs text-gray-600 ml-auto">
          Ctrl+Enter to execute
        </span>
      </div>
    </div>
  );
}
