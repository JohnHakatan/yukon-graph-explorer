import { useState, useEffect } from 'react';
import {
  loadSavedQueries,
  saveSavedQueries,
  type SavedQuery,
} from '../lib/storage';

interface SavedQueriesProps {
  currentQuery: string;
  onSelect: (query: string) => void;
}

export function SavedQueries({ currentQuery, onSelect }: SavedQueriesProps) {
  const [queries, setQueries] = useState<SavedQuery[]>([]);
  const [saving, setSaving] = useState(false);
  const [newName, setNewName] = useState('');

  useEffect(() => {
    setQueries(loadSavedQueries());
  }, []);

  const handleSave = () => {
    if (!newName.trim() || !currentQuery.trim()) return;
    const updated = queries.filter((q) => q.name !== newName.trim());
    updated.push({ name: newName.trim(), query: currentQuery });
    setQueries(updated);
    saveSavedQueries(updated);
    setNewName('');
    setSaving(false);
  };

  const handleDelete = (name: string) => {
    const updated = queries.filter((q) => q.name !== name);
    setQueries(updated);
    saveSavedQueries(updated);
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 border-b border-gray-800">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
          Saved Queries
        </h2>
        <button
          onClick={() => setSaving(!saving)}
          className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
        >
          {saving ? 'Cancel' : 'Save Current'}
        </button>
      </div>

      {saving && (
        <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-800">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            placeholder="Query name..."
            className="flex-1 bg-gray-800 border border-gray-700 rounded px-2 py-1 text-sm text-gray-100 focus:outline-none focus:border-brand-500"
            autoFocus
          />
          <button
            onClick={handleSave}
            disabled={!newName.trim() || !currentQuery.trim()}
            className="px-3 py-1 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-700 disabled:text-gray-500 text-white text-xs rounded transition-colors"
          >
            Save
          </button>
        </div>
      )}

      {queries.length === 0 && !saving && (
        <div className="px-4 py-3">
          <p className="text-xs text-gray-600 italic">No saved queries yet</p>
        </div>
      )}

      {queries.length > 0 && (
        <div className="max-h-48 overflow-y-auto">
          {queries.map((q) => (
            <div
              key={q.name}
              className="flex items-center gap-2 px-4 py-2 hover:bg-gray-800/50 cursor-pointer group border-b border-gray-800/50 last:border-b-0"
            >
              <div
                className="flex-1 min-w-0"
                onClick={() => onSelect(q.query)}
              >
                <p className="text-xs font-medium text-gray-300 truncate">
                  {q.name}
                </p>
                <p className="text-xs text-gray-600 font-mono truncate mt-0.5">
                  {q.query}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(q.name);
                }}
                className="opacity-0 group-hover:opacity-100 text-gray-600 hover:text-red-400 text-xs transition-all"
                title="Delete saved query"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
