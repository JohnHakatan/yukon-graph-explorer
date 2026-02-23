import { useState } from 'react';
import type { ConnectionSettings } from '../types/graph';

interface ConnectionPanelProps {
  connection: ConnectionSettings;
  onChange: (settings: ConnectionSettings) => void;
}

export function ConnectionPanel({ connection, onChange }: ConnectionPanelProps) {
  const [expanded, setExpanded] = useState(false);

  const update = (patch: Partial<ConnectionSettings>) => {
    onChange({ ...connection, ...patch });
  };

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
          Connection
        </h2>
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
        >
          {expanded ? 'Less' : 'More'}
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs text-gray-500 mb-1">Host</label>
          <input
            type="text"
            value={connection.host}
            onChange={(e) => update({ host: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors"
            placeholder="localhost"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">Port</label>
          <input
            type="text"
            value={connection.port}
            onChange={(e) => update({ port: e.target.value })}
            className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors"
            placeholder="8182"
          />
        </div>
      </div>

      <div className="flex gap-4 mt-3">
        <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
          <input
            type="checkbox"
            checked={connection.useSSL}
            onChange={(e) => update({ useSSL: e.target.checked })}
            className="rounded border-gray-600 bg-gray-800 text-brand-500 focus:ring-brand-500"
          />
          SSL
        </label>
        <label className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer">
          <input
            type="checkbox"
            checked={connection.ignoreSSLValidation}
            onChange={(e) =>
              update({ ignoreSSLValidation: e.target.checked })
            }
            className="rounded border-gray-600 bg-gray-800 text-brand-500 focus:ring-brand-500"
          />
          Skip SSL Verify
        </label>
      </div>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-gray-800 pt-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Username
              </label>
              <input
                type="text"
                value={connection.username}
                onChange={(e) => update({ username: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Password
              </label>
              <input
                type="password"
                value={connection.password}
                onChange={(e) => update({ password: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors"
              />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Traversal Source
              </label>
              <input
                type="text"
                value={connection.traversalSource}
                onChange={(e) =>
                  update({ traversalSource: e.target.value })
                }
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors"
                placeholder="g"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                Path
              </label>
              <input
                type="text"
                value={connection.path}
                onChange={(e) => update({ path: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors"
                placeholder="/gremlin"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">
                MIME Type
              </label>
              <input
                type="text"
                value={connection.mimeType}
                onChange={(e) => update({ mimeType: e.target.value })}
                className="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-100 focus:outline-none focus:border-brand-500 transition-colors"
                placeholder="application/vnd.gremlin-v3.0+json"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
